import rateLimit from "express-rate-limit";

export const globalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

const createAuthLimiter = (max: number, message: string) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

export const authRateLimiter = createAuthLimiter(
  5,
  "Too many authentication attempts. Please try again later.",
);

export const loginRateLimiter = createAuthLimiter(
  10,
  "Too many login attempts. Please try again later.",
);

export const signupRateLimiter = createAuthLimiter(
  5,
  "Too many signup attempts. Please try again later.",
);

export const forgotPasswordRateLimiter = createAuthLimiter(
  5,
  "Too many password reset requests. Please try again later.",
);

export const resetPasswordRateLimiter = createAuthLimiter(
  10,
  "Too many password reset attempts. Please try again later.",
);

export const oauthExchangeRateLimiter = createAuthLimiter(
  20,
  "Too many OAuth exchange attempts. Please try again later.",
);

export const changePasswordRateLimiter = createAuthLimiter(
  10,
  "Too many password change attempts. Please try again later.",
);

export const contactRateLimiter = createAuthLimiter(
  5,
  "Too many contact messages sent. Please try again in 15 minutes.",
);
