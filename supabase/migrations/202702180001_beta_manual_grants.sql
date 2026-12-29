-- Manual beta invoicing: one paid plan, recorded by the operator.
--
-- During the closed beta there is no checkout and no subscription engine. The
-- operator issues an invoice, confirms the bank transfer, and records the grant
-- here. Access is derived from the newest unexpired row, so a grant is never a
-- boolean flag that has to be remembered and reverted by hand.
--
-- Deliberately stores no card data, no invoice number text from a provider and
-- no personal message: only the amount, the period boundary and an auditor note.
begin;

create table academy_private.beta_grants (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  parent_id uuid not null references auth.users(id) on delete cascade,
  -- Amount actually received, in tetri (1 GEL = 100 tetri) to avoid float money.
  amount_tetri integer not null check (amount_tetri > 0),
  currency char(3) not null default 'GEL' check (currency = 'GEL'),
  period_start timestamptz not null default statement_timestamp(),
  period_end timestamptz not null,
  -- Internal bookkeeping reference only: an invoice number, never card details.
  reference text not null check (length(reference) between 1 and 80),
  note text not null default '' check (length(note) <= 500),
  state text not null default 'active' check (state in ('active','revoked')),
  granted_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default clock_timestamp(),
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id) on delete restrict,
  constraint beta_grants_period check (period_end > period_start),
  constraint beta_grants_revoked check (
    (state = 'active' and revoked_at is null and revoked_by is null)
    or (state = 'revoked' and revoked_at is not null)
  )
);

-- One paid period per parent per start date; a repeat with the same request_id
-- is idempotent, a repeat with a new request_id for the same period is refused.
create unique index beta_grants_parent_period on academy_private.beta_grants(parent_id, period_start);
create index beta_grants_lookup on academy_private.beta_grants(parent_id, period_end desc);

alter table academy_private.beta_grants enable row level security;
revoke all on academy_private.beta_grants from public, anon, authenticated, service_role;

-- Immutable audit trail. Every grant and revocation appends here, and rows can
-- never be edited or removed, so a dispute can be answered from the record.
create table academy_private.beta_grant_events (
  id bigint generated always as identity primary key,
  grant_id uuid not null references academy_private.beta_grants(id) on delete restrict,
  parent_id uuid not null,
  action text not null check (action in ('granted','revoked')),
  amount_tetri integer,
  period_end timestamptz,
  reference text,
  actor uuid not null,
  recorded_at timestamptz not null default clock_timestamp()
);
alter table academy_private.beta_grant_events enable row level security;
revoke all on academy_private.beta_grant_events from public, anon, authenticated, service_role;

create function academy_private.beta_grant_immutable() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'Immutable';
end $$;

create trigger beta_grant_events_immutable
  before update or delete on academy_private.beta_grant_events
  for each row execute function academy_private.beta_grant_immutable();

-- Only an existing admin may record money. The check reads the same
-- public.user_roles table the admin area uses, so there is one notion of admin.
create function academy_private.beta_require_admin() returns uuid
language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  -- The caller's identity comes from the verified session. It is never accepted
  -- as an argument: a parameter would let any signed-in account name an admin
  -- and act as one, and the audit trail would name the admin who did nothing.
  if actor is null then raise exception 'Unavailable'; end if;
  perform 1 from public.user_roles r
    where r.user_id = actor and r.role = 'admin' limit 1;
  if not found then raise exception 'Unavailable'; end if;
  perform 1 from auth.users u
    where u.id = actor and u.email_confirmed_at is not null
      and u.deleted_at is null and not coalesce(u.is_anonymous, false)
      and (u.banned_until is null or u.banned_until <= statement_timestamp());
  if not found then raise exception 'Unavailable'; end if;
  return actor;
end $$;

create function public.beta_grant_record(
  p_request uuid, p_parent uuid,
  p_amount_tetri integer, p_days integer, p_reference text, p_note text
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare grant_id uuid; existing academy_private.beta_grants%rowtype; p_actor uuid;
begin
  p_actor := academy_private.beta_require_admin();
  if p_request is null or p_parent is null then raise exception 'Unavailable'; end if;
  if p_days is null or p_days < 1 or p_days > 90 then raise exception 'Unavailable'; end if;
  if p_amount_tetri is null or p_amount_tetri < 1 or p_amount_tetri > 10000000 then raise exception 'Unavailable'; end if;

  perform 1 from auth.users u
    where u.id = p_parent and u.email_confirmed_at is not null
      and u.deleted_at is null and not coalesce(u.is_anonymous, false);
  if not found then raise exception 'Unavailable'; end if;

  -- Idempotent retry of the same request returns the original row.
  select * into existing from academy_private.beta_grants where request_id = p_request;
  if found then
    if existing.parent_id <> p_parent then raise exception 'Unavailable'; end if;
    return existing.id;
  end if;

  if exists (select 1 from academy_private.beta_grants g
             where g.parent_id = p_parent and g.state = 'active'
               and g.period_end > statement_timestamp()) then
    raise exception 'Already active';
  end if;

  insert into academy_private.beta_grants(
    request_id, parent_id, amount_tetri, period_start, period_end, reference, note, granted_by
  ) values (
    p_request, p_parent, p_amount_tetri, statement_timestamp(),
    statement_timestamp() + make_interval(days => p_days), p_reference, coalesce(p_note,''), p_actor
  ) returning id into grant_id;

  insert into academy_private.beta_grant_events(grant_id, parent_id, action, amount_tetri, period_end, reference, actor)
    select grant_id, p_parent, 'granted', g.amount_tetri, g.period_end, g.reference, p_actor
    from academy_private.beta_grants g where g.id = grant_id;

  return grant_id;
end $$;

create function public.beta_grant_revoke(p_parent uuid)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare grant_id uuid; p_actor uuid;
begin
  p_actor := academy_private.beta_require_admin();
  if p_parent is null then raise exception 'Unavailable'; end if;

  update academy_private.beta_grants g
    set state = 'revoked', revoked_at = statement_timestamp(), revoked_by = p_actor
    where g.parent_id = p_parent and g.state = 'active'
      and g.period_end > statement_timestamp()
    returning g.id into grant_id;
  if grant_id is null then return false; end if;

  insert into academy_private.beta_grant_events(grant_id, parent_id, action, actor)
    values (grant_id, p_parent, 'revoked', p_actor);
  return true;
end $$;

-- The single read the app uses. A parent may read only their own entitlement;
-- the RPC resolves identity from the session and ignores any supplied id.
create function public.beta_access_state()
returns table(active boolean, period_end timestamptz, plan text)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null then return query select false, null::timestamptz, null::text; return; end if;
  return query
    select true, g.period_end, 'beta-solo'::text
    from academy_private.beta_grants g
    where g.parent_id = actor and g.state = 'active' and g.period_end > statement_timestamp()
    order by g.period_end desc limit 1;
  if not found then return query select false, null::timestamptz, null::text; end if;
end $$;

-- Operator ledger: every grant with its current state, for the spreadsheet's
-- source of truth. Admin only.
create function public.beta_grant_ledger()
returns table(parent_id uuid, amount_tetri integer, period_start timestamptz,
              period_end timestamptz, reference text, state text, created_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  perform academy_private.beta_require_admin(actor);
  return query
    select g.parent_id, g.amount_tetri, g.period_start, g.period_end, g.reference, g.state, g.created_at
    from academy_private.beta_grants g order by g.created_at desc limit 500;
end $$;

revoke all on function public.beta_grant_record(uuid,uuid,integer,integer,text,text),
  public.beta_grant_revoke(uuid), public.beta_access_state(),
  public.beta_grant_ledger() from public, anon;
grant execute on function public.beta_grant_record(uuid,uuid,integer,integer,text,text),
  public.beta_grant_revoke(uuid), public.beta_grant_ledger() to authenticated;
grant execute on function public.beta_access_state() to authenticated;

commit;
