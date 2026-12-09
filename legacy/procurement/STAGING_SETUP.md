# IPO V1.1 isolated staging setup

The Vercel Preview deployment currently has Supabase URL and service-role variable entries scoped to both Production and Preview. Their write-only values cannot prove database isolation. For this development pass, the owner explicitly authorized Preview signups against the production Supabase project. Those signups create real production accounts. **Do not apply the V1.1 migration to production during Preview testing.** The steps below describe how to establish an isolated staging environment later.

## 1. Create a separate Supabase project

In the Supabase Dashboard, create a new project for IPO staging in the intended organization and approved plan. Record its distinct project ref and URL. Do not clone production users, billing records, service-role keys, or private documents. Keep the staging database password and service-role key out of Git and client-visible variables.

Under Authentication, enable email/password signup, leave **Confirm Email** on, and leave anonymous account creation off; guest browsing uses the publishable/anon key without creating a user. Set the Site URL to the stable Vercel Preview branch URL and add only that Preview origin to Redirect URLs. Configure a custom SMTP sender before testing signups from addresses outside the Supabase project team. Review Authentication → Rate Limits; Supabase Auth rate limits and email confirmation remain the registration controls. Keep the staging confirmation and recovery emails pointed at the Preview domain.

## 2. Apply the schema to staging only

In the staging project's SQL Editor, run the files in `supabase/migrations/` in filename order, including `202612070001_open_procurement_read.sql` last. On an existing staging project, inspect the migration history first and run only unapplied migrations. The V1.1 migration replaces broad cache-table reads with a read-only public view containing reviewed notice fields; the underlying cache and account-owned tables remain inaccessible to `anon`.

After the migration, check counts in SQL Editor:

```sql
select count(*) from public.procurement_opportunities;
select count(*) from public.procurement_opportunities where is_active = true;
select count(*) from public.public_procurement_opportunities;
```

The final two counts should match. Verify `anon` can select the view but cannot select `procurement_opportunities`, `companies`, `saved_opportunities`, `bid_workspaces`, `suppliers`, or billing tables. Verify two staging users cannot read each other's private records. The migration does not copy or create procurement notices.

## 3. Isolate Vercel Preview variables

In Vercel → IPO project → Settings → Environment Variables, create **Preview overrides for `feat/v1.1-open-access-platform`** using the staging project's `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. The first two are public; the service-role key must remain server-only. Configure a staging-only `ADMIN_EMAILS` value for the test admin. Use separate staging/test values for `CRON_SECRET`, OpenAI, Stripe, and email integrations if those workflows are tested; never use live billing keys in Preview. `TED_API_BASE_URL` and `UK_FTS_API_BASE_URL` are optional official-default overrides. Leave SAM disabled unless staging SAM access is explicitly being tested.

When following this isolated-staging procedure, check that the Preview project ref differs from the Production ref before redeploying. Vercel environment variable changes require a new deployment; redeploy the feature branch after applying the overrides. The old `BETA_ACCESS_MODE` variable is no longer used for public signup and can be removed from Preview during configuration.

## 4. Populate and verify the procurement cache

The new staging project starts with an empty cache. Sign in as the staging admin on the Preview deployment and run **Sync TED** and **Sync UK** once from `/admin`. These paths use the staging service-role key to upsert normalized notices. Confirm nonzero active counts in SQL Editor and that `last_success_at` advances in `procurement_source_sync_state`. Do not repeatedly probe SAM. If the official sources are temporarily unavailable, use a small set of clearly identified official public notices for staging tests; do not copy private production records.

As a guest, verify `/`, `/opportunities`, search and source filters, a detail page, and its original official notice link. Check that the public API returns only active view rows, while direct private API requests return unauthorized. Test open registration, email confirmation, sign-in, onboarding, saved notices, bid workspace ownership, and sign-out with disposable staging users. Check desktop and mobile layouts.

Do not merge or deploy to Production until the staging checks pass and a separate production migration is approved.
