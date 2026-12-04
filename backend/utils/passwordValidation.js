/* Shared policy for new passwords; existing login credentials are unaffected. */
export function validatePassword(password) {
  if (typeof password !== "string" || password.length < 12) {
    return "Your password must contain at least 12 characters.";
  }

  // bcrypt accepts at most 72 UTF-8 bytes without truncation.
  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Your password is too long. Please choose a shorter password.";
  }

  // Match the existing registration frontend's character rules.
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return "Your password must include an uppercase letter, a lowercase letter, and a symbol.";
  }

  return null;
}
