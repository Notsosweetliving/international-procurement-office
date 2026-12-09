import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AiOpportunityIntelligence } from "@/components/ai-opportunity-intelligence";
import { OpportunityMatchDetail } from "@/components/opportunity-match-detail";
import { SaveOpportunityButton } from "@/components/save-opportunity-button";
import { BidWorkspace } from "@/components/bid-workspace";
import { isAiAvailable } from "@/lib/ai/client";
import {
  formatCurrency,
  formatDate,
  deadlineStatus,
} from "@/lib/opportunities/format";
import { getCachedOpportunity } from "@/lib/opportunities/cache";
import type { Opportunity } from "@/lib/opportunities/types";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { getPersistedAnalysis } from "@/lib/repositories/analysis";
import { isSaved } from "@/lib/repositories/saved";
import { getBidWorkspace } from "@/lib/repositories/bid-workspace";
import { getCompanyProfile } from "@/lib/repositories/company";
import { calculateOpportunityMatch } from "@/lib/matching/engine";
import { demoMode, getDemoOpportunity, isDemoId } from "@/lib/opportunities/demo";
export const runtime = "nodejs";
export async function generateMetadata({
  params,
}: PageProps<"/opportunities/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { client, user } = await getAuthenticatedUser();
  const opportunity = demoMode() ? getDemoOpportunity(id) : client ? await getCachedOpportunity(client, id, Boolean(user)).catch(() => null) : null;
  if (!opportunity) return { title: "Opportunity unavailable", robots: { index: false } };
  return {
    title: opportunity.title,
    description: opportunity.summary.slice(0, 155),
    robots: isDemoId(id) ? { index: false, follow: false } : undefined,
    alternates: isDemoId(id) ? undefined : { canonical: `/opportunities/${encodeURIComponent(id)}` },
  };
}
export default async function Detail({
  params,
}: PageProps<"/opportunities/[id]">) {
  const { id } = await params;
  const auth = await getAuthenticatedUser();
  const o = demoMode() ? getDemoOpportunity(id) : auth.client ? await getCachedOpportunity(auth.client, id, Boolean(auth.user)).catch(() => null) : null;
  if (!o) notFound();
  const [saved, persisted, bidWorkspace, profile] =
    !demoMode() && auth.client && auth.user
      ? await Promise.all([
          isSaved(auth.client, auth.user.id, o.id),
          getPersistedAnalysis(
            auth.client,
            auth.user.id,
            o.source,
            o.id,
            o.publishedAt,
          ),
          getBidWorkspace(auth.client, auth.user.id, o.id),
          getCompanyProfile(auth.client, auth.user.id),
        ])
      : [false, null, null, null];
  const match = profile ? calculateOpportunityMatch(profile, o) : null;
  const classifications = [
    o.cpvCodes?.length ? `CPV: ${o.cpvCodes.join(", ")}` : "",
    o.naicsCodes?.length ? `NAICS: ${o.naicsCodes.join(", ")}` : "",
    o.pscCodes?.length ? `PSC: ${o.pscCodes.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="page detail-page">
      <div className="breadcrumb">
        <Link href="/opportunities">Opportunities</Link>
        <span>/</span>
        <span>{o.reference}</span>
      </div>
      {demoMode() ? <p className="auth-context">Demonstration preview — sample procurement opportunities. This is a fictional notice and cannot be applied for.</p> : null}
      <header className="detail-header single">
        <div>
          <div className="eyebrow">
            {sourceName(o)} · {o.buyer.name}
          </div>
          <h1>{o.title}</h1>
          <div className="detail-meta">
            {[
              ["COUNTRY", o.country],
              ["ESTIMATED VALUE", formatCurrency(o.value, o.currency)],
              ["PUBLISHED", formatDate(o.publishedAt)],
              [
                "DEADLINE",
                o.deadline ? formatDate(o.deadline) : "Not disclosed",
              ],
              ["CATEGORY", o.category],
            ].map((x) => (
              <span key={x[0]}>
                <small>{x[0]}</small>
                {x[1]}
              </span>
            ))}
          </div>
        </div>
        {!demoMode() ? <SaveOpportunityButton opportunityId={o.id} initialSaved={saved} /> : null}
      </header>
      {auth.user && !demoMode() ? <div className="ai-note">
        <b>Deterministic intelligence</b>
        <span>
          Match Scores use your saved company profile and normalized official
          source data. No generative AI is involved.
        </span>
      </div> : null}
      {persisted ? (
        <div className="persisted-note">
          Analysis available in your private workspace
        </div>
      ) : null}
      {demoMode() ? null : auth.user ? <AiOpportunityIntelligence opportunity={o} available={isAiAvailable()} initialAnalysis={persisted} /> : <section className="guest-feature-prompt"><h2>AI tender intelligence</h2><p>Sign in to analyze this tender and keep your results private.</p><Link href={`/login?next=${encodeURIComponent(`/opportunities/${o.id}`)}`}>Sign in to analyze →</Link></section>}
      {demoMode() ? null : auth.user ? <BidWorkspace
        opportunity={o}
        initial={bidWorkspace}
        matchScore={match?.score ?? null}
      /> : <section className="guest-feature-prompt"><h2>Bid workspace</h2><p>Create an account to organize documents and prepare your bid.</p><Link href={`/signup?next=${encodeURIComponent(`/opportunities/${o.id}`)}`}>Create account →</Link></section>}
      <div className="detail-grid">
        <div>
          <Section n="01" title="Notice overview">
            <p className="lead">{o.summary}</p>
            {classifications ? (
              <p>
                {classifications}
                {o.procedureType ? ` · Procedure type ${o.procedureType}` : ""}
              </p>
            ) : null}
          </Section>
          {demoMode() ? <Section n="02" title="Illustrative eligibility requirements">
            <p>{o.eligibility}</p>
            {o.requirements.map((requirement) => <p key={requirement.id}><b>{requirement.title}:</b> {requirement.detail}</p>)}
          </Section> : null}
          {auth.user && !demoMode() ? <OpportunityMatchDetail opportunity={o} /> : null}
        </div>
        <aside>
          <Side label="IMPORTANT DATES">
            <div>
              <small>Published</small>
              <b>{formatDate(o.publishedAt)}</b>
            </div>
            <div>
              <small>Submission deadline</small>
              <b>{o.deadline ? formatDate(o.deadline) : "Not disclosed"}</b>
              <small>{deadlineStatus(o.deadline).label}</small>
            </div>
          </Side>
          <Side label="BUYER INFORMATION">
            <h3>{o.buyer.name}</h3>
            <p>
              {o.buyer.type}
              <br />
              {o.buyer.country}
            </p>
          </Side>
          <Side label={demoMode() ? "DEMONSTRATION NOTICE" : "ORIGINAL NOTICE"} className="original-notice-card">
            <p>
              {sourceName(o)} reference {o.reference}
            </p>
            {o.sourceUrl ? (
              <a
                className="external-button"
                href={o.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open official notice
              </a>
            ) : null}
            <small>Source: {sourceName(o)}</small>
          </Side>
        </aside>
      </div>
    </div>
  );
}
const sourceName = (o: Opportunity) =>
  o.source === "mock" ? "IPO sample data" : o.source === "UK"
    ? "UK Government"
    : o.source === "SAM"
      ? "US Federal"
      : o.source === "NATO"
        ? "NATO / NCIA"
        : "TED · European Union";
function Section({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="detail-section">
      <header>
        <span>{n}</span>
        <h2>{title}</h2>
      </header>
      {children}
    </section>
  );
}
function Side({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`side-card${className ? ` ${className}` : ""}`}>
      <span className="section-label">{label}</span>
      {children}
    </div>
  );
}
