import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { DEMO_OPPORTUNITIES, demoMode, getDemoOpportunity, searchDemoOpportunities } from "../lib/opportunities/demo.ts";

test("demo mode is explicit and off by default", () => {
  const previous = process.env.IPO_DEMO_MODE;
  delete process.env.IPO_DEMO_MODE;
  assert.equal(demoMode(), false);
  process.env.IPO_DEMO_MODE = "true";
  assert.equal(demoMode(), true);
  if (previous === undefined) delete process.env.IPO_DEMO_MODE;
  else process.env.IPO_DEMO_MODE = previous;
});

test("ten fictional notices have unique sample IDs and no official links", () => {
  assert.equal(DEMO_OPPORTUNITIES.length, 10);
  assert.equal(new Set(DEMO_OPPORTUNITIES.map((o) => o.id)).size, 10);
  for (const o of DEMO_OPPORTUNITIES) {
    assert.match(o.id, /^demo-/);
    assert.match(o.reference, /^SAMPLE-/);
    assert.match(o.summary, /Fictional demonstration/);
    assert.equal(o.sourceUrl, undefined);
    assert.equal(getDemoOpportunity(o.id)?.title, o.title);
  }
});

test("demo search supports keyword, country, industry, value, sort and pagination", () => {
  assert.equal(searchDemoOpportunities().total, 10);
  assert.equal(searchDemoOpportunities({ query: "cybersecurity" }).items[0]?.country, "United Kingdom");
  assert.equal(searchDemoOpportunities({ countries: ["France"] }).total, 1);
  assert.equal(searchDemoOpportunities({ categories: ["Digital & IT"] }).total, 4);
  assert.equal(searchDemoOpportunities({ minValue: 25000000 }).total, 3);
  assert.equal(searchDemoOpportunities({ sort: "value_desc" }).items[0]?.country, "Germany");
  assert.equal(searchDemoOpportunities({ limit: 3, page: 2 }).items.length, 3);
});

test("registration and sample tender mutations are guarded on the server", () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../app/auth-actions.ts"), /if \(demoMode\(\)\) return \{ error:/);
  assert.match(read("../app/api/saved/[id]/route.ts"), /isDemoId\(id\)/);
  assert.match(read("../app/api/bid-workspaces/[id]/route.ts"), /isDemoId\(id\)/);
  assert.match(read("../app/(workspace)/opportunities/[id]/page.tsx"), /robots: isDemoId\(id\).*index: false/);
});
