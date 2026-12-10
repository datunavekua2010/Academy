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
  if actor is null then
    if coalesce(current_setting('role', true), '') <> 'service_role' then
      raise exception 'Not authorized';
    end if;
    -- service role must still prove the child is a managed account
    if not exists (
      select 1 from academy_private.managed_child_accounts c
      where c.child_id = p_child
    ) then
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
revoke execute on function public.set_child_grade(uuid, smallint) from anon;
grant execute on function public.set_child_grade(uuid, smallint) to authenticated;
