-- ISOLATED REVIEW ONLY. Not an installable production migration. This is one
-- layer of a possible design; it does not provision accounts or authorize data.
-- Supabase Auth trigger/identity semantics must be verified in real staging.
-- Never create managed children before all identity and consent gates are proven.
begin;
create function academy_private.is_managed_child_email(p_email text) returns boolean
language sql immutable set search_path='' as $$
  select coalesce(lower(p_email) ~ '^[a-f0-9]{32}@child[.]invalid$',false);
$$;
revoke all on function academy_private.is_managed_child_email(text) from public,anon,authenticated,service_role;

-- Cover the role table itself, not only choose_email_role. The exception also
-- applies to SECURITY DEFINER role enrollment and admin grant RPCs.
create function academy_private.guard_managed_child_roles() returns trigger
language plpgsql security definer set search_path='' as $$
declare address text;
begin
 select u.email into address from auth.users u where u.id=new.user_id for key share;
 if not found then raise exception 'Role unavailable'; end if;
 if academy_private.is_managed_child_email(address) and new.role<>'student' then raise exception 'Role unavailable'; end if;
 return new;
end; $$;
create trigger managed_child_student_role_only before insert or update on public.user_roles
 for each row execute function academy_private.guard_managed_child_roles();
revoke all on function academy_private.guard_managed_child_roles() from public,anon,authenticated,service_role;

-- Prevent switching into/out of the reserved non-deliverable namespace and
-- changing a child email/phone/recovery target. This must be tested against the
-- provider's real Auth update, recovery and admin APIs before any deployment.
create function academy_private.guard_managed_child_auth_user() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if academy_private.is_managed_child_email(old.email) then
   if new.email is distinct from old.email or new.email_change is distinct from old.email_change
      or new.phone is distinct from old.phone or new.phone_change is distinct from old.phone_change
      or new.is_anonymous is distinct from old.is_anonymous then raise exception 'Identity unavailable'; end if;
 elsif academy_private.is_managed_child_email(new.email) then
   raise exception 'Identity unavailable';
 end if;
 return new;
end; $$;
create trigger managed_child_auth_user_immutable before update on auth.users
 for each row execute function academy_private.guard_managed_child_auth_user();
revoke all on function academy_private.guard_managed_child_auth_user() from public,anon,authenticated,service_role;

-- Child identities cannot gain OAuth or phone sign-in methods and existing
-- identity content cannot be rewritten into another provider or recovery target.
create function academy_private.guard_managed_child_identity() returns trigger
language plpgsql security definer set search_path='' as $$
declare address text;
begin
 select email into address from auth.users where id=new.user_id;
 if academy_private.is_managed_child_email(address) then
   if new.provider<>'email' then raise exception 'Identity unavailable'; end if;
   if tg_op='UPDATE' and (new.user_id is distinct from old.user_id or new.provider is distinct from old.provider or new.identity_data is distinct from old.identity_data) then raise exception 'Identity unavailable'; end if;
 end if;
 if tg_op='UPDATE' and new.user_id is distinct from old.user_id and exists(select 1 from auth.users where id=old.user_id and academy_private.is_managed_child_email(email)) then raise exception 'Identity unavailable'; end if;
 return new;
end; $$;
create trigger managed_child_identity_restricted before insert or update on auth.identities
 for each row execute function academy_private.guard_managed_child_identity();
revoke all on function academy_private.guard_managed_child_identity() from public,anon,authenticated,service_role;
commit;
