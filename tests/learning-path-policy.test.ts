import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';

describe('provisional path database boundary', () => {
  it('creates one server-ordered snapshot per student and denies client writes and other users', async () => {
    const db = new PGlite();
    try {
      await db.exec(`create role anon; create role authenticated; create role service_role;
        create schema auth; create table auth.users (id uuid primary key);
        create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
        grant usage on schema auth to authenticated, anon; grant execute on function auth.uid() to authenticated, anon;`);
      await db.exec(readFileSync('supabase/migrations/20261120154717_initial_academy.sql', 'utf8'));
      // The production role-lifecycle lock is created by an earlier migration.
      await db.exec(`create function academy_private.lock_role_lifecycle(p_id uuid,p_role text) returns void language plpgsql as $$ begin perform pg_advisory_xact_lock(hashtextextended(p_id::text || p_role,0)); end $$;`);
      await db.exec(readFileSync('supabase/migrations/202612120001_learning_path_provisional.sql', 'utf8'));
      const a = '00000000-0000-4000-8000-000000000001';
      const b = '00000000-0000-4000-8000-000000000002';
      for (const id of [a, b]) {
        await db.query('insert into auth.users values ($1)', [id]);
        await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Student','Student')", [id]);
        await db.query("insert into public.user_roles values($1,'student')", [id]);
        await db.query('insert into public.student_grades(student_id,grade) values($1,1)', [id]);
      }
      await db.exec("insert into public.curriculum_topics values (1,'second','Second',1),(1,'first','First',0);");
      const as = async (id: string) => { await db.exec('reset role; set role authenticated'); await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]); };
      await as(a);
      const read = async (create: boolean) => (await db.query<{ path: any }>('select public.student_learning_path($1) path', [create])).rows[0].path;
      expect(await read(false)).toBeNull();
      const first = await read(true);
      expect(first.topics.map((x: { id: string }) => x.id)).toEqual(['first', 'second']);
      expect(first.baseline).toEqual({ status: 'incomplete', reason: 'trusted diagnostic unavailable', scores: {} });
      await expect(db.query('select * from academy_private.learning_path_cycles')).rejects.toThrow();
      await expect(db.query("update academy_private.learning_path_cycles set ordered_topics='[]'::jsonb")).rejects.toThrow();
      await db.exec('reset role');
      await db.exec("update public.curriculum_topics set position=4 where topic_id='first'");
      await as(a);
      expect(await read(true)).toEqual(first);
      await as(b);
      expect(await read(false)).toBeNull();
      const other = await read(true);
      expect(other.id).not.toBe(first.id);
      expect(other.topics.map((x: { id: string }) => x.id)).toEqual(['second', 'first']);
      await db.exec('reset role');
      await db.query("delete from public.user_roles where user_id=$1 and role='student'", [a]);
      await as(a);
      await expect(read(false)).rejects.toThrow();
      await db.exec('reset role; set role anon');
      await expect(db.query('select public.student_learning_path(false)')).rejects.toThrow();
    } finally { await db.close(); }
  }, 30000);
});
