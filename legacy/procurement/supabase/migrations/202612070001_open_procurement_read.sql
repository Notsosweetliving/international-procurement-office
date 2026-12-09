-- The cache row includes operational columns and extensible JSON metadata.
-- Publish only reviewed notice fields through a dedicated, read-only view.
-- This view deliberately runs with its migration owner's privileges and has
-- its own active-record filter; anon/authenticated have no base-table SELECT.
revoke select on public.procurement_opportunities from anon, authenticated;

create view public.public_procurement_opportunities
with (security_barrier = true, security_invoker = false) as
select
  source,
  source_opportunity_id,
  title,
  description,
  buyer_name,
  buyer_country,
  procurement_country,
  category,
  jsonb_build_object(
    'cpv', classification_codes -> 'cpv',
    'naics', classification_codes -> 'naics',
    'psc', classification_codes -> 'psc'
  ) as classification_codes,
  estimated_value_min,
  estimated_value_max,
  currency,
  published_at,
  deadline_at,
  procedure_type,
  case when source_url ~* '^https://[^/?#]+' then source_url else null end as source_url,
  jsonb_build_object(
    'reference', source_metadata -> 'reference',
    'eligibility', source_metadata -> 'eligibility',
    'buyerType', source_metadata -> 'buyerType',
    'buyerId', source_metadata -> 'buyerId',
    'descriptionUrl', case
      when source_metadata ->> 'descriptionUrl' ~* '^https://[^/?#]+'
      then source_metadata -> 'descriptionUrl' else null end,
    'sourceOrganization', source_metadata -> 'sourceOrganization'
  ) as source_metadata,
  search_vector,
  is_active
from public.procurement_opportunities
where is_active = true;

revoke all on public.public_procurement_opportunities from public, anon, authenticated;
grant select on public.public_procurement_opportunities to anon, authenticated;

-- Ordinary accounts need freshness only, not admin diagnostic error details.
revoke select on public.procurement_source_sync_state from anon, authenticated;
create view public.public_procurement_freshness
with (security_barrier = true, security_invoker = false) as
select source, last_success_at from public.procurement_source_sync_state;
revoke all on public.public_procurement_freshness from public, anon, authenticated;
grant select on public.public_procurement_freshness to anon, authenticated;
