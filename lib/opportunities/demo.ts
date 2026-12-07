import type { Opportunity } from "./types";
import type { OpportunitySearchParams, OpportunitySearchResult } from "./providers/types";

export const demoMode = () => process.env.IPO_DEMO_MODE === "true";
export const isDemoId = (id: string) => id.startsWith("demo-");

const rows: Array<[string, string, string, string, string, string, number, string, string, string, string]> = [
  ["uk-cyber", "United Kingdom", "Cybersecurity Infrastructure Services", "Digital & IT", "Northbridge Digital Authority", "Local government", 4200000, "GBP", "2026-12-07", "2027-01-29", "Managed security monitoring, network hardening, incident response and staff training across public facilities."],
  ["fr-renewables", "France", "Renewable Energy Infrastructure", "Energy", "Agence Énergie Territoriale", "Regional authority", 18500000, "EUR", "2026-12-06", "2027-02-12", "Design and installation of solar generation, battery storage and grid interconnection at civic sites."],
  ["de-rail", "Germany", "Railway Modernisation", "Transport", "Rheinland Regional Transit Office", "Regional transport authority", 67000000, "EUR", "2026-12-05", "2027-02-26", "Upgrade signalling, station accessibility and passenger information systems on a regional rail corridor."],
  ["us-cloud", "United States", "Cloud Computing Services", "Digital & IT", "Federal Civic Technology Bureau", "Federal agency", 12500000, "USD", "2026-12-04", "2027-01-22", "Provide secure cloud hosting, migration support and managed operations for public service applications."],
  ["it-health", "Italy", "Public Healthcare Equipment", "Healthcare", "Lombardia Community Health Consortium", "Public healthcare consortium", 7800000, "EUR", "2026-12-03", "2027-02-05", "Supply diagnostic imaging equipment, installation, clinical training and five years of maintenance."],
  ["nl-digital", "Netherlands", "Digital Government Transformation", "Digital & IT", "Holland Public Services Agency", "Central government agency", 9600000, "EUR", "2026-12-02", "2027-01-31", "Modernise citizen-facing digital services, identity integration and accessible case management."],
  ["be-logistics", "Belgium", "Logistics and Supply Chain Services", "Logistics", "Flanders Public Supply Office", "Regional authority", 3400000, "EUR", "2026-12-01", "2027-01-18", "Operate storage, inventory tracking and distribution of essential public-sector supplies."],
  ["es-airport", "Spain", "Airport Infrastructure Development", "Construction", "Iberian Airports Development Agency", "Public infrastructure agency", 42500000, "EUR", "2026-12-07", "2027-03-05", "Expand terminal capacity, energy-efficient building systems and accessible passenger circulation."],
  ["ch-enterprise", "Switzerland", "Enterprise IT Solutions", "Digital & IT", "Alpine Cantonal Services", "Cantonal authority", 5900000, "CHF", "2026-12-06", "2027-02-19", "Deliver enterprise collaboration software, integration, migration and support services."],
  ["se-urban", "Sweden", "Sustainable Urban Development", "Construction", "Nordic City Development Board", "Municipal authority", 28000000, "SEK", "2026-12-05", "2027-03-12", "Plan and construct low-carbon streets, stormwater systems and public green spaces."],
];

export const DEMO_OPPORTUNITIES: Opportunity[] = rows.map(([slug, country, title, category, buyer, buyerType, value, currency, published, deadline, summary], i) => ({
  id: `demo-${slug}`,
  reference: `SAMPLE-${String(i + 1).padStart(3, "0")}`,
  title,
  buyer: { id: `demo-buyer-${i + 1}`, name: buyer, type: buyerType, country },
  country, category, value, currency,
  publishedAt: `${published}T12:00:00Z`, deadline: `${deadline}T17:00:00Z`,
  eligibility: "Demonstration only. Illustrative supplier eligibility; no application is possible.",
  summary: `${summary} Fictional demonstration opportunity; no live tender or contracting authority is represented.`,
  match: null, requirements: [{ id: `demo-requirement-${i + 1}`, title: "Illustrative eligibility", detail: "Relevant delivery experience and applicable professional certifications would be expected in a real procurement.", mandatory: true }],
  documents: [], source: "mock", sourceOrganization: "IPO demonstration data",
}));

export function searchDemoOpportunities(params: OpportunitySearchParams = {}): OpportunitySearchResult {
  const q = params.query?.trim().toLowerCase();
  let items = DEMO_OPPORTUNITIES.filter((o) =>
    (!q || [o.title, o.summary, o.country, o.category, o.buyer.name].some((v) => v.toLowerCase().includes(q))) &&
    (!params.sources?.length || params.sources.includes("mock")) &&
    (!params.countries?.length || params.countries.includes(o.country)) &&
    (!params.categories?.length || params.categories.includes(o.category)) &&
    (params.minValue == null || (o.value ?? 0) >= params.minValue) &&
    (params.maxValue == null || (o.value ?? 0) <= params.maxValue) &&
    (!params.currency || o.currency === params.currency.toUpperCase()) &&
    (!params.deadlineBefore || (o.deadline ?? "") <= params.deadlineBefore!) &&
    (!params.closingWithinDays || (o.deadline && new Date(o.deadline).getTime() <= Date.now() + params.closingWithinDays * 86400000))
  );
  items = [...items].sort((a, b) => params.sort === "deadline" ? (a.deadline ?? "").localeCompare(b.deadline ?? "") : params.sort === "value_desc" ? (b.value ?? 0) - (a.value ?? 0) : (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  const total = items.length, limit = Math.min(200, Math.max(1, params.limit ?? 20)), start = (Math.max(1, params.page ?? 1) - 1) * limit;
  return { items: items.slice(start, start + limit), total };
}

export const getDemoOpportunity = (id: string) => DEMO_OPPORTUNITIES.find((o) => o.id === id) ?? null;
