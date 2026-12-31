-- Adds a student-initiated join request flow for active classroom codes.
-- A new student account can send a request without an existing teacher link.
-- Only the classroom teacher can approve or reject it. Approval creates the
-- teacher link and classroom membership in one transaction.
begin;

create table academy_private.classroom_join_requests (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  requested_at timestamptz not null default clock_timestamp(),
  decided_at timestamptz,
  decided_by uuid references public.profiles(id) on delete restrict,
  unique (classroom_id, student_id),
  check ((status = 'pending' and decided_at is null and decided_by is null)
      or (status <> 'pending' and decided_at is not null and decided_by is not null))
);
create index classroom_join_requests_pending
  on academy_private.classroom_join_requests(classroom_id, requested_at, id)
  where status = 'pending';
alter table academy_private.classroom_join_requests enable row level security;
revoke all on academy_private.classroom_join_requests from public, anon, authenticated, service_role;

create table academy_private.classroom_join_request_rate_buckets (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  window_start timestamptz not null,
  attempts integer not null check (attempts > 0)
);
alter table academy_private.classroom_join_request_rate_buckets enable row level security;
revoke all on academy_private.classroom_join_request_rate_buckets from public, anon, authenticated, service_role;

-- Same fixed-window limit as the service-role classroom code gateway: 10 attempts per 10 minutes.
create function academy_private.consume_classroom_join_rate(p_student uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  now_at timestamptz := clock_timestamp();
  current_attempts integer;
begin
  if p_student is null then return false; end if;
  insert into academy_private.classroom_join_request_rate_buckets(student_id, window_start, attempts)
    values (p_student, now_at, 1)
    on conflict (student_id) do update set
      window_start = case
        when academy_private.classroom_join_request_rate_buckets.window_start <= now_at - interval '10 minutes'
          then now_at
        else academy_private.classroom_join_request_rate_buckets.window_start
      end,
      attempts = case
        when academy_private.classroom_join_request_rate_buckets.window_start <= now_at - interval '10 minutes'
          then 1
        else least(academy_private.classroom_join_request_rate_buckets.attempts + 1, 1000000000)
      end
    returning attempts into current_attempts;
  return current_attempts <= 10;
end; $$;
revoke all on function academy_private.consume_classroom_join_rate(uuid) from public, anon, authenticated, service_role;

-- Teacher code creation and revocation for signed-in teachers. The service-role
-- functions remain the only callers allowed to supply an actor ID directly.
create function public.teacher_classroom_code_create(
  p_classroom uuid, p_revision bigint, p_expiry_date date, p_capacity integer, p_code_digest text
)
returns boolean language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null then raise exception 'Not authorized or unavailable'; end if;
  return public.classroom_code_issue(actor, p_classroom, p_revision, p_expiry_date, p_capacity, p_code_digest);
end; $$;
revoke all on function public.teacher_classroom_code_create(uuid,bigint,date,integer,text) from public, anon, authenticated, service_role;
grant execute on function public.teacher_classroom_code_create(uuid,bigint,date,integer,text) to authenticated;

create function public.teacher_classroom_code_revoke(p_classroom uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null then raise exception 'Not authorized or unavailable'; end if;
  return public.classroom_code_revoke(actor, p_classroom);
end; $$;
revoke all on function public.teacher_classroom_code_revoke(uuid) from public, anon, authenticated, service_role;
grant execute on function public.teacher_classroom_code_revoke(uuid) to authenticated;

-- A student with an active account can submit a classroom code. This records a
-- pending request and never creates a link or membership.
create function public.student_classroom_join_request(p_code_digest text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  c public.classrooms%rowtype;
  i academy_private.classroom_invites%rowtype;
  target uuid;
  existing_status text;
begin
  if actor is null or p_code_digest is null or p_code_digest !~ '^[a-f0-9]{64}$' then
    raise exception 'Invalid code';
  end if;
  if not academy_private.has_role('student') then raise exception 'Not authorized'; end if;
  perform 1 from public.user_roles where user_id = actor and role = 'student' for key share;
  if not found then raise exception 'Not authorized'; end if;
  -- Return normally after consuming an attempt. Raising would roll back the rate write.
  if not academy_private.consume_classroom_join_rate(actor) then return 'limited'; end if;

  select ci.classroom_id into target
    from academy_private.classroom_invites ci
    join public.classrooms c0 on c0.id = ci.classroom_id
    where ci.code_digest = p_code_digest
      and ci.revoked_at is null
      and ci.expires_at > clock_timestamp()
      and c0.archived_at is null;
  if not found then return 'invalid'; end if;

  select * into c from public.classrooms
    where id = target and archived_at is null for key share;
  if not found then return 'invalid'; end if;
  select * into i from academy_private.classroom_invites
    where code_digest = p_code_digest and classroom_id = c.id
      and revoked_at is null and expires_at > clock_timestamp() for key share;
  if not found then return 'invalid'; end if;
  perform 1 from public.user_roles where user_id = c.teacher_id and role = 'teacher' for key share;
  if not found then return 'invalid'; end if;
  if academy_private.classroom_has_inactive_members(c.id, c.teacher_id) then return 'invalid'; end if;
  if exists (
    select 1 from public.classroom_students cs
    join public.teacher_students ts on ts.teacher_id = c.teacher_id and ts.student_id = cs.student_id
    where cs.classroom_id = c.id and cs.student_id = actor
  ) then
    return 'member';
  end if;

  insert into academy_private.classroom_join_requests(classroom_id, student_id)
    values (c.id, actor)
    on conflict (classroom_id, student_id) do update set
      status = 'pending', requested_at = clock_timestamp(), decided_at = null, decided_by = null
    where academy_private.classroom_join_requests.status <> 'pending'
    returning status into existing_status;
  if found then return 'requested'; end if;

  select status into existing_status from academy_private.classroom_join_requests
    where classroom_id = c.id and student_id = actor;
  if existing_status = 'pending' then return 'pending'; end if;
  raise exception 'Request unavailable';
end; $$;
revoke all on function public.student_classroom_join_request(text) from public, anon, authenticated, service_role;
grant execute on function public.student_classroom_join_request(text) to authenticated;

-- The owning teacher sees only pending requests for their own classroom.
create function public.teacher_classroom_join_requests(p_classroom uuid)
returns table(request_id uuid, student_id uuid, display_name text, requested_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not academy_private.has_role('teacher')
     or not exists (select 1 from public.classrooms c where c.id = p_classroom and c.teacher_id = (select auth.uid())) then
    raise exception 'Not authorized or unavailable';
  end if;
  return query
    select r.id, r.student_id, p.display_name, r.requested_at
    from academy_private.classroom_join_requests r
    join public.profiles p on p.id = r.student_id
    join public.user_roles ur on ur.user_id = r.student_id and ur.role = 'student'
    where r.classroom_id = p_classroom and r.status = 'pending'
    order by r.requested_at, r.id;
end; $$;
revoke all on function public.teacher_classroom_join_requests(uuid) from public, anon, authenticated, service_role;
grant execute on function public.teacher_classroom_join_requests(uuid) to authenticated;

-- Approval is atomic: it checks ownership, roles, capacity and classroom health,
-- advances the pair epoch, creates the teacher link if needed, and adds membership.
create function public.teacher_classroom_join_request_decide(p_request uuid, p_approve boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  r academy_private.classroom_join_requests%rowtype;
  c public.classrooms%rowtype;
  occupied bigint;
begin
  if actor is null or p_request is null or p_approve is null then raise exception 'Invalid request'; end if;
  if not academy_private.has_role('teacher') then raise exception 'Not authorized or unavailable'; end if;
  select * into r from academy_private.classroom_join_requests where id = p_request;
  if not found then raise exception 'Request unavailable'; end if;
  select * into c from public.classrooms
    where id = r.classroom_id and teacher_id = actor and archived_at is null;
  if not found then raise exception 'Not authorized or unavailable'; end if;

  if not p_approve then
    update academy_private.classroom_join_requests
      set status = 'rejected', decided_at = clock_timestamp(), decided_by = actor
      where id = p_request and classroom_id = c.id and status = 'pending';
    if not found then raise exception 'Request unavailable'; end if;
    return true;
  end if;

  perform academy_private.lock_teacher_student_pair(actor, r.student_id);
  select * into c from public.classrooms
    where id = r.classroom_id and teacher_id = actor and archived_at is null for update;
  if not found then raise exception 'Not authorized or unavailable'; end if;
  select * into r from academy_private.classroom_join_requests
    where id = p_request and classroom_id = c.id for update;
  if not found or r.status <> 'pending' then raise exception 'Request unavailable'; end if;

  perform 1 from public.user_roles where user_id = actor and role = 'teacher' for key share;
  if not found then raise exception 'Not authorized or unavailable'; end if;
  perform 1 from public.user_roles where user_id = r.student_id and role = 'student' for key share;
  if not found then raise exception 'Not authorized or unavailable'; end if;
  if academy_private.classroom_has_inactive_members(c.id, c.teacher_id) then raise exception 'Membership review required'; end if;

  if not exists (select 1 from public.classroom_students where classroom_id = c.id and student_id = r.student_id) then
    select count(*) into occupied from public.classroom_students where classroom_id = c.id;
    if c.capacity is not null and occupied >= c.capacity then raise exception 'Classroom full'; end if;
  end if;

  perform academy_private.advance_teacher_link_epoch(actor, r.student_id);
  insert into public.teacher_students(teacher_id, student_id) values (actor, r.student_id) on conflict do nothing;
  insert into public.classroom_students(classroom_id, student_id) values (c.id, r.student_id) on conflict do nothing;
  update academy_private.classroom_join_requests
    set status = 'approved', decided_at = clock_timestamp(), decided_by = actor
    where id = r.id;
  return true;
end; $$;
revoke all on function public.teacher_classroom_join_request_decide(uuid,boolean) from public, anon, authenticated, service_role;
grant execute on function public.teacher_classroom_join_request_decide(uuid,boolean) to authenticated;

commit;
