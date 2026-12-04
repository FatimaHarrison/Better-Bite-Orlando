import { emailButton, escapeHtml, renderEmail, siteUrl } from "./layout.js";

export function welcomeEmail(user) {
  const name = user.firstName;
  const url = siteUrl("pages/login.html");
  const features = [
    "Discover healthy food options nearby.",
    "Find nutritious meals and recipes.",
    "Save your favorite places and recipes.",
    "Personalize your food preferences.",
    "Explore community food resources.",
  ];
  return renderEmail({
    subject: "Welcome to Better Bite Orlando!",
    heading: "Welcome to Better Bite Orlando!",
    bodyHtml: `<p>Hi ${escapeHtml(name)},</p><p>Thank you for joining Better Bite Orlando! We're excited to help you discover healthier food options throughout our community.</p><p><strong>With your new account, you can:</strong></p><ul style="padding-left:24px">${features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}</ul>${emailButton("Explore Better Bite Orlando →", url)}<p>We look forward to being part of your healthier journey!</p><p style="font-size:14px;color:#555">If you did not create this account, you can ignore this email.</p>`,
    bodyText: `Hi ${name},\n\nThank you for joining Better Bite Orlando!\n\n${features.map((feature) => `- ${feature}`).join("\n")}\n\nSign in to your account: ${url}\n\nWe look forward to being part of your healthier journey!\n\nIf you did not create this account, you can ignore this email.\n\nThe Better Bite Orlando Team`,
  });
}
