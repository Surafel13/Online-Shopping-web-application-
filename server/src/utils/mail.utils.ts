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

export async function sendContactAdminNotificationEmail(payload: {
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
}): Promise<void> {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return;
  }

  const from = env.MAIL_FROM || env.SMTP_USER;
  const adminTo = env.MAIL_FROM || env.SMTP_USER;
  const mailTransporter = getTransporter();

  await mailTransporter.sendMail({
    from,
    to: adminTo,
    replyTo: payload.email,
    subject: `[Sheger Gebeya Contact] ${payload.subject}`,
    text: `New contact message received:\n\nFrom: ${payload.name} (${payload.email})\nCategory: ${payload.category}\nSubject: ${payload.subject}\n\nMessage:\n${payload.message}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #111827;">
        <h2 style="margin-bottom: 12px; color: #2563eb;">New Contact Inquiry</h2>
        <p style="margin: 4px 0;"><strong>From:</strong> ${payload.name} (${payload.email})</p>
        <p style="margin: 4px 0;"><strong>Category:</strong> ${payload.category}</p>
        <p style="margin: 4px 0;"><strong>Subject:</strong> ${payload.subject}</p>
        <div style="margin-top: 16px; padding: 16px; background: #f3f4f6; border-radius: 8px; white-space: pre-wrap; line-height: 1.6;">
          ${payload.message}
        </div>
      </div>
    `,
  });
}

export async function sendContactReplyEmail(payload: {
  to: string;
  name: string;
  originalSubject: string;
  replyMessage: string;
}): Promise<void> {
  const from = env.MAIL_FROM || env.SMTP_USER;
  const mailTransporter = getTransporter();

  await mailTransporter.sendMail({
    from,
    to: payload.to,
    subject: `Re: ${payload.originalSubject}`,
    text: `Hi ${payload.name},\n\nThank you for contacting Sheger Gebeya.\n\n${payload.replyMessage}\n\nWarm regards,\nSheger Gebeya Support Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #111827;">
        <h2 style="margin-bottom: 12px; color: #2563eb;">Sheger Gebeya Support</h2>
        <p style="line-height: 1.6;">Hi ${payload.name},</p>
        <p style="line-height: 1.6;">Thank you for reaching out to us. Here is our response to your inquiry:</p>
        <div style="margin: 16px 0; padding: 16px; background: #f3f4f6; border-radius: 8px; white-space: pre-wrap; line-height: 1.6;">
          ${payload.replyMessage}
        </div>
        <p style="font-size: 13px; color: #6b7280; line-height: 1.5;">
          Warm regards,<br/>Sheger Gebeya Support Team
        </p>
      </div>
    `,
  });
}
