import Users from "../../database/users.model.js";
import type { z } from "zod";
import { userSignupSchema } from "./auth.validation.js";

export class UsersRepo {
  async RegisterUser(userData: z.infer<typeof userSignupSchema>) {
    return await Users.create({
      ...userData,
      role: "customer",
      isActive: true,
    });
  }

  async findByEmail(email: string) {
    return await Users.findOne({ email: email.toLowerCase().trim() }).select(
      "+password",
    );
  }

  async findByEmailCaseInsensitive(email: string) {
    const escaped = email.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return await Users.findOne({
      email: { $regex: new RegExp(`^${escaped}$`, "i") },
    }).select("+password");
  }

  async findByGoogleId(googleId: string) {
    return await Users.findOne({ googleId }).select("+password");
  }

  async findByIdWithPassword(userId: string) {
    return await Users.findById(userId).select("+password");
  }

  async findByResetToken(hashedToken: string) {
    return await Users.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+password +resetPasswordToken +resetPasswordExpires");
  }

  async createGoogleUser(data: {
    username: string;
    email: string;
    googleId: string;
    profileImg?: string | undefined;
  }) {
    return await Users.create({
      username: data.username,
      email: data.email.toLowerCase().trim(),
      googleId: data.googleId,
      emailVerified: true,
      ...(data.profileImg ? { profileImg: data.profileImg } : {}),
      role: "customer",
      isActive: true,
      addresses: [],
    });
  }
}
