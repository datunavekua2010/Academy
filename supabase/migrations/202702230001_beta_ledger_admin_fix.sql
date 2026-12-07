-- Fix a defect in 202702180001_beta_manual_grants.sql.
--
-- public.beta_grant_ledger() called academy_private.beta_require_admin(actor)
-- with an argument, but beta_require_admin was changed to take NO arguments
-- (it now resolves the caller from the verified session, which is what closed
-- the impersonation hole). Every call therefore failed with
--   42883: function academy_private.beta_require_admin(uuid) does not exist
--
-- beta_grant_record and beta_grant_revoke already call it correctly with no
-- argument. Only beta_grant_ledger is replaced here: same return type, same
-- body, same security posture, only the admin check changes.

begin;

create or replace function public.beta_grant_ledger()
returns table(parent_id uuid, amount_tetri integer, period_start timestamptz,
              period_end timestamptz, reference text, state text, created_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := academy_private.beta_require_admin();
begin
  return query
    select g.parent_id, g.amount_tetri, g.period_start, g.period_end, g.reference, g.state, g.created_at
    from academy_private.beta_grants g order by g.created_at desc limit 500;
end $$;

revoke all on function public.beta_grant_ledger() from public, anon;
grant execute on function public.beta_grant_ledger() to authenticated;

commit;
