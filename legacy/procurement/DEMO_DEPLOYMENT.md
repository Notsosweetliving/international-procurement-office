# Temporary public demonstration

Set the server-only Vercel environment variable `IPO_DEMO_MODE=true` for the deployment. The flag is off when absent or any value other than the literal string `true`. Redeploy after changing it. The fixture is `lib/opportunities/demo.ts`; it is never inserted into Supabase. Search, cards, and detail routes use fixtures only while the flag is on. Sample IDs begin with `demo-`, and sample details have no official notice links or application actions.

The demonstration blocks new account creation in both the page and server action. Existing sign-in remains available. Do not treat this as verification of production Supabase Auth settings.

To disable the demonstration, remove `IPO_DEMO_MODE` or set it to `false` for the relevant Vercel environment, then redeploy. The normal cache-backed procurement flow resumes without a code change; it may remain empty until the public database migration and cache population are complete.

Rollback: in Vercel Deployments, promote the last known production deployment (commit `b0c99be`, deployment `3DQUG88pPjwmj6ELgJQN8EXPFmDW`) to Production. Confirm the production domain points to that deployment and the original homepage appears. This does not alter database records or policies.
