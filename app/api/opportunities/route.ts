import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { searchCachedOpportunities } from "@/lib/opportunities/cache";
import type { OpportunitySource } from "@/lib/opportunities/types";
import { demoMode, searchDemoOpportunities } from "@/lib/opportunities/demo";
const list = (value: string | null) => value?.split(",").map((x) => x.trim()).filter(Boolean);
const number = (value: string | null) => value && Number.isFinite(Number(value)) ? Number(value) : undefined;
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams, source = p.get("source"), offset = Math.max(0, number(p.get("offset")) ?? 0), limit = Math.min(50, Math.max(1, number(p.get("limit")) ?? 50));
  if ((p.get("q")?.length ?? 0) > 200 || offset > 10000 || (source && !["all", "TED", "UK", "SAM"].includes(source)) || (p.get("countries")?.length ?? 0) > 500 || (p.get("categories")?.length ?? 0) > 500)
    return NextResponse.json({ error: "Invalid search filters." }, { status: 400 });
  if (demoMode()) return NextResponse.json(searchDemoOpportunities({ query: p.get("q") ?? undefined, sources: source && source !== "all" ? [source as OpportunitySource] : undefined, countries: list(p.get("countries")), categories: list(p.get("categories")), minValue: number(p.get("minValue")), maxValue: number(p.get("maxValue")), currency: p.get("currency") ?? undefined, closingWithinDays: number(p.get("closingWithinDays")), sort: p.get("sort") === "closing_soon" ? "deadline" : p.get("sort") === "highest_value" ? "value_desc" : "newest", page: Math.floor(offset / limit) + 1, limit }));
  const { client, user } = await getAuthenticatedUser();
  if (!client) return NextResponse.json({ error: "Procurement data is unavailable." }, { status: 503 });
  const result = await searchCachedOpportunities(client, { query: p.get("q") ?? undefined, sources: source && ["TED", "UK", "SAM"].includes(source) ? [source as OpportunitySource] : undefined, countries: list(p.get("countries")), categories: list(p.get("categories")), minValue: number(p.get("minValue")), maxValue: number(p.get("maxValue")), currency: p.get("currency") ?? undefined, closingWithinDays: number(p.get("closingWithinDays")), sort: p.get("sort") === "closing_soon" ? "deadline" : p.get("sort") === "highest_value" ? "value_desc" : "newest", page: Math.floor(offset / limit) + 1, limit }, Boolean(user));
  return NextResponse.json(result);
}
