-- Fix a live authorization defect in public.child_account_delete.
--
-- The function is SECURITY DEFINER and granted to authenticated, but its body
-- never consulted auth.uid(): it checked only that p_parent and p_child were
-- linked in parent_students, then acted as p_parent. Any signed-in user could
-- therefore erase another family's child by naming that family's ids, and the
-- idempotent replay branch would even confirm another family's request id.
--
-- Its siblings already do it correctly (child_account_export, and the reset
-- release/claim pair), so this restores the same rule here: the caller must BE
-- p_parent, resolved from the verified session.
--
-- Only the caller guard and the audit column source change. Signature, security
-- definer, search_path, every branch, message and insert are kept as they were.
begin;

create or replace function public.child_account_delete(
  p_request uuid, p_parent uuid, p_child uuid, p_reason text
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare item academy_private.managed_child_accounts%rowtype;
        prior academy_private.child_deletions%rowtype;
        dead_count integer := 0;
        actor uuid := (select auth.uid());
begin
  -- The caller's identity comes from the verified session, never from the
  -- argument. This is the first statement on purpose: a forged request id must
  -- not be able to read back another family's deletion through the replay
  -- branch below.
  if actor is null or actor <> p_parent then raise exception 'Unavailable'; end if;

  if p_request is null or p_parent is null or p_child is null then raise exception 'Unavailable'; end if;

  -- Idempotent first: a retry of the same request reports success without a
  -- second write. This must precede the link check, because the successful
  -- first call removes the very link the check looks for.
  if exists (select 1 from academy_private.child_deletions d where d.request_id = p_request) then
    select * into prior from academy_private.child_deletions d where d.request_id = p_request;
    if prior.child_id <> p_child or prior.parent_id <> p_parent then raise exception 'Unavailable'; end if;
    return true;
  end if;

  -- The caller must be a live, confirmed guardian of this child.
  perform 1 from public.parent_students ps
    where ps.parent_id = p_parent and ps.student_id = p_child;
  if not found then raise exception 'Unavailable'; end if;

  perform 1 from auth.users u
    where u.id = p_parent and u.email_confirmed_at is not null
      and u.deleted_at is null and not coalesce(u.is_anonymous, false)
      and (u.banned_until is null or u.banned_until <= statement_timestamp());
  if not found then raise exception 'Unavailable'; end if;

  -- Learning data belongs to the child and is removed, not anonymised. Ordered
  -- so that dependent rows go before the rows they point at.
  delete from public.exercise_attempts where student_id = p_child;
  delete from public.earned_rewards where student_id = p_child;
  delete from public.student_progress where student_id = p_child;
  delete from public.homework_assignments where student_id = p_child;
  delete from public.parent_students where student_id = p_child;

  select * into item from academy_private.managed_child_accounts m
    where m.child_id = p_child limit 1;

  if found then
    delete from academy_private.child_account_consent_events where child_id = p_child;
    delete from academy_private.child_account_consents where child_id = p_child;
    delete from academy_private.child_account_password_requests where child_id = p_child;
    delete from academy_private.managed_child_accounts where child_id = p_child;
  end if;

  -- Anonymise the profile in place. The uuid survives; the person does not.
  update public.profiles p
    set display_name = 'Deleted account', first_name = 'Deleted'
    where p.id = p_child;
  get diagnostics dead_count = row_count;

  if dead_count = 0 then
    -- The child never had a profile row; nothing further to anonymise.
    dead_count := 0;
  end if;

  -- Remove the child's Academy roles, which are not part of the audit surface.
  delete from public.user_roles where user_id = p_child;

  -- Make the Auth row unusable without claiming it was deleted: Supabase owns
  -- that table, so ban and scramble rather than delete, and mark the timestamp.
  update auth.users u
    set email = 'deleted+' || u.id::text || '@invalid.local',
        banned_until = 'infinity'::timestamptz
    where u.id = p_child;

  -- parent_id and requested_by are equal to p_parent by the guard above; they
  -- name the verified session rather than the argument it supplied.
  insert into academy_private.child_deletions(request_id, parent_id, child_id, reason, requested_by)
    values (p_request, actor, p_child, coalesce(p_reason, ''), actor);

  return true;
end $$;

revoke all on function public.child_account_delete(uuid,uuid,uuid,text) from public, anon;
grant execute on function public.child_account_delete(uuid,uuid,uuid,text) to authenticated;

commit;
