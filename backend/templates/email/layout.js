// Shared email presentation and environment-specific links.
export const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function siteUrl(path = "pages/index.html") {
  const base = new URL(process.env.FRONTEND_URL);
  if (!["https:", "http:"].includes(base.protocol) || base.username || base.password) {
    throw new Error("Invalid FRONTEND_URL");
  }
  return new URL(path, `${base.origin}/`).href;
}

export function emailButton(label, url) {
  return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px auto"><tr><td bgcolor="#3d622c" style="border-radius:8px"><a href="${escapeHtml(url)}" style="display:inline-block;padding:14px 24px;color:#fff;font-weight:bold;text-decoration:none">${escapeHtml(label)}</a></td></tr></table>`;
}

// Subscription footer is opt-in for future mailings only; all three current
// templates are transactional. Require real links and a postal address.
export function renderFooter(subscription) {
  const links = [
    ["Visit Our Website", siteUrl()],
    ["Contact Us", siteUrl("pages/contact.html")],
    ["Privacy Policy", siteUrl("pages/privacy.html")],
  ];
  let note = "You received this email regarding your interaction with Better Bite Orlando.";
  let address = "";
  if (subscription) {
    const { preferencesUrl, unsubscribeUrl, mailingAddress } = subscription;
    if (!preferencesUrl || !unsubscribeUrl || !String(mailingAddress || "").trim())
      throw new Error("Subscription footer requires live links and a mailing address");
    for (const url of [preferencesUrl, unsubscribeUrl]) {
      if (new URL(url).protocol !== "https:") throw new Error("Subscription links must use HTTPS");
    }
    links.push(["Manage Preferences", preferencesUrl], ["Unsubscribe", unsubscribeUrl]);
    note = "You received this email because you subscribed to Better Bite Orlando updates.";
    address = String(mailingAddress).trim();
  }
  const copyright = `© ${new Date().getFullYear()} Better Bite Orlando`;
  return {
    html: `<p style="margin:0 0 8px;color:#3d622c;font-weight:bold">Better Bite Orlando</p><p>${escapeHtml(note)}</p><p style="line-height:1.8">${links.map(([label, url]) => `<a href="${escapeHtml(url)}" style="color:#3d622c">${escapeHtml(label)}</a>`).join(" &middot; ")}</p>${address ? `<p>${escapeHtml(address)}</p>` : ""}<p style="margin-bottom:0">${copyright}</p>`,
    text: [note, ...links.map(([label, url]) => `${label}: ${url}`), address, copyright].filter(Boolean).join("\n"),
  };
}

export function renderEmail({ subject, heading, bodyHtml, bodyText, subscription }) {
  const footer = renderFooter(subscription);
  return {
    subject,
    text: `Better Bite Orlando\nBetter Food. A Healthier Orlando.\n\n${heading}\n\n${bodyText}\n\n${footer.text}`,
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head><body style="margin:0;padding:0;background:#f4f6f2;font-family:Arial,sans-serif;color:#263b29"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f4f6f2"><tr><td align="center" style="padding:24px 12px"><!--[if mso]><table role="presentation" width="600"><tr><td><![endif]--><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:600px;border:1px solid #d9e6d3;border-radius:12px"><tr><td align="center" style="padding:24px 20px;border-bottom:5px solid #3d622c"><a href="${escapeHtml(siteUrl())}"><img src="${escapeHtml(siteUrl("logos/better-bit-orlando-logo-horizontal.png"))}" alt="Better Bite Orlando" width="230" style="display:block;width:230px;max-width:100%;height:auto;border:0;color:#3d622c;font-weight:bold"></a><p style="margin:12px 0 0;font-size:14px;color:#555">Better Food. A Healthier Orlando.</p></td></tr><tr><td style="padding:28px 24px;font-size:16px;line-height:1.6;overflow-wrap:anywhere"><h1 style="margin:0 0 20px;color:#3d622c;font-size:26px;line-height:1.3">${escapeHtml(heading)}</h1>${bodyHtml}<p style="margin:24px 0 0;font-weight:bold">The Better Bite Orlando Team</p></td></tr><tr><td align="center" bgcolor="#f0f5eb" style="padding:20px;font-size:12px;line-height:1.6;color:#555">${footer.html}</td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`,
  };
}
