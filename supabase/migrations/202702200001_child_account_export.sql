-- Subject access: a guardian can retrieve what the platform holds about their
-- own child, without an operator exporting it by hand.
--
-- Georgian data-protection law gives a person (and a representative acting for a
-- child) the right to a copy of their data. Until now the only answer to that
-- request was an operator running SQL, which is neither documented nor
-- repeatable, and the privacy policy admitted as much.
--
-- The export is deliberately narrow. It returns the data a guardian already has
-- a right to see through the parent area: profile, progress, attempts and
-- consent history. It never returns passwords, tokens, session ids, other
-- children, other families, or the child's internal login address.
begin;

create function public.child_account_export(p_child uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  result jsonb;
  child_profile jsonb;
  progress jsonb;
  attempts jsonb;
  consents jsonb;
  deletions jsonb;
begin
  if actor is null or p_child is null then raise exception 'Unavailable'; end if;

  -- Only a guardian actually linked to this child may export it.
  perform 1 from public.parent_students ps
    where ps.parent_id = actor and ps.student_id = p_child;
  if not found then raise exception 'Unavailable'; end if;

  perform 1 from auth.users u
    where u.id = actor and u.email_confirmed_at is not null
      and u.deleted_at is null and not coalesce(u.is_anonymous, false)
      and (u.banned_until is null or u.banned_until <= statement_timestamp());
  if not found then raise exception 'Unavailable'; end if;

  select jsonb_build_object(
    'id', p.id,
    'displayName', p.display_name,
    'firstName', p.first_name,
    'createdAt', p.created_at
  ) into child_profile
  from public.profiles p where p.id = p_child;

  -- Bounded to keep a single response small enough to hand over by email.
  select coalesce(jsonb_agg(to_jsonb(t) order by t.updated_at desc), '[]'::jsonb) into progress
  from (
    select sp.grade, sp.topic_id, sp.subunit_id, sp.summary, sp.updated_at
    from public.student_progress sp
    where sp.student_id = p_child
    order by sp.updated_at desc
    limit 2000
  ) t;

  select coalesce(jsonb_agg(to_jsonb(a) order by a.created_at desc), '[]'::jsonb) into attempts
  from (
    select ea.attempt_id, ea.grade, ea.topic_id, ea.subunit_id, ea.result, ea.created_at
    from public.exercise_attempts ea
    where ea.student_id = p_child
    order by ea.created_at desc
    limit 2000
  ) a;

  select coalesce(jsonb_agg(to_jsonb(c) order by c.changed_at desc), '[]'::jsonb) into consents
  from (
    select cc.notice_version, cc.relationship, cc.state, cc.revision, cc.changed_at
    from academy_private.child_account_consents cc
    where cc.child_id = p_child
    order by cc.changed_at desc
    limit 200
  ) c;

  select coalesce(jsonb_agg(to_jsonb(d) order by d.deleted_at desc), '[]'::jsonb) into deletions
  from (
    select d.child_id, d.deleted_at
    from academy_private.child_deletions d
    where d.child_id = p_child and d.parent_id = actor
    order by d.deleted_at desc
    limit 50
  ) d;

  result := jsonb_build_object(
    'exportVersion', 1,
    'generatedAt', statement_timestamp(),
    'child', coalesce(child_profile, 'null'::jsonb),
    'progress', progress,
    'attempts', attempts,
    'consents', consents,
    'deletions', deletions,
    'notes', jsonb_build_array(
      'This export contains the data recorded about this child in the Academy database.',
      'It does not include the child login address, authentication secrets, or data held by third-party providers.',
      'Attempt and progress rows are capped at 2000 each, most recent first.'
    )
  );
  return result;
end $$;

revoke all on function public.child_account_export(uuid) from public, anon;
grant execute on function public.child_account_export(uuid) to authenticated;

commit;
