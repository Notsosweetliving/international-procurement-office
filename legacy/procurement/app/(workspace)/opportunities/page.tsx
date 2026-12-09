import { Suspense } from "react";
import { OpportunityResults } from "@/components/opportunity-results";
import { freshnessLabel, listSyncStates, searchCachedOpportunities } from "@/lib/opportunities/cache";
import type { OpportunitySource } from "@/lib/opportunities/types";
import { Icon } from "@/components/icons";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { listActiveBidWorkspaces } from "@/lib/repositories/bid-workspace";
import { connection } from "next/server";
import { demoMode, searchDemoOpportunities } from "@/lib/opportunities/demo";

export const runtime = "nodejs";
const SOURCES: { value: string; label: string }[] = [
  { value: "all", label: "All sources" },
  { value: "TED", label: "EU TED" },
  { value: "UK", label: "UK Government" },
  { value: "SAM", label: "US Federal" },
];
const validSource = (value: unknown): OpportunitySource[] | undefined =>
  typeof value === "string" && ["TED", "UK", "SAM"].includes(value)
    ? [value as OpportunitySource]
    : undefined;
export default async function Opportunities(
  props: PageProps<"/opportunities">,
) {
  const params = await props.searchParams;
  const q = typeof params.q === "string" ? params.q : "",
    source = typeof params.source === "string" ? params.source : "all",
    visible = 50;
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="eyebrow">{demoMode() ? "GLOBAL PROCUREMENT / DEMONSTRATION" : "GLOBAL PROCUREMENT / OFFICIAL SOURCES"}</div>
          <h1>Opportunities</h1>
          <p>
            {demoMode() ? "Explore illustrative procurement opportunities across international markets." : "Search EU, UK and US federal public procurement in one workspace."}
          </p>
        </div>
      </header>
      {demoMode() ? <p className="auth-context">Demonstration preview — sample procurement opportunities.</p> : null}
      <form className="search-wide source-search" action="/opportunities">
        <Icon name="search" />
        <input
          name="q"
          defaultValue={q}
          aria-label="Search opportunities"
          placeholder="Search software, networking, vehicles…"
        />
        {!demoMode() ? <label>
          <span className="sr-only">Procurement source</span>
          <select name="source" defaultValue={source}>
            {SOURCES.map((x) => (
              <option value={x.value} key={x.value}>
                {x.label}
              </option>
            ))}
          </select>
        </label> : null}
        <button type="submit">Search</button>
      </form>
      {demoMode() ? <form className="search-wide source-search" action="/opportunities">
        <input type="hidden" name="q" value={q} />
        <label><span className="sr-only">Country</span><select name="countries" defaultValue={typeof params.countries === "string" ? params.countries : ""}><option value="">All countries</option>{["United Kingdom", "France", "Germany", "United States", "Italy", "Netherlands", "Belgium", "Spain", "Switzerland", "Sweden"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label><span className="sr-only">Industry</span><select name="categories" defaultValue={typeof params.categories === "string" ? params.categories : ""}><option value="">All industries</option>{["Digital & IT", "Energy", "Transport", "Healthcare", "Logistics", "Construction"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label><span className="sr-only">Minimum value</span><select name="minValue" defaultValue={typeof params.minValue === "string" ? params.minValue : ""}><option value="">Any value</option><option value="5000000">5 million+</option><option value="10000000">10 million+</option><option value="25000000">25 million+</option></select></label>
        <label><span className="sr-only">Sort</span><select name="sort" defaultValue={typeof params.sort === "string" ? params.sort : "newest"}><option value="newest">Newest</option><option value="closing_soon">Closing soon</option><option value="highest_value">Highest value</option></select></label>
        <button type="submit">Apply filters</button>
      </form> : null}
      <Suspense fallback={<Loading />}>
        <Results q={q} source={source} params={params} visible={visible} />
      </Suspense>
    </div>
  );
}
const listParam = (value: string | string[] | undefined) => typeof value === "string" ? value.split(",").map((item) => item.trim()).filter(Boolean) : undefined;
const numberParam = (value: string | string[] | undefined) => typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value)) ? Number(value) : undefined;
async function Results({ q, source, params, visible }: { q: string; source: string; params: Awaited<PageProps<"/opportunities">["searchParams"]>; visible: number }) {
  await connection();
  const auth = await getAuthenticatedUser();
  const closingWithinDays = numberParam(params.closingWithinDays);
  const [result, states] = demoMode() ? [searchDemoOpportunities({ query: q, countries: listParam(params.countries), categories: listParam(params.categories), minValue: numberParam(params.minValue), maxValue: numberParam(params.maxValue), sort: params.sort === "closing_soon" ? "deadline" : params.sort === "highest_value" ? "value_desc" : "newest", limit: visible }), []] as const : auth.client ? await Promise.all([
    searchCachedOpportunities(auth.client, {
      query: q,
      sources: validSource(source),
      countries: listParam(params.countries),
      categories: listParam(params.categories),
      minValue: numberParam(params.minValue),
      maxValue: numberParam(params.maxValue),
      currency: typeof params.currency === "string" ? params.currency : undefined,
      closingWithinDays,
      sort: params.sort === "closing_soon" ? "deadline" : params.sort === "highest_value" ? "value_desc" : "newest",
      limit: visible,
    }, Boolean(auth.user)),
    auth.user ? listSyncStates(auth.client) : Promise.resolve([]),
  ]) : [{ items: [], total: 0 }, []];
  const workspaces =
    auth.client && auth.user
      ? await listActiveBidWorkspaces(auth.client, auth.user.id).catch(() => [])
      : [];
  const workspaceStatuses = Object.fromEntries(
    workspaces.map((workspace) => [
      workspace.source_opportunity_id,
      { decision: workspace.decision, readiness: workspace.readiness_score },
    ]),
  );
  const title = q
    ? `${q[0]?.toUpperCase() ?? ""}${q.slice(1)} opportunities`
    : "Procurement opportunities";
  const appendParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (typeof value === "string") appendParams.set(key, value);
  return (
    <>
      {!demoMode() ? <div className="source-pills">
        {SOURCES.map((x) => (
          <a
            className={source === x.value ? "active" : ""}
            href={`/opportunities?${new URLSearchParams({ q, source: x.value })}`}
            key={x.value}
          >
            {x.label}
          </a>
        ))}
        <span className="source-coming-soon">NATO — coming soon</span>
      </div> : null}
      <div className="results-summary">
        <div>
          <h2>{title}</h2>
          <p>
            {result.items.length
              ? `${result.total} ${demoMode() ? "sample" : "cached procurement"} result${result.total === 1 ? "" : "s"}`
              : "No matching opportunities found"}
          </p>
        </div>
        <span>
          {demoMode() ? "Demonstration data" : source === "all"
            ? auth.user ? freshnessLabel(states) : "Public procurement notices"
            : source === "SAM" && result.items.length
              ? `US Federal · ${freshnessLabel(states, "SAM").replace(/^Updated /, "last refreshed ")}`
              : SOURCES.find((x) => x.value === source)?.label}
        </span>
      </div>
      {result.items.length ? (
        <OpportunityResults initialItems={result.items} total={result.total} query={appendParams.toString()} workspaceStatuses={workspaceStatuses} />
      ) : (
        <div className="state-card">
          <b>{demoMode() ? "No matching sample opportunities found." : source === "SAM" ? "US Federal data is temporarily delayed" : result.error || (!q && source === "all") ? "Public procurement data is temporarily delayed" : "No matching opportunities found."}</b>
          <p>
            {demoMode() ? "Try a broader keyword or remove a filter." : source === "SAM" ? "Previously cached opportunities will remain available after a successful refresh." : result.error || (!q && source === "all") ? "Check again after the next data refresh." : "Try a broader keyword such as software, construction or vehicles."}
          </p>
        </div>
      )}
    </>
  );
}
function Loading() {
  return (
    <div className="results-loading">
      {[1, 2, 3].map((x) => (
        <div key={x} />
      ))}
    </div>
  );
}
