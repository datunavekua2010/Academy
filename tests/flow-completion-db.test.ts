import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// Loads the whole migration chain in PGlite, then checks the flow completion
// migration: optional deadline, in-class access, access state, plan/report.
describe('flow completion (database)', () => {
  let db: PGlite;
  const teacher = '00000000-0000-4000-8000-000000000001';
  const member = '00000000-0000-4000-8000-000000000002';
  const joiner = '00000000-0000-4000-8000-000000000003';
  const parent = '00000000-0000-4000-8000-000000000004';
  const otherParent = '00000000-0000-4000-8000-000000000005';

  beforeEach(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, deleted_at timestamptz, is_anonymous boolean, banned_until timestamptz, raw_app_meta_data jsonb, raw_user_meta_data jsonb, created_at timestamptz default now(), encrypted_password text, phone text, phone_change text, email_change text, role text);
      create table auth.identities (id uuid primary key default gen_random_uuid(), user_id uuid, provider text, provider_id text, identity_data jsonb);
      create table auth.sessions (id uuid primary key, user_id uuid, created_at timestamptz default now());
      create table auth.refresh_tokens (id bigserial primary key, token text, user_id text, session_id uuid);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb) $$;
      grant usage on schema auth to authenticated, anon; grant execute on function auth.uid() to authenticated, anon; grant execute on function auth.jwt() to authenticated, anon;
      create schema supabase_migrations; create table supabase_migrations.schema_migrations (version text primary key, name text);`);
    for (const f of readdirSync('supabase/migrations').filter((n) => n.endsWith('.sql')).sort()) {
      await db.exec(readFileSync('supabase/migrations/' + f, 'utf8'));
    }
    for (const id of [teacher, member, joiner, parent, otherParent]) {
      await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [id, id + '@example.test']);
      await db.query("insert into public.profiles(id, display_name, first_name) values ($1, 'User', 'User')", [id]);
    }
    await db.query("insert into public.user_roles(user_id, role) values ($1,'teacher'),($2,'student'),($3,'student'),($4,'parent'),($5,'parent')", [teacher, member, joiner, parent, otherParent]);
    await db.query('insert into public.teacher_students(teacher_id, student_id) values ($1,$2),($1,$3)', [teacher, member, joiner]);
    await db.query('insert into public.parent_students(parent_id, student_id) values ($1,$2)', [parent, member]);
    await db.exec("insert into public.curriculum_topics(grade, topic_id, title, position) values (1, 'topic-1', 'Topic', 0);");
    await db.exec("insert into public.curriculum_units(grade, topic_id, unit_id, title, position) values (1, 'topic-1', 'unit-1', 'Unit', 0);");
    await db.exec("insert into public.curriculum_subunits(grade, topic_id, unit_id, subunit_id, title, position) values (1, 'topic-1', 'unit-1', 'sub-1', 'Sub', 0);");
    await db.exec("insert into public.exercise_templates(template_id, grade, topic_id, subunit_id) values ('tpl-1', 1, 'topic-1', 'sub-1');");
    await db.exec("insert into public.curriculum_topics(grade, topic_id, title, position) values (1, 'flow-topic', 'Flow Topic', 99);");
    await db.exec("insert into public.classrooms(id, teacher_id, name, grade) values ('10000000-0000-4000-8000-000000000001', '" + teacher + "', 'Class A', 1);");
    await db.query("insert into public.classroom_students(classroom_id, student_id) values ('10000000-0000-4000-8000-000000000001', $1)", [member]);
  }, 60000);

  afterEach(async () => { await db.close(); });

  const as = async (id: string) => {
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  };
  const admin = async () => { await db.exec('reset role'); };

  it('accepts homework with no deadline and still rejects a past deadline', async () => {
    await as(teacher);
    const subtopics = JSON.stringify([{ grade: 1, topicId: 'topic-1', subtopicId: 'sub-1' }]);
    const open = await db.query<{ ids: string[] }>(
      "select public.teacher_homework_create(gen_random_uuid(), $1, 'Title', '', null, $2::jsonb) as ids", [member, subtopics]);
    expect(open.rows[0].ids).toHaveLength(1);
    const saved = await db.query<{ due_at: string | null }>('select due_at from public.homework_assignments where id = $1', [open.rows[0].ids[0]]);
    expect(saved.rows[0].due_at).toBeNull();
    await expect(db.query(
      "select public.teacher_homework_create(gen_random_uuid(), $1, 'Title', '', now() - interval '1 hour', $2::jsonb)", [member, subtopics])).rejects.toThrow('Invalid request');
  });

  it('gives in-class access only while a lesson is open', async () => {
    await as(member);
    expect((await db.query<{ n: number }>("select count(*)::int as n from public.curriculum_topics where topic_id = 'flow-topic'")).rows[0].n).toBe(0);
    expect((await db.query<{ in_lesson: boolean; paid: boolean; plan: string | null; can_free_practice: boolean }>('select * from public.student_access_state()')).rows[0])
      .toMatchObject({ in_lesson: false, paid: false, plan: null, can_free_practice: false });

    await as(teacher);
    const started = (await db.query<{ code: string }>("select code from public.teacher_lesson_start('10000000-0000-4000-8000-000000000001')")).rows[0].code;
    expect(started).toMatch(/^[A-Z2-9]{6}$/);
    expect((await db.query<{ joined: number }>("select joined from public.teacher_lesson_status('10000000-0000-4000-8000-000000000001')")).rows[0].joined).toBe(0);

    await as(joiner);
    expect((await db.query<{ ok: boolean }>('select public.student_join_lesson($1) as ok', ['ZZZZZZ'])).rows[0].ok).toBe(false);
    expect((await db.query<{ ok: boolean }>('select public.student_join_lesson($1) as ok', [started.toLowerCase().split('').join(' ')])).rows[0].ok).toBe(true);
    const state = (await db.query<{ active: boolean; classroom_name: string }>('select * from public.student_lesson_state()')).rows[0];
    expect(state).toMatchObject({ active: true, classroom_name: 'Class A' });
    expect((await db.query<{ n: number }>("select count(*)::int as n from public.curriculum_topics where topic_id = 'flow-topic'")).rows[0].n).toBe(1);
    expect((await db.query<{ ok: boolean }>("select public.student_can_access_lesson('any@lesson') as ok")).rows[0].ok).toBe(true);

    await as(member);
    expect((await db.query<{ n: number }>("select count(*)::int as n from public.curriculum_topics where topic_id = 'flow-topic'")).rows[0].n).toBe(1);
    expect((await db.query<{ in_lesson: boolean; can_free_practice: boolean }>('select * from public.student_access_state()')).rows[0])
      .toMatchObject({ in_lesson: true, can_free_practice: true });

    await as(teacher);
    expect((await db.query<{ ok: boolean }>("select public.teacher_lesson_end('10000000-0000-4000-8000-000000000001') as ok")).rows[0].ok).toBe(true);
    await as(joiner);
    expect((await db.query<{ n: number }>("select count(*)::int as n from public.curriculum_topics where topic_id = 'flow-topic'")).rows[0].n).toBe(0);
    expect((await db.query<{ ok: boolean }>("select public.student_can_access_lesson('any@lesson') as ok")).rows[0].ok).toBe(false);
  });

  it('reports paid access from an active parent grant and parent plan status', async () => {
    await admin();
    await db.query("insert into academy_private.beta_grants(request_id, parent_id, amount_tetri, period_end, reference, granted_by) values (gen_random_uuid(), $1, 2499, now() + interval '20 days', 'ref', $1)", [parent]);
    await as(member);
    expect((await db.query<{ paid: boolean; plan: string; can_free_practice: boolean }>('select * from public.student_access_state()')).rows[0])
      .toMatchObject({ in_lesson: false, paid: true, plan: 'plus', can_free_practice: true });
    await as(parent);
    expect((await db.query<{ active: boolean; plan: string; amount_tetri: number }>('select * from public.parent_plan_status()')).rows[0])
      .toMatchObject({ active: true, plan: 'plus', amount_tetri: 2499 });
    await as(otherParent);
    expect((await db.query<{ active: boolean; plan: string | null }>('select * from public.parent_plan_status()')).rows[0])
      .toMatchObject({ active: false, plan: null });
  });

  it('builds a parent weekly report for a linked child only', async () => {
    await as(member);
    await db.exec("insert into public.exercise_attempts(student_id, attempt_id, grade, topic_id, subunit_id, result) values ('" + member + "','a1',1,'topic-1','sub-1','{\"score\":80}'::jsonb),('" + member + "','a2',1,'topic-1','sub-1','{\"score\":60}'::jsonb),('" + member + "','a3',1,'topic-1','sub-1','{\"score\":90}'::jsonb)");
    await admin();
    await db.exec("update public.exercise_attempts set created_at = now() - interval '1 day' where attempt_id = 'a1'; update public.exercise_attempts set created_at = now() - interval '2 days' where attempt_id = 'a2'; update public.exercise_attempts set created_at = now() - interval '20 days' where attempt_id = 'a3';");
    await as(teacher);
    const subtopics = JSON.stringify([{ grade: 1, topicId: 'topic-1', subtopicId: 'sub-1' }]);
    const done = (await db.query<{ ids: string[] }>("select public.teacher_homework_create(gen_random_uuid(), $1, 'Done', '', null, $2::jsonb) as ids", [member, subtopics])).rows[0].ids[0];
    await db.query("select public.teacher_homework_create(gen_random_uuid(), $1, 'Open', '', null, $2::jsonb)", [member, subtopics]);
    await admin();
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [teacher]);
    await db.query("update public.homework_assignments set progress_status = 'completed', completed_at = now() - interval '1 day' where id = $1", [done]);
    await as(parent);
    const report = (await db.query<{ r: { sessions: number; active_days: number; average_score: number; homework_completed: number; topics: { topic_id: string; attempts: number }[] } }>('select public.parent_weekly_report($1) as r', [member])).rows[0].r;
    expect(report.sessions).toBe(2);
    expect(report.active_days).toBe(2);
    expect(report.average_score).toBe(70);
    expect(report.homework_completed).toBe(1);
    expect(report.topics[0]).toMatchObject({ topic_id: 'topic-1', attempts: 2 });
    await expect(db.query('select public.parent_weekly_report($1)', [joiner])).rejects.toThrow();
    await as(otherParent);
    await expect(db.query('select public.parent_weekly_report($1)', [member])).rejects.toThrow();
  });
});
