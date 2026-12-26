import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env.js";
import { AppError } from "./appError.utils.js";

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    throw new AppError(
      "Email service is not configured. Please contact support.",
      500,
    );
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  return transporter;
}

export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
): Promise<void> {
  const from = env.MAIL_FROM || env.SMTP_USER;
  const mailTransporter = getTransporter();

  await mailTransporter.sendMail({
    from,
    to,
    subject: "Reset your Sheger Gebeya password",
    text: `You requested a password reset for your Sheger Gebeya account.\n\nClick the link below to reset your password (valid for 15 minutes):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111827;">
        <h2 style="margin-bottom: 12px; color: #2563eb;">Reset your password</h2>
        <p style="line-height: 1.6;">
          You requested a password reset for your <strong>Sheger Gebeya</strong> account.
          Click the button below to set a new password. This link expires in <strong>15 minutes</strong>.
        </p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 13px; color: #6b7280; line-height: 1.5;">
          If you did not request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}
