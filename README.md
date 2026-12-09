# IPO Group V2.0 preview

IPO Group (working name: International Portfolio Office) is a proposed UK and US financial recovery information site. This branch is a **demonstration**, not an operational debt collection or payment service. No licence, registration status, legal identity, account access, payment capability, or partnership is claimed.

## Run and verify

```bash
npm ci
npx tsc --noEmit
npm run lint
npm test
npm run build
npm run dev
```

Open `/uk` or `/us`. The root redirects to `/uk`; region selection is manual. The affordability checker calculates locally. It does not call an API or persist inputs. Account and payment pages contain fictional examples and cannot transact.

## Procurement archive and restoration

The procurement platform is preserved in branch `archive/v1.1-procurement-platform` and tag `ipo-procurement-v1.1-demo-acbde40`, both pointing to commit `acbde40`. A copy of the historical application, migrations, setup guides and assets is also under `legacy/procurement/` in this branch. Historical Supabase configuration files are archive material only; none are imported by the active app. The existing production demonstration was deployment `6PRGoFassJrEbURMsqm4TshzTmDe` from `acbde40` when V2 development began.

To restore the procurement website, check out the archive tag or branch, deploy that commit to Vercel, or promote the known production deployment `6PRGoFassJrEbURMsqm4TshzTmDe`. Confirm the domain assignment and environment variables before promotion. No procurement database records or policies were changed as part of V2. Do not copy the archived Supabase credentials into this application.

## Operational separation

The active V2 app has no Supabase client, service role, API routes, payment processor, procurement cron, analytics, or financial data storage. Its Vercel Preview may inherit environment variables from the existing project; the active code does not read them. Before operational financial services launch, create a **separate Supabase project** with separate auth, database, storage, keys, RLS policies, backups and access controls. Use Preview and Production scopes deliberately and rotate any credentials that have been unnecessarily shared. Never repurpose the procurement Supabase project.

Account authentication, real payment processing, case management, customer data, communications, debt collection and live business services require a separate reviewed architecture. The demonstration must remain non-operational until those controls, legal permissions and policies are approved.

## Review before release

The brand name and all legal pages are provisional. Confirm legal entity, trademark, actual services, UK FCA permissions where applicable, UK GDPR obligations, US FDCPA and Regulation F obligations, applicable US state licensing and consumer protection rules, privacy notices, complaints handling, accessibility and security controls with qualified counsel and compliance owners. Replace the provisional policies with policies that accurately describe real operations before collecting data.
