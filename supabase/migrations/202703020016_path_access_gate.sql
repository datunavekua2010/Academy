create or replace function public.student_path_access()
returns jsonb
language plpgsql stable security definer set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
  v_cycle boolean;
  v_diag  boolean;
  v_grade smallint;
begin
  if actor is null then raise exception 'Not authorized'; end if;
  if not academy_private.child_actor_permitted() then
    raise exception 'Not authorized';
  end if;

  select grade into v_grade from public.student_grades where student_id = actor;
  select exists(select 1 from academy_private.learning_path_cycles
                where student_id = actor and status = 'active') into v_cycle;
  -- Diagnostic completion is persisted in academy_private.diagnostic_runs
  -- (status='finished'); public.student_diagnostic_results does not exist.
  select exists(select 1 from academy_private.diagnostic_runs
                where student_id = actor and status = 'finished') into v_diag;

  return jsonb_build_object(
    'hasGrade', v_grade is not null,
    'hasPath',  v_cycle,
    'hasTest',  v_diag,
    'allowed',  v_grade is not null and v_cycle and v_diag
  );
end;
$function$;

revoke all on function public.student_path_access() from public;
revoke execute on function public.student_path_access() from anon;
grant execute on function public.student_path_access() to authenticated;
