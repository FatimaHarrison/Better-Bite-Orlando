import nodemailer from "nodemailer";

let transporter;

// Create one transporter lazily, after environment configuration is loaded.
function getTransporter() {
  if (!transporter) {
    const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
    const port = Number(process.env.SMTP_PORT || 587);
    if (!host || !user || !pass || !Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("SMTP configuration is missing or invalid");
    }
    transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
  }
  return transporter;
}

export async function sendEmail(options) {
  if (!process.env.SMTP_FROM) throw new Error("SMTP_FROM is missing");
  return getTransporter().sendMail({ from: process.env.SMTP_FROM, ...options });
}
