import nodemailer from "nodemailer";

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

/**
 * Gmail SMTP transporter. Requires a Google Account with an "App password"
 * (Google Account > Security > 2-Step Verification > App passwords) — regular
 * account passwords are rejected by Gmail's SMTP server.
 */
function getTransporter() {
  if (transporter) return transporter;

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD must be set to send email.");
  }

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
  return transporter;
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const from = process.env.GMAIL_FROM || process.env.GMAIL_USER;

  await getTransporter().sendMail({
    from,
    to,
    subject: "Reset your TechStore password",
    text: `We received a request to reset your TechStore password.\n\nReset it here: ${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, you can safely ignore this email.`,
    html: `
      <p>We received a request to reset your TechStore password.</p>
      <p><a href="${resetUrl}">Click here to choose a new password</a></p>
      <p>This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
    `,
  });
}
