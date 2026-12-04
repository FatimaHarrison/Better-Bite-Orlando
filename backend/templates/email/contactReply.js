import { escapeHtml, renderEmail } from "./layout.js";

export function contactReplyEmail(name, subject) {
  return renderEmail({
    subject: `Thank you for reaching out: ${subject}`,
    heading: "Thank You for Contacting Us!",
    bodyHtml: `<p>Hello ${escapeHtml(name)},</p><p>Thank you for contacting Better Bite Orlando.</p><p>We've received your message and appreciate you taking the time to reach out. Our team will review your inquiry.</p><p><strong>Subject:</strong> ${escapeHtml(subject)}</p><p style="font-size:14px;color:#555"><em>This is an automated acknowledgement. Please do not include sensitive personal information in follow-up messages.</em></p><p>Best regards,</p>`,
    bodyText: `Hello ${name},\n\nThank you for contacting Better Bite Orlando. We've received your message and appreciate you taking the time to reach out. Our team will review your inquiry.\n\nSubject: ${subject}\n\nThis is an automated acknowledgement. Please do not include sensitive personal information in follow-up messages.\n\nBest regards,\nThe Better Bite Orlando Team`,
  });
}
