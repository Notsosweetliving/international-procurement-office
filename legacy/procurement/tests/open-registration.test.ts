import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { registrationErrorMessage, validRegistrationInput } from "../lib/auth/registration.ts";

test("public registration validates credentials without requiring an invite", () => {
  assert.equal(validRegistrationInput("new@example.com", "long-password"), true);
  assert.equal(validRegistrationInput("invalid", "long-password"), false);
  assert.equal(validRegistrationInput("new@example.com", "short"), false);
  assert.equal(validRegistrationInput("new@example.com", "x".repeat(129)), false);
  for (const path of ["app/auth-actions.ts", "app/signup/page.tsx", "components/auth-form.tsx"])
    assert.doesNotMatch(readFileSync(path, "utf8"), /BETA_ACCESS_MODE|inviteCode|Beta invitation code/);
  const action = readFileSync("app/auth-actions.ts", "utf8");
  assert.match(action, /db\.auth\.signUp\(/);
  assert.match(action, /if \(data\.session\) redirect\(next === "\/dashboard" \? "\/onboarding"/);
  assert.match(action, /Check your email to confirm your account/);
});

test("signup reports provider rate limits without leaking technical codes", () => {
  assert.match(registrationErrorMessage({ status: 429, message: "rate_limit" }), /Too many registration attempts/);
  assert.match(registrationErrorMessage({ code: "over_email_send_rate_limit" }), /Too many registration attempts/);
  assert.equal(registrationErrorMessage({ message: "Email address is invalid" }), "Email address is invalid");
});
