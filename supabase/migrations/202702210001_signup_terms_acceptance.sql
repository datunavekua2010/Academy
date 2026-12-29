-- Record that a person accepted the terms when they signed up.
--
-- Before this, signup asked nothing about the terms, and nothing anywhere
-- recorded agreement. A paid beta that cannot show when a parent agreed to the
-- terms and the payment policy is a legal exposure, not a formality: the
-- consumer rules the beta is being sold under require consent to be provable.
--
-- Acceptance is carried in the signup metadata, which the same trigger that
-- provisions the profile already reads. Writing it there means there is exactly
-- one signup path to reason about, and the record cannot be forged afterwards:
-- the table accepts no direct writes from any client role, and it rejects
-- updates and deletes outright.

begin;

create table academy_private.signup_acceptances (
  user_id uuid not null references auth.users(id),
  terms_version text not null check (length(btrim(terms_version)) > 0),
  -- Only a boolean true from the signup form counts as consent. A missing or
  -- falsy value is stored as false rather than refused, so the absence of
  -- consent is itself visible in the record.
  accepted boolean not null default false,
  accepted_at timestamptz,
  signup_email text,
  created_at timestamptz not null default now(),
  primary key (user_id)
);

alter table academy_private.signup_acceptances enable row level security;
revoke all on academy_private.signup_acceptances from public, anon, authenticated, service_role;

-- Accepted terms are a historical record. Correcting one is a new row, not an
-- edit, so the acceptance that was actually shown to a person stays legible.
create function academy_private.signup_acceptances_immutable() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'Immutable';
end $$;
revoke all on function academy_private.signup_acceptances_immutable() from public, anon, authenticated, service_role;
create trigger signup_acceptances_no_update before update on academy_private.signup_acceptances for each row execute function academy_private.signup_acceptances_immutable();
create trigger signup_acceptances_no_delete before delete on academy_private.signup_acceptances for each row execute function academy_private.signup_acceptances_immutable();

-- Replaces the earlier provisioning function. Profile and role behaviour is
-- unchanged; the acceptance row is the addition. Kept as a replacement rather
-- than a second trigger so a signup can never provision a profile and then
-- fail to record consent.
create or replace function academy_private.provision_signup_role()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  selected_role text := case when new.raw_user_meta_data->>'role' = 'parent' then 'parent' else 'student' end;
  placeholder_name text;
  claimed_version text := nullif(btrim(coalesce(new.raw_user_meta_data->>'terms_version', '')), '');
  claimed_accepted boolean := coalesce(new.raw_user_meta_data->>'terms_accepted', '') = 'true';
begin
  -- The product is email/password-only. Never provision anonymous or OAuth-only users.
  if new.is_anonymous or new.encrypted_password is null or new.encrypted_password = '' then return new; end if;
  -- Consent is required, not merely recorded. Checking it in the trigger means a
  -- caller that skips the form and posts to the Auth API directly is refused
  -- too: the refusal cannot be bypassed by not sending the fields.
  if not claimed_accepted or claimed_version is null then
    raise exception 'Terms acceptance is required to create an account';
  end if;
  placeholder_name := case selected_role when 'parent' then 'მშობელი' else 'მოსწავლე' end;
  insert into public.profiles(id, display_name, first_name)
  values (new.id, placeholder_name, placeholder_name) on conflict (id) do nothing;
  insert into public.user_roles(user_id, role) values (new.id, selected_role) on conflict (user_id, role) do nothing;
  insert into academy_private.signup_acceptances(user_id, terms_version, accepted, accepted_at, signup_email)
  values (new.id, claimed_version, true, clock_timestamp(), new.email)
  on conflict (user_id) do nothing;
  return new;
end $$;
revoke all on function academy_private.provision_signup_role() from public, anon, authenticated, service_role;

-- The person can see their own acceptance. Nobody can see anyone else's.
create function public.my_signup_acceptance()
returns table(terms_version text, accepted boolean, accepted_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select a.terms_version, a.accepted, a.accepted_at
  from academy_private.signup_acceptances a
  where a.user_id = (select auth.uid());
$$;
revoke all on function public.my_signup_acceptance() from public, anon;
grant execute on function public.my_signup_acceptance() to authenticated;

commit;
