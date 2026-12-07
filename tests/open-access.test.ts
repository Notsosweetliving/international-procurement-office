import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { safeReturnPath } from "../lib/auth/return-path.ts";

test("guest redirects retain only safe local destinations", () => {
  assert.equal(safeReturnPath("/opportunities/ted-1?q=software"), "/opportunities/ted-1?q=software");
  for (const unsafe of ["https://outside.test", "//outside.test", "/\\outside.test", null])
    assert.equal(safeReturnPath(unsafe), "/dashboard");
});

test("anonymous procurement policy is active-only and read-only", () => {
  const sql = readFileSync("supabase/migrations/202612070001_open_procurement_read.sql", "utf8");
  assert.match(sql, /grant select on public\.procurement_opportunities to anon/i);
  assert.match(sql, /for select to anon\s+using \(is_active = true\)/i);
  assert.doesNotMatch(sql, /grant (?:insert|update|delete|all)/i);
});

test("public tender reads remain in the cache while private features require sign-in", () => {
  const api = readFileSync("app/api/opportunities/route.ts", "utf8");
  const detail = readFileSync("app/(workspace)/opportunities/[id]/page.tsx", "utf8");
  const cache = readFileSync("lib/opportunities/cache.ts", "utf8");
  assert.match(api, /searchCachedOpportunities\(client/);
  assert.match(cache, /if \(activeOnly\) query = query\.eq\("is_active", true\)/);
  assert.match(detail, /auth\.user \? <AiOpportunityIntelligence/);
  assert.match(detail, /auth\.user \? <BidWorkspace/);
});
