-- Public procurement notices are already normalized from official sources.
-- Keep every account-owned table and every write operation under existing RLS.
grant select on public.procurement_opportunities to anon;
create policy "anonymous visitors read active procurement opportunities"
  on public.procurement_opportunities for select to anon
  using (is_active = true);
