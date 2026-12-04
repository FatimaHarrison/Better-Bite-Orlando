import { emailButton, escapeHtml, renderEmail, siteUrl } from "./layout.js";

export function passwordResetEmail(user, token) {
  const url = new URL(siteUrl("pages/reset-password.html"));
  url.searchParams.set("token", token);
  const link = url.href;
  return renderEmail({
    subject: "Reset Your Better Bite Orlando Password",
    heading: "Reset Your Password",
    bodyHtml: `<p>Hi ${escapeHtml(user.firstName)},</p><p>We received a request to reset the password for your Better Bite Orlando account.</p><p>Click the button below to create a new password.</p>${emailButton("Reset My Password →", link)}<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td bgcolor="#fff6e5" style="padding:14px;border:1px solid #e9d3a5;color:#805b12"><strong>For your security</strong><br>This link expires after 15 minutes and can only be used once.</td></tr></table><p>If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.</p><hr style="border:0;border-top:1px solid #d9e6d3"><p style="font-size:13px;color:#555">If the button doesn't work, copy and paste this link into your browser:<br><a href="${escapeHtml(link)}" style="color:#3d622c;word-break:break-all">${escapeHtml(link)}</a></p>`,
    bodyText: `Hi ${user.firstName},\n\nWe received a request to reset your password.\n\nReset your password: ${link}\n\nThis link expires after 15 minutes and can only be used once.\n\nIf you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.\n\nThe Better Bite Orlando Team`,
  });
}
