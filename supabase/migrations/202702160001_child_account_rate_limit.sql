-- Server-only child-account abuse limits. The Worker hashes account and
-- verified network identifiers with a server-held HMAC key before calling.
-- No IP address, username, bearer token or password is stored here.
begin;
create table academy_private.child_account_rate_windows (
 scope text not null check(scope in ('network','identity')),
 action text not null check(action in ('create','list','login','reset')),
 identifier_hash text not null check(identifier_hash ~ '^[a-f0-9]{64}$'),
 window_start timestamptz not null,
 attempts integer not null check(attempts>0),
 primary key(scope,action,identifier_hash,window_start)
);
create index child_account_rate_windows_age on academy_private.child_account_rate_windows(window_start);
alter table academy_private.child_account_rate_windows enable row level security;
revoke all on academy_private.child_account_rate_windows from public,anon,authenticated,service_role;

-- Fixed five-minute windows, with independent network and identity buckets.
-- A SQL transaction atomically increments the counter even when denied.
create function public.child_account_consume_rate(p_scope text,p_hash text,p_action text) returns boolean
language plpgsql security definer set search_path='' as $$
declare slot timestamptz; used integer; max_attempts integer;
begin
 if p_scope is null or p_scope not in ('network','identity') or p_action is null or p_action not in ('create','list','login','reset')
   or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then raise exception 'Unavailable'; end if;
 slot:=pg_catalog.to_timestamp(pg_catalog.floor(extract(epoch from pg_catalog.clock_timestamp())/300)*300);
 max_attempts:=case when p_scope='network' then 100 when p_action='login' then 10 when p_action='list' then 60 else 10 end;
 insert into academy_private.child_account_rate_windows as w(scope,action,identifier_hash,window_start,attempts)
 values(p_scope,p_action,p_hash,slot,1)
 on conflict(scope,action,identifier_hash,window_start) do update set attempts=w.attempts+1 returning attempts into used;
 return used<=max_attempts;
end; $$;
-- Bounded maintenance; call from a scheduled server-only job. Never delete a
-- current or recent bucket; keys are pseudonymous, not anonymous.
create function public.child_account_prune_rate_windows() returns integer
language plpgsql security definer set search_path='' as $$
declare removed integer;
begin
 delete from academy_private.child_account_rate_windows where ctid in (
  select ctid from academy_private.child_account_rate_windows
  where window_start<pg_catalog.clock_timestamp()-interval '1 day' order by window_start limit 1000
 );
 get diagnostics removed=row_count;
 return removed;
end; $$;
revoke all on function public.child_account_prune_rate_windows() from public,anon,authenticated,service_role;
grant execute on function public.child_account_prune_rate_windows() to service_role;
revoke all on function public.child_account_consume_rate(text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.child_account_consume_rate(text,text,text) to service_role;
commit;
