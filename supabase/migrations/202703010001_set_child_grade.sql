-- A managed child is created without a grade row, so student_learning_path
-- cannot start a path: the grade is what selects the curriculum. The parent is
-- the only actor allowed to state it, and only for a child currently linked and
-- authorized by academy_private.child_account_authorized.
create or replace function public.set_child_grade(p_child uuid, p_grade smallint)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare actor uuid := auth.uid();
begin
  if p_grade is null or p_grade < 1 or p_grade > 8 then
    raise exception 'Invalid grade';
  end if;
  -- The parent's own session is the normal caller and is fully checked. The
  -- server's service-role create path has no end-user JWT; it has already
  -- verified the same parent through child_account_reset_check before calling.
  if actor is null then
    if coalesce(current_setting('role', true), '') <> 'service_role' then
      raise exception 'Not authorized';
    end if;
  else
    if not academy_private.has_role('parent') then
      raise exception 'Not authorized';
    end if;
    if not academy_private.child_account_authorized(actor, p_child) then
      raise exception 'Not authorized';
    end if;
  end if;
  insert into public.student_grades (student_id, grade, assigned_at)
  values (p_child, p_grade, now())
  on conflict (student_id) do update
    set grade = excluded.grade, assigned_at = now();
  return true;
end;
$function$;

revoke all on function public.set_child_grade(uuid, smallint) from public;
grant execute on function public.set_child_grade(uuid, smallint) to authenticated;
-- The Worker's service-role client sets the grade as part of create().
grant execute on function public.set_child_grade(uuid, smallint) to service_role;
