alter table public.homework_assignments
  add column if not exists lesson_id text,
  add column if not exists score_correct smallint,
  add column if not exists score_total smallint,
  add column if not exists completed_at timestamptz;

create or replace function public.assign_lesson_homework(
    p_child uuid, p_lesson_id text, p_grade smallint, p_topic_id text,
    p_title text, p_instructions text, p_due_at timestamptz)
  returns uuid language plpgsql security definer set search_path = '' as $$
declare
  new_id uuid;
  caller uuid := (select auth.uid());
begin
  if p_child is null or p_lesson_id is null or p_grade is null or p_topic_id is null
     or p_title is null or p_instructions is null or p_due_at is null then
    raise exception 'Invalid lesson homework request';
  end if;
  if caller is null then
    raise exception 'Not authorized';
  end if;
  insert into public.homework_assignments (
    student_id, assigned_by, grade, topic_id, subunit_id, due_at, title, instructions, lesson_id
  ) values (
    p_child, caller, p_grade, p_topic_id, p_topic_id, p_due_at, p_title, p_instructions, p_lesson_id
  ) returning id into new_id;
  return new_id;
end;
$$;

create or replace function public.complete_lesson_homework(
    p_assignment uuid, p_correct smallint, p_total smallint)
  returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.homework_assignments
     set score_correct = p_correct,
         score_total = p_total,
         completed_at = clock_timestamp()
   where id = p_assignment;
end;
$$;