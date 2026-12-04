import test from "node:test";
import assert from "node:assert/strict";
import { validatePassword } from "../utils/passwordValidation.js";

const cases = [
  ["valid password", "Abcdefghijk!", true],
  ["11 characters", "Abcdefghij!", false],
  ["missing uppercase", "abcdefghijk!", false],
  ["missing lowercase", "ABCDEFGHIJK!", false],
  ["missing symbol", "Abcdefghijkl", false],
  ["72 ASCII bytes", "Aa!" + "x".repeat(69), true],
  ["73 ASCII bytes", "Aa!" + "x".repeat(70), false],
  ["72 UTF-8 bytes", "Aa!" + "é".repeat(34) + "x", true],
  ["73 UTF-8 bytes", "Aa!" + "é".repeat(35), false],
  ["empty password", "", false],
  ["non-string password", null, false],
  ["preserves frontend symbol semantics (space)", "Abcdefghijk ", true],
];

for (const [name, password, valid] of cases) {
  test(name, () => {
    const result = validatePassword(password);
    if (valid) assert.equal(result, null);
    else assert.equal(typeof result, "string");
  });
}
