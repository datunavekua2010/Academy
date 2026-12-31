-- AI tutor: part of the paid plans recorded in academy_private.beta_grants.
--
-- Daily allowance per student (Asia/Tbilisi day):
--   19.99 GEL plan (amount_tetri = 1999): no AI tutor
--   24.99 GEL plan (amount_tetri = 2499): 15 messages per day
--   29.99 GEL plan (amount_tetri = 2999): 45 messages per day
-- The allowance follows the amount recorded by the operator for one period.
-- Any other amount gets no AI tutor, so a multi-period or custom payment never
-- unlocks a higher tier by accident. The plan is read from the existing grant
-- table; no new purchase, card data, or child-facing price is stored here. A
-- student is covered when the student or a linked parent (with the parent
-- role) has an active, unexpired grant.
--
-- Not applied to any project yet. The browser may call ai_tutor_status() and
-- ai_tutor_consume() for its own account only; the identity always comes from
-- the session and never from an argument.
begin;

create table academy_private.ai_tutor_usage (
  student_id uuid not null references public.profiles(id) on delete cascade,
  usage_day date not null,
  messages integer not null check (messages >= 0 and messages <= 100),
  updated_at timestamptz not null default clock_timestamp(),
  primary key (student_id, usage_day)
);
alter table academy_private.ai_tutor_usage enable row level security;
revoke all on academy_private.ai_tutor_usage from public, anon, authenticated, service_role;

create function academy_private.ai_tutor_daily_allowance(p_amount_tetri integer) returns integer
language sql immutable set search_path = '' as $$
  select case
    when p_amount_tetri = 2999 then 45
    when p_amount_tetri = 2499 then 15
    else 0
  end
$$;
revoke all on function academy_private.ai_tutor_daily_allowance(integer) from public, anon, authenticated, service_role;

create function academy_private.ai_tutor_plan_allowance(p_account uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(max(academy_private.ai_tutor_daily_allowance(g.amount_tetri)), 0)
  from academy_private.beta_grants g
  where g.state = 'active' and g.period_end > statement_timestamp()
    and (
      g.parent_id = p_account
      or exists (
        select 1 from public.parent_students ps
        join public.user_roles r on r.user_id = ps.parent_id and r.role = 'parent'
        where ps.student_id = p_account and ps.parent_id = g.parent_id
      )
    );
$$;
revoke all on function academy_private.ai_tutor_plan_allowance(uuid) from public, anon, authenticated, service_role;

-- Read-only status for the help panel. Never reveals another account's data.
create function public.ai_tutor_status()
returns table(available boolean, daily_limit integer, used integer, remaining integer)
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  lim integer;
  today date;
  n integer := 0;
begin
  if actor is null then return query select false, 0, 0, 0; return; end if;
  lim := academy_private.ai_tutor_plan_allowance(actor);
  today := (statement_timestamp() at time zone 'Asia/Tbilisi')::date;
  select coalesce(max(u.messages), 0) into n
    from academy_private.ai_tutor_usage u
    where u.student_id = actor and u.usage_day = today;
  return query select lim > 0, lim, n, case when lim > 0 then greatest(lim - n, 0) else 0 end;
end $$;

-- Atomic consume of one message. The caller identity is the session user; there
-- is no account parameter. Returns 'locked' when no plan covers the AI tutor
-- and 'limit' when today's allowance is used up.
create function public.ai_tutor_consume()
returns table(allowed boolean, remaining integer, reason text)
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  today date := (statement_timestamp() at time zone 'Asia/Tbilisi')::date;
  lim integer;
  n integer;
begin
  if actor is null then return query select false, 0, 'unauthenticated'; return; end if;
  lim := academy_private.ai_tutor_plan_allowance(actor);
  if lim <= 0 then return query select false, 0, 'locked'; return; end if;
  insert into academy_private.ai_tutor_usage as u (student_id, usage_day, messages)
    values (actor, today, 0)
    on conflict (student_id, usage_day) do nothing;
  select u.messages into n from academy_private.ai_tutor_usage u
    where u.student_id = actor and u.usage_day = today for update;
  if n >= lim then return query select false, 0, 'limit'; return; end if;
  update academy_private.ai_tutor_usage u
    set messages = n + 1, updated_at = clock_timestamp()
    where u.student_id = actor and u.usage_day = today;
  return query select true, lim - n - 1, 'ok';
end $$;

revoke all on function public.ai_tutor_status(), public.ai_tutor_consume() from public, anon, authenticated, service_role;
grant execute on function public.ai_tutor_status(), public.ai_tutor_consume() to authenticated;

commit;
