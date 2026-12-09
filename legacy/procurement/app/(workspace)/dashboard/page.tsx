import { DashboardAiSearch } from "@/components/dashboard-ai-search";
import { MatchedOpportunityList } from "@/components/matched-opportunity-list";
import { isAiAvailable } from "@/lib/ai/client";
import { freshnessLabel, listSyncStates, searchCachedOpportunities } from "@/lib/opportunities/cache";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { profileCompleteness } from "@/lib/company/profile";
import { getCompanyProfile } from "@/lib/repositories/company";
import { connection } from "next/server";
import Link from "next/link";
import { demoMode, searchDemoOpportunities } from "@/lib/opportunities/demo";

export const runtime = "nodejs";
export default async function Dashboard() {
  await connection();
  const auth = await getAuthenticatedUser();
  const [result, syncStates] = demoMode() ? [searchDemoOpportunities({ limit: 200 }), []] as const : auth.client ? await Promise.all([
    searchCachedOpportunities(auth.client, { limit: 200 }, Boolean(auth.user)),
    auth.user ? listSyncStates(auth.client) : Promise.resolve([]),
  ]) : [{ items: [], total: 0 }, []];
  const profile =
    auth.client && auth.user
      ? await getCompanyProfile(auth.client, auth.user.id).catch(() => null)
      : null;
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="eyebrow">WORKSPACE / GLOBAL PROCUREMENT</div>
          <h1>Intelligence</h1>
          <p>
            {auth.user
              ? demoMode() ? "Explore illustrative procurement opportunities across international markets." : "Official opportunities from multiple jurisdictions ranked against your company profile."
              : "Discover public procurement opportunities across international markets."}
          </p>
        </div>
      </header>
      {demoMode() ? <p className="auth-context">Demonstration preview — sample procurement opportunities.</p> : null}
      {auth.user && !demoMode() ? (
        <DashboardAiSearch available={isAiAvailable()} />
      ) : (
        <form className="search-wide source-search" action="/opportunities">
          <input name="q" aria-label="Search public opportunities" placeholder="Search public contracts…" />
          <button type="submit">Search opportunities</button>
        </form>
      )}
      {profile && profileCompleteness(profile) < 70 ? (
        <div className="profile-completion-prompt">
          <span>Complete your company profile to improve matching.</span>
          <a href="/company">Continue profile →</a>
        </div>
      ) : null}
      {auth.user && !profile ? (
        <div className="profile-completion-prompt">
          <span>Add your company profile to rank opportunities for your business.</span>
          <Link href="/company">Create company profile →</Link>
        </div>
      ) : null}
      <section>
        <div className="section-heading">
          <div>
            <span className="section-label">
              {demoMode() ? "DEMONSTRATION PROCUREMENT FEED" : auth.user ? "PERSONALISED MULTI-SOURCE FEED" : "PUBLIC PROCUREMENT FEED"}
            </span>
            <h2>{demoMode() ? "Sample opportunities" : auth.user ? "Recommended for you" : "Latest opportunities"}</h2>
          </div>
          {result.items.length ? <span>{demoMode() ? "10 sample opportunities" : auth.user ? `${freshnessLabel(syncStates)} · ranked from ${result.items.length} notices` : `${result.total} public notices`}</span> : null}
        </div>
        {!result.items.length ? (
          <div className="state-card">
            <b>Public procurement data is temporarily delayed.</b>
            <p>
              Check again after the next data refresh.
            </p>
          </div>
        ) : (
          <MatchedOpportunityList
            items={result.items}
            mode="dashboard"
          />
        )}
        {!auth.user ? <p className="public-feed-link"><Link href="/opportunities">Explore and filter all opportunities →</Link></p> : null}
      </section>
    </div>
  );
}
