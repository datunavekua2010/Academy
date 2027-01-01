import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// Loads the full migration chain in PGlite and checks learning_events schema,
// constraints, RLS and browser-role permissions.
describe('learning_events (database)', () => {
  let db: PGlite;
  const teacher = '00000000-0000-4000-8000-000000000001';
  const student = '00000000-0000-4000-8000-000000000002';
  const other = '00000000-0000-4000-8000-000000000003';
  const parent = '00000000-0000-4000-8000-000000000004';
  const eventId = '11111111-1111-4111-8111-111111111111';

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
    for (const id of [teacher, student, other, parent]) {
      await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [id, id + '@example.test']);
      await db.query("insert into public.profiles(id, display_name, first_name) values ($1, 'User', 'User')", [id]);
    }
    await db.query("insert into public.user_roles(user_id, role) values ($1,'teacher'),($2,'student'),($3,'student'),($4,'parent')", [teacher, student, other, parent]);
    await db.query('insert into public.teacher_students(teacher_id, student_id) values ($1,$2)', [teacher, student]);
    await db.query('insert into public.parent_students(parent_id, student_id) values ($1,$2)', [parent, student]);
    await db.exec("insert into public.curriculum_topics(grade, topic_id, title, position) values (1, 'topic-1', 'Topic', 0);");
    await db.exec("insert into public.curriculum_units(grade, topic_id, unit_id, title, position) values (1, 'topic-1', 'unit-1', 'Unit', 0);");
    await db.exec("insert into public.curriculum_subunits(grade, topic_id, unit_id, subunit_id, title, position) values (1, 'topic-1', 'unit-1', 'sub-1', 'Sub', 0);");
    await db.exec("insert into public.exercise_templates(template_id, grade, topic_id, subunit_id) values ('tpl-1', 1, 'topic-1', 'sub-1');");
  }, 60000);

  afterEach(async () => { await db.close(); });

  const as = async (id: string) => {
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  };
  const admin = async () => { await db.exec('reset role'); };
  const insertEvent = (id: string, type: string, extra: Record<string, unknown> = {}) => {
    const row: Record<string, unknown> = {
      student_id: student, event_id: id, session_id: 'session-1', event_type: type,
      occurred_at: '2027-01-01T10:00:00Z', grade: 1, topic_id: 'topic-1', subunit_id: 'sub-1',
      template_id: 'tpl-1', question_id: 'tpl-1~7',
      payload: { answer: '5', correct: true, attempt: 1, hintUsed: false, generationSeed: '7' },
      ...extra,
    };
    const keys = Object.keys(row).filter((key) => row[key] !== undefined);
    return db.query(
      `insert into public.learning_events (${keys.join(',')}) values (${keys.map((_, i) => `$${i + 1}`).join(',')})`,
      keys.map((key) => row[key]),
    );
  };

  it('accepts own events, enforces idempotency and rejects malformed rows', async () => {
    await as(student);
    await insertEvent(eventId, 'answer_submitted');
    const saved = await db.query<{ occurred_at: string; created_at: string; event_type: string }>('select occurred_at, created_at, event_type from public.learning_events');
    expect(saved.rows).toHaveLength(1);
    expect(saved.rows[0].event_type).toBe('answer_submitted');
    await expect(insertEvent(eventId, 'answer_submitted')).rejects.toThrow();
    await expect(insertEvent('22222222-2222-4222-8222-222222222222', 'mastery_claimed')).rejects.toThrow();
    await expect(insertEvent('33333333-3333-4333-8333-333333333333', 'answer_submitted', { payload: { answer: '5', attempt: 1, hintUsed: false } })).rejects.toThrow();
    await expect(insertEvent('44444444-4444-4444-8444-444444444444', 'answer_submitted', { session_id: null })).rejects.toThrow();
    await expect(insertEvent('55555555-5555-4555-8555-555555555555', 'session_ended', { payload: { completed: false, reason: 'closed' } })).rejects.toThrow();
    await expect(insertEvent('66666666-6666-4666-8666-666666666666', 'answer_submitted', { occurred_at: '1999-01-01T00:00:00Z' })).rejects.toThrow();
    // Lesson events have no subtopic context and are allowed.
    await insertEvent('77777777-7777-4777-8777-777777777777', 'lesson_completed', {
      session_id: null, topic_id: null, subunit_id: null, template_id: null, question_id: null,
      payload: { lessonId: 'g1-u01-l1', status: 'completed' },
    });
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.learning_events')).rows[0].n).toBe(2);
  });

  it('enforces ownership on insert and scopes reads to the student and linked teacher', async () => {
    await as(other);
    await expect(insertEvent(eventId, 'answer_submitted', { student_id: student })).rejects.toThrow();
    await as(student);
    await insertEvent(eventId, 'answer_submitted');
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.learning_events')).rows[0].n).toBe(1);
    await as(other);
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.learning_events')).rows[0].n).toBe(0);
    await as(parent);
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.learning_events')).rows[0].n).toBe(0);
    await as(teacher);
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.learning_events')).rows[0].n).toBe(1);
    await as('00000000-0000-4000-8000-000000000009');
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.learning_events')).rows[0].n).toBe(0);
  });

  it('denies update and delete to browser roles', async () => {
    await as(student);
    await insertEvent(eventId, 'answer_submitted');
    await expect(db.query("update public.learning_events set payload = '{}'::jsonb where event_id = $1", [eventId])).rejects.toThrow();
    await expect(db.query('delete from public.learning_events where event_id = $1', [eventId])).rejects.toThrow();
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.learning_events')).rows[0].n).toBe(1);
    await admin();
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.learning_events')).rows[0].n).toBe(1);
  });
});
