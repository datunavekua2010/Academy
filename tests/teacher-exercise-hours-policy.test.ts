import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('teacher exercise server gate (database)', () => {
  let db: PGlite;
  const teacher = '00000000-0000-4000-8000-000000000001';
  const student = '00000000-0000-4000-8000-000000000002';
  const parent = '00000000-0000-4000-8000-000000000003';
  const admin = '00000000-0000-4000-8000-000000000004';

  beforeEach(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to authenticated, anon; grant execute on function auth.uid() to authenticated, anon;
      create schema supabase_migrations; create table supabase_migrations.schema_migrations (version text primary key, name text);`);
    await db.exec(readFileSync('supabase/migrations/20261120154717_initial_academy.sql', 'utf8'));
    // The production role-lifecycle lock is created by an earlier migration.
    await db.exec(`create function academy_private.lock_role_lifecycle(p_id uuid,p_role text) returns void language plpgsql as $$ begin perform pg_advisory_xact_lock(hashtextextended(p_id::text || p_role,0)); end $$;`);
    await db.exec(readFileSync('supabase/migrations/202612120001_learning_path_provisional.sql', 'utf8'));
    await db.exec(readFileSync('supabase/migrations/202703070001_teacher_exercise_hours.sql', 'utf8'));
    for (const id of [teacher, student, parent, admin]) {
      await db.query('insert into auth.users values ($1)', [id]);
      await db.query("insert into public.profiles(id,display_name,first_name) values($1,'User','User')", [id]);
    }
    await db.query("insert into public.user_roles(user_id,role) values($1,'teacher'),($2,'student'),($3,'parent'),($4,'admin')", [teacher, student, parent, admin]);
    await db.exec("insert into public.curriculum_topics(grade, topic_id, title, position) values (1, 'topic-1', 'Topic', 0);");
    await db.exec("insert into public.curriculum_units(grade, topic_id, unit_id, title, position) values (1, 'topic-1', 'unit-1', 'Unit', 0);");
    await db.exec("insert into public.curriculum_subunits(grade, topic_id, unit_id, subunit_id, title, position) values (1, 'topic-1', 'unit-1', 'sub-1', 'Sub', 0);");
    await db.exec("insert into public.exercise_templates(template_id, grade, topic_id, subunit_id) values ('tpl-1', 1, 'topic-1', 'sub-1');");
  }, 30000);

  afterEach(async () => { await db.close(); });

  const as = async (id: string) => {
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  };
  const rows = async () => (await db.query<{ n: number }>('select count(*)::int as n from public.curriculum_topics')).rows[0].n;
  const templates = async () => (await db.query<{ n: number }>('select count(*)::int as n from public.exercise_templates')).rows[0].n;
  const forceHours = async (open: boolean) => {
    await db.exec('reset role');
    await db.exec(`create or replace function academy_private.teacher_exercise_hours_open(p_at timestamptz default now())
      returns boolean language sql stable set search_path = '' as $$ select ${open ? 'true' : 'false'} $$;`);
  };

  it('treats 09:00 to 14:30 Tbilisi time as the open window', async () => {
    const at = async (iso: string) => (await db.query<{ open: boolean }>(
      "select academy_private.teacher_exercise_hours_open($1::timestamptz) as open", [iso],
    )).rows[0].open;
    expect(await at('2026-03-10T04:59:59Z')).toBe(false); // 08:59:59 Tbilisi
    expect(await at('2026-03-10T05:00:00Z')).toBe(true);  // 09:00:00 Tbilisi
    expect(await at('2026-03-10T10:29:59Z')).toBe(true);  // 14:29:59 Tbilisi
    expect(await at('2026-03-10T10:30:00Z')).toBe(false); // 14:30:00 Tbilisi
  });

  it('blocks teacher curriculum reads and the RPC outside the window', async () => {
    await forceHours(false);
    await as(teacher);
    expect(await rows()).toBe(0);
    expect((await db.query<{ open: boolean }>('select public.teacher_exercises_open() as open')).rows[0].open).toBe(false);
    expect((await db.query<{ ok: boolean }>("select public.student_can_access_lesson('lesson') as ok")).rows[0].ok).toBe(false);
    expect(await templates()).toBe(0);
  });

  it('opens teacher curriculum reads and the RPC inside the window', async () => {
    await forceHours(true);
    await as(teacher);
    expect(await rows()).toBe(1);
    expect((await db.query<{ open: boolean }>('select public.teacher_exercises_open() as open')).rows[0].open).toBe(true);
    expect((await db.query<{ ok: boolean }>("select public.student_can_access_lesson('lesson') as ok")).rows[0].ok).toBe(true);
    expect(await templates()).toBe(1);
  });

  it('keeps parents and admins open and refuses the RPC to students', async () => {
    await forceHours(false);
    await as(parent);
    expect(await rows()).toBe(1);
    await as(admin);
    expect(await rows()).toBe(1);
    await as(student);
    expect(await rows()).toBe(0); // no active path yet
    expect(await templates()).toBe(1);
    await expect(db.query('select public.teacher_exercises_open()')).rejects.toThrow();
    await db.exec('reset role; set role anon');
    await expect(db.query('select public.teacher_exercises_open()')).rejects.toThrow();
  });
});
