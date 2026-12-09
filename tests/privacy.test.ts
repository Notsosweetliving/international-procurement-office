import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? files(join(directory, entry.name)) : [join(directory, entry.name)]);
}

test("financial inputs stay in the local calculator and no live payment or procurement routes ship", () => {
  const calculator = readFileSync("components/affordability-checker.tsx", "utf8");
  assert.doesNotMatch(calculator, /\bfetch\s*\(|localStorage|sessionStorage|sendBeacon|XMLHttpRequest/);
  const active = [...files("app"), ...files("components"), ...files("lib")].filter((path) => /\.(tsx?|mjs)$/.test(path));
  for (const path of active) {
    const source = readFileSync(path, "utf8");
    assert.doesNotMatch(source, /@supabase|SUPABASE_SERVICE_ROLE_KEY|STRIPE_SECRET_KEY|api\.sam\.gov|api\.ted\.europa\.eu/, path);
  }
  assert.equal(files("app").some((path) => path.includes(`${join("app", "api")}${join("", "")}`)), false);
  assert.match(readFileSync("vercel.json", "utf8"), /"crons"\s*:\s*\[\s*\]/);
});
