import test from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, renderFooter, siteUrl } from "../templates/email/layout.js";
import { welcomeEmail } from "../templates/email/welcome.js";
import { passwordResetEmail } from "../templates/email/passwordReset.js";
import { contactReplyEmail } from "../templates/email/contactReply.js";

process.env.FRONTEND_URL = "https://dev.betterbiteorlando.com/";
const user = { firstName: "<Sarah & Co>" };
const token = "a".repeat(64);
const templates = [welcomeEmail(user), passwordResetEmail(user, token), contactReplyEmail(user.firstName, "<Inquiry>")];

for (const template of templates) {
  test(`${template.subject}: branded HTML and plain text`, () => {
    assert.ok(template.text.trim());
    assert.match(template.html, /<!doctype html>/);
    assert.ok(template.html.includes(siteUrl("logos/better-bit-orlando-logo-horizontal.png")));
    for (const path of ["pages/index.html", "pages/contact.html", "pages/privacy.html"]) {
      assert.ok(template.html.includes(siteUrl(path)));
      assert.ok(template.text.includes(siteUrl(path)));
    }
    assert.ok(template.html.includes("&lt;Sarah &amp; Co&gt;"));
    assert.ok(!template.html.includes(user.firstName));
    assert.ok(!/unsubscribe/i.test(template.html + template.text));
  });
}

test("welcome uses the existing sign-in page", () => {
  assert.ok(templates[0].html.includes(siteUrl("pages/login.html")));
  assert.ok(templates[0].text.includes(siteUrl("pages/login.html")));
});

test("reset link and expiry appear in both formats", () => {
  const url = `${siteUrl("pages/reset-password.html")}?token=${token}`;
  for (const body of [templates[1].html, templates[1].text]) {
    assert.ok(body.includes(url));
    assert.match(body, /15 minutes/);
    assert.match(body, /only be used once/);
  }
});

test("contact acknowledgement escapes subject", () => {
  assert.ok(templates[2].html.includes("&lt;Inquiry&gt;"));
  assert.ok(!templates[2].html.includes("<Inquiry>"));
  assert.ok(templates[2].text.includes("Subject: <Inquiry>"));
});

test("all HTML special characters are escaped", () => {
  assert.equal(escapeHtml(`&<>"'`), "&amp;&lt;&gt;&quot;&#39;");
});

test("subscription footer requires real configured values", () => {
  assert.throws(() => renderFooter({}));
  assert.throws(() =>
    renderFooter({
      preferencesUrl: "javascript:alert(1)",
      unsubscribeUrl: "https://example.com/unsubscribe",
      mailingAddress: "Example address",
    })
  );
  const footer = renderFooter({
    preferencesUrl: "https://example.com/preferences",
    unsubscribeUrl: "https://example.com/unsubscribe",
    mailingAddress: "Example address",
  });
  assert.match(footer.html, /Unsubscribe/);
  assert.match(footer.text, /Example address/);
});

test("URLs follow the selected environment", () => {
  const previous = process.env.FRONTEND_URL;
  try {
    for (const origin of ["https://test.betterbiteorlando.com", "https://betterbiteorlando.com"]) {
      process.env.FRONTEND_URL = origin;
      assert.equal(siteUrl("pages/login.html"), `${origin}/pages/login.html`);
      assert.ok(passwordResetEmail(user, token).text.includes(`${origin}/pages/reset-password.html?token=${token}`));
    }
    process.env.FRONTEND_URL = "javascript:alert(1)";
    assert.throws(() => siteUrl());
  } finally {
    process.env.FRONTEND_URL = previous;
  }
});
