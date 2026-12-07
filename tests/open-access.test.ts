import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { safeReturnPath } from "../lib/auth/return-path.ts";
import { getCachedOpportunity, searchCachedOpportunities } from "../lib/opportunities/cache.ts";

test("guest redirects retain only safe local destinations", () => {
  assert.equal(safeReturnPath("/opportunities/ted-1?q=software"), "/opportunities/ted-1?q=software");
  for (const unsafe of ["https://outside.test", "//outside.test", "/\\outside.test", null])
    assert.equal(safeReturnPath(unsafe), "/dashboard");
});

test("anonymous procurement view exposes active notices without base-table access", () => {
  const sql = readFileSync("supabase/migrations/202612070001_open_procurement_read.sql", "utf8");
  assert.match(sql, /revoke select on public\.procurement_opportunities from anon, authenticated/i);
  assert.match(sql, /create view public\.public_procurement_opportunities\s+with \(security_barrier = true, security_invoker = false\)/i);
  assert.match(sql, /where is_active = true/i);
  assert.match(sql, /grant select on public\.public_procurement_opportunities to anon, authenticated/i);
  assert.match(sql, /revoke select on public\.procurement_source_sync_state from anon, authenticated/i);
  assert.match(sql, /grant select on public\.public_procurement_freshness to anon, authenticated/i);
  assert.doesNotMatch(sql, /grant (?:insert|update|delete|all) on public\.public_procurement_opportunities/i);
  for (const privateColumn of ["first_seen_at", "last_seen_at", "created_at", "updated_at", "provider_credentials"])
    assert.doesNotMatch(sql.slice(sql.indexOf("create view")), new RegExp(`^\\s*${privateColumn}\\s*,?$`, "m"));
  assert.match(sql, /'reference', source_metadata -> 'reference'/);
  assert.doesNotMatch(sql, /\n\s*source_metadata,\s*\n/);
});

test("public tender reads remain in the cache while private features require sign-in", () => {
  const api = readFileSync("app/api/opportunities/route.ts", "utf8");
  const detail = readFileSync("app/(workspace)/opportunities/[id]/page.tsx", "utf8");
  const cache = readFileSync("lib/opportunities/cache.ts", "utf8");
  assert.match(api, /searchCachedOpportunities\(client/);
  assert.match(cache, /search\("public_procurement_opportunities"\)/);
  assert.match(detail, /auth\.user \? <AiOpportunityIntelligence/);
  assert.match(detail, /auth\.user \? <BidWorkspace/);
});

test("missing public view never falls back to the base cache for guests", async () => {
  const tables: string[] = [];
  const client = { from(table: string) {
    tables.push(table);
    const query = {
      select() { return this; }, eq() { return this; }, order() { return this; },
      range: async () => table === "public_procurement_opportunities"
        ? { data: null, error: { code: "PGRST205" }, count: null }
        : { data: [], error: null, count: 0 },
      maybeSingle: async () => table === "public_procurement_opportunities"
        ? { data: null, error: { code: "PGRST205" } }
        : { data: null, error: null },
    };
    return query;
  } } as never;
  assert.equal((await searchCachedOpportunities(client)).total, 0);
  assert.equal(await getCachedOpportunity(client, "ted-1"), null);
  assert.deepEqual(tables, ["public_procurement_opportunities", "public_procurement_opportunities"]);
  assert.equal((await searchCachedOpportunities(client, {}, true)).total, 0);
  assert.deepEqual(tables.slice(2), ["public_procurement_opportunities", "procurement_opportunities"]);
});
