import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";
import { AppError } from "../../utils/appError.utils.js";
import { UsersRepo } from "./auth.repo.js";
import {
  userSignupSchema,
  userLoginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  googleExchangeSchema,
} from "./auth.validation.js";
import { generateToken } from "../../utils/jwt.utils.js";
import { getEffectivePermissionCodes } from "../rbac/rbac.service.js";
import { env } from "../../config/env.js";
import { sendPasswordResetEmail } from "../../utils/mail.utils.js";

const EXCHANGE_CODE_TTL_MS = 2 * 60 * 1000;
const oauthExchangeStore = new Map<
  string,
  { userId: string; expiresAt: number }
>();

function createOAuthClient(): OAuth2Client {
  if (
    !env.GOOGLE_CLIENT_ID ||
    !env.GOOGLE_CLIENT_SECRET ||
    !env.GOOGLE_CALLBACK_URL
  ) {
    throw new AppError("Google OAuth is not configured on the server.", 500);
  }
  return new OAuth2Client(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_CALLBACK_URL,
  );
}

export class UserService {
  private userRepo = new UsersRepo();

  async Signup(userData: unknown) {
    const validatedata = userSignupSchema.parse(userData);
    const existedUser = await this.userRepo.findByEmail(validatedata.email);

    if (existedUser) {
      throw new AppError("User already exist", 400);
    }

    const hashedPassword = await bcrypt.hash(validatedata.password, 10);

    const storeData = {
      ...validatedata,
      email: validatedata.email.toLowerCase().trim(),
      password: hashedPassword,
    };

    const user = await this.userRepo.RegisterUser(storeData);

    const token = generateToken(user._id, user.role);

    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      addresses: user.addresses,
      hasPassword: true,
    };

    return {
      user: userResponse,
      token,
    };
  }

  async login(userData: unknown) {
    const validatedata = userLoginSchema.parse(userData);

    const result = await this.userRepo.findByEmail(validatedata.email);

    if (!result) {
      throw new AppError("Invalid credentials", 401);
    }

    if (!result.password) {
      throw new AppError(
        "This account uses Google sign-in. Please sign in with Google or reset your password.",
        401,
      );
    }

    const isMatch = await bcrypt.compare(
      validatedata.password,
      result.password,
    );

    if (!isMatch) {
      throw new AppError("Invalid credentials", 401);
    }

    if (!result.isActive) {
      throw new AppError("Your account is deactivated or suspended.", 403);
    }

    const token = generateToken(result._id, result.role);

    const userResponse = {
      _id: result._id,
      username: result.username,
      email: result.email,
      role: result.role,
      isActive: result.isActive,
      addresses: result.addresses,
      hasPassword: true,
      permissionCodes:
        result.role === "admin"
          ? await getEffectivePermissionCodes(result._id)
          : [],
    };

    return {
      user: userResponse,
      token,
    };
  }

  async forgotPassword(body: unknown) {
    const { email } = forgotPasswordSchema.parse(body);
    const user = await this.userRepo.findByEmailCaseInsensitive(email);

    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const hashedToken = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

      user.resetPasswordToken = hashedToken;
      user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      const resetUrl = `${env.CLIENT_URL}/reset-password?token=${rawToken}`;
      await sendPasswordResetEmail(user.email, resetUrl);
    }

    return {
      message:
        "If an account with that email exists, a password reset link has been sent.",
    };
  }

  async resetPassword(body: unknown) {
    const { token, password } = resetPasswordSchema.parse(body);
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await this.userRepo.findByResetToken(hashedToken);
    if (!user) {
      throw new AppError("Reset token is invalid or has expired.", 400);
    }

    if (!user.isActive) {
      throw new AppError("Your account is deactivated or suspended.", 403);
    }

    user.password = await bcrypt.hash(password, 10);
    user.passwordChangedAt = new Date();
    user.emailVerified = true;
    user.set("resetPasswordToken", undefined);
    user.set("resetPasswordExpires", undefined);
    await user.save();

    return {
      message: "Password has been reset successfully. You can now sign in.",
    };
  }

  getGoogleAuthUrl(state: string): string {
    const client = createOAuthClient();
    return client.generateAuthUrl({
      access_type: "online",
      scope: ["openid", "email", "profile"],
      state,
      prompt: "select_account",
    });
  }

  async handleGoogleCallback(code: string): Promise<string> {
    const client = createOAuthClient();
    const { tokens } = await client.getToken(code);

    if (!tokens.id_token) {
      throw new AppError("Google ID token was not returned.", 401);
    }

    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email || !payload.email_verified) {
      throw new AppError("Google account email is not verified.", 401);
    }

    let user = await this.userRepo.findByGoogleId(payload.sub);

    if (!user) {
      const existingByEmail = await this.userRepo.findByEmailCaseInsensitive(
        payload.email,
      );
      if (existingByEmail) {
        if (!existingByEmail.emailVerified) {
          throw new AppError("unverified_account", 409);
        }
        existingByEmail.googleId = payload.sub;
        if (!existingByEmail.profileImg && payload.picture) {
          existingByEmail.profileImg = payload.picture;
        }
        await existingByEmail.save();
        user = existingByEmail;
      } else {
        const fallbackName = payload.email.split("@")[0] || "User";
        const created = await this.userRepo.createGoogleUser({
          username: payload.name || fallbackName,
          email: payload.email,
          googleId: payload.sub,
          ...(payload.picture ? { profileImg: payload.picture } : {}),
        });
        user = created;
      }
    }

    if (!user.isActive) {
      throw new AppError("account_inactive", 403);
    }

    const exchangeCode = crypto.randomBytes(32).toString("hex");
    oauthExchangeStore.set(exchangeCode, {
      userId: user._id.toString(),
      expiresAt: Date.now() + EXCHANGE_CODE_TTL_MS,
    });

    return exchangeCode;
  }

  async exchangeGoogleCode(body: unknown) {
    const { code } = googleExchangeSchema.parse(body);
    const entry = oauthExchangeStore.get(code);
    oauthExchangeStore.delete(code);

    if (!entry || entry.expiresAt < Date.now()) {
      throw new AppError("OAuth exchange code is invalid or expired.", 401);
    }

    const user = await this.userRepo.findByIdWithPassword(entry.userId);
    if (!user) {
      throw new AppError("User not found", 401);
    }
    if (!user.isActive) {
      throw new AppError("Your account is deactivated or suspended.", 403);
    }

    const token = generateToken(user._id, user.role);

    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      addresses: user.addresses,
      hasPassword: Boolean(user.password),
      permissionCodes:
        user.role === "admin"
          ? await getEffectivePermissionCodes(user._id)
          : [],
    };

    return {
      user: userResponse,
      token,
    };
  }
}
