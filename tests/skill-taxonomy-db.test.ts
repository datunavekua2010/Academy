import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// Loads the full migration chain in PGlite and checks the Prompt 3 skill
// taxonomy: seed data, coverage, mapping rules, edge direction, cycle
// prevention, validation, bounded traversal, and read-only permissions.
describe('skill taxonomy and prerequisite graph (database)', () => {
  let db: PGlite;
  const student = '00000000-0000-4000-8000-000000000002';
  const teacher = '00000000-0000-4000-8000-000000000001';
  const V = '2027-01-v1';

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
    for (const id of [teacher, student]) {
      await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [id, id + '@example.test']);
      await db.query("insert into public.profiles(id, display_name, first_name) values ($1, 'User', 'User')", [id]);
    }
    await db.query("insert into public.user_roles(user_id, role) values ($1,'teacher'),($2,'student')", [teacher, student]);
    await db.query('insert into public.teacher_students(teacher_id, student_id) values ($1,$2)', [teacher, student]);
  }, 120000);

  afterEach(async () => { await db.close(); });

  const as = async (id: string) => {
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  };
  const admin = async () => { await db.exec('reset role'); };
  const coverage = async () => (await db.query<{ c: Record<string, unknown> }>('select public.skill_taxonomy_coverage() as c')).rows[0].c;
  const edge = (src: string, dst: string, status = 'proposed') =>
    db.query(
      "insert into public.skill_prerequisites(taxonomy_version, prerequisite_skill_id, dependent_skill_id, status, evidence) values ($1,$2,$3,$4,'test evidence')",
      [V, src, dst, status],
    );

  it('seeds stable provisional skills and reports real coverage from live rows', async () => {
    await as(student);
    const c = await coverage();
    expect(c).toMatchObject({
      taxonomy_version: V,
      total_subunits: 1341,
      reviewed_subunits: 0,
      provisional_subunits: 1296,
      unmapped_subunits: 45,
      ambiguous_subunits: 47,
      skills: 1298,
      prerequisite_edges: 23,
      missing_grades: [],
    });
    const byGrade = c.by_grade as Array<Record<string, unknown>>;
    expect(byGrade.map((row) => row.grade)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(byGrade.find((row) => row.grade === 8)).toEqual({
      grade: 8, total_subunits: 160, reviewed_subunits: 0, provisional_subunits: 146, unmapped_subunits: 14, ambiguous_subunits: 16,
    });
    // Counts are derived from rows, not constants. Use the owner role because
    // curriculum_subunits has student path RLS and this student has no path.
    await admin();
    const unmapped = (await db.query<{ n: number }>(`select count(*)::int as n from public.curriculum_subunits s
      where not exists (select 1 from public.subunit_skill_map m where m.taxonomy_version=$1 and m.grade=s.grade and m.topic_id=s.topic_id and m.subunit_id=s.subunit_id)`, [V])).rows[0].n;
    expect(unmapped).toBe(45);
    const ambiguous = (await db.query<{ n: number }>("select count(*)::int as n from public.skill_mapping_review where taxonomy_version=$1 and reason='ambiguous'", [V])).rows[0].n;
    expect(ambiguous).toBe(47);

    const ids = (await db.query<{ skill_id: string }>('select skill_id from public.skills order by skill_id')).rows.map((r) => r.skill_id);
    expect(ids).toHaveLength(1298);
    expect(ids.every((id) => /^skill:[1-9]\/[A-Za-z0-9-]+\/[A-Za-z0-9-]+(?:\/[a-z]+)?$/.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('skill:8/g8-inequalities/u07-02/add');
    expect(ids).toContain('skill:8/g8-angles-lines-polygons/u12-02/supplementary');
    expect(ids).toContain('skill:1/mdebareoba/grZeli-mokle');
    expect(ids).toContain('skill:1/mdebareoba/mZime-msubuqi');
    expect(ids).toContain('skill:9/g9-real-numbers-and-number-systems/u01-01');
    const versions = (await db.query<{ status: string }>('select status from public.skill_taxonomy_versions')).rows;
    expect(versions).toEqual([{ status: 'active' }]);
    // Every skill references a real curriculum subunit.
    const broken = (await db.query<{ n: number }>(`select count(*)::int as n from public.skills s
      where s.topic_id is not null and not exists (select 1 from public.curriculum_subunits c where c.grade=s.grade and c.topic_id=s.topic_id and c.subunit_id=s.subunit_id)`)).rows[0].n;
    expect(broken).toBe(0);
  });

  it('rejects invalid curriculum references and duplicate mappings while allowing multiple skills per subunit', async () => {
    await admin();
    await expect(db.query(
      "insert into public.skills(skill_id, title, grade, topic_id, subunit_id, taxonomy_version) values ('skill:8/g8-inequalities/u07-02/madeup','x',8,'g8-inequalities','u99-99',$1)", [V])).rejects.toThrow();
    await expect(db.query(
      "insert into public.subunit_skill_map(taxonomy_version, grade, topic_id, subunit_id, skill_id, status, source) values ($1,8,'g8-inequalities','u07-02','skill:8/g8-inequalities/u07-02/add','provisional','test')", [V])).rejects.toThrow();
    const split = (await db.query<{ n: number }>("select count(*)::int as n from public.subunit_skill_map where taxonomy_version=$1 and topic_id='g8-inequalities' and subunit_id='u07-02'", [V])).rows[0].n;
    expect(split).toBe(2);
    const angles = (await db.query<{ n: number }>("select count(*)::int as n from public.subunit_skill_map where taxonomy_version=$1 and topic_id='g8-angles-lines-polygons' and subunit_id='u12-02'", [V])).rows[0].n;
    expect(angles).toBe(2);
    // A third mapping to an existing skill is allowed by the key.
    await db.query(
      "insert into public.subunit_skill_map(taxonomy_version, grade, topic_id, subunit_id, skill_id, status, source) values ($1,8,'g8-inequalities','u07-02','skill:8/g8-inequalities/u07-01','provisional','test')", [V]);
    expect((await db.query<{ n: number }>("select count(*)::int as n from public.subunit_skill_map where topic_id='g8-inequalities' and subunit_id='u07-02'")).rows[0].n).toBe(3);
  });

  it('keeps edge direction A -> B, rejects self edges, and excludes rejected edges from traversal', async () => {
    await admin();
    const A = 'skill:8/g8-exponents/u02-01';
    const B = 'skill:8/g8-exponents/u02-02';
    const chainB = (await db.query<{ depth: number; skill_id: string }>('select depth, skill_id from public.skill_prerequisite_chain($1)', [B])).rows;
    expect(chainB[0]).toEqual({ depth: 0, skill_id: B });
    expect(chainB.some((r) => r.depth === 1 && r.skill_id === A)).toBe(true);
    const chainA = (await db.query<{ skill_id: string }>('select skill_id from public.skill_prerequisite_chain($1)', [A])).rows.map((r) => r.skill_id);
    expect(chainA).not.toContain(B);
    // Bounded traversal returns depth 0 and 1 only.
    const bounded = (await db.query<{ depth: number }>('select depth from public.skill_prerequisite_chain($1, 1)', ['skill:8/g8-linear-equations/u06-04'])).rows;
    expect(Math.max(...bounded.map((r) => r.depth))).toBe(1);

    // All seeded edges are proposed, never claimed reviewed.
    const statuses = (await db.query<{ status: string }>('select distinct status from public.skill_prerequisites')).rows.map((r) => r.status);
    expect(statuses).toEqual(['proposed']);

    await expect(edge(A, A)).rejects.toThrow();
    // A reviewed edge is accepted and traversed.
    const X = 'skill:8/g8-angles-lines-polygons/u12-07';
    const Y = 'skill:8/g8-angles-lines-polygons/u12-08';
    await edge(X, Y, 'reviewed');
    const reviewedChain = (await db.query<{ skill_id: string }>('select skill_id from public.skill_prerequisite_chain($1)', [Y])).rows.map((r) => r.skill_id);
    expect(reviewedChain).toContain(X);
    // A rejected edge is stored but never traversed.
    const R = 'skill:8/g8-angles-lines-polygons/u12-09';
    await edge(R, Y, 'rejected');
    const rejectedChain = (await db.query<{ skill_id: string }>('select skill_id from public.skill_prerequisite_chain($1)', [Y])).rows.map((r) => r.skill_id);
    expect(rejectedChain).not.toContain(R);
  });

  it('rejects cycles across several skills and the validator detects a forced cycle', async () => {
    await admin();
    const A = 'skill:8/g8-angles-lines-polygons/u12-01';
    const B = 'skill:8/g8-angles-lines-polygons/u12-03';
    const C = 'skill:8/g8-angles-lines-polygons/u12-04';
    await edge(A, B);
    await edge(B, C);
    await expect(edge(C, A)).rejects.toThrow('cycle');
    await expect(edge(B, A)).rejects.toThrow('cycle');
    const valid = (await db.query<{ v: { acyclic: boolean; active_edges: number; cycles: unknown[] } }>('select public.skill_graph_validate() as v')).rows[0].v;
    expect(valid.acyclic).toBe(true);
    expect(valid.cycles).toEqual([]);
    expect(valid.active_edges).toBe(25);

    // Bypass only the trigger to prove the repeatable validator finds a real cycle.
    await db.exec('alter table public.skill_prerequisites disable trigger skill_prerequisites_guard');
    await edge(C, A);
    const invalid = (await db.query<{ v: { acyclic: boolean; cycles: unknown[] } }>('select public.skill_graph_validate() as v')).rows[0].v;
    expect(invalid.acyclic).toBe(false);
    expect(invalid.cycles.length).toBeGreaterThan(0);
  });

  it('allows authenticated reads but denies browser writes and anonymous access', async () => {
    await as(student);
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.skills')).rows[0].n).toBe(1298);
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.skill_prerequisites')).rows[0].n).toBe(23);
    await expect(db.query("insert into public.skills(skill_id,title,grade,taxonomy_version) values ('skill:9/x/y','x',9,$1)", [V])).rejects.toThrow();
    await expect(db.query("update public.skills set title='changed' where skill_id='skill:8/g8-exponents/u02-01'")).rejects.toThrow();
    await expect(db.query('delete from public.skills')).rejects.toThrow();
    await expect(db.query("update public.skill_prerequisites set status='reviewed'")).rejects.toThrow();
    await expect(db.query("insert into public.subunit_skill_map(taxonomy_version,grade,topic_id,subunit_id,skill_id,status,source) values ($1,8,'g8-exponents','u02-01','skill:8/g8-exponents/u02-01','reviewed','x')", [V])).rejects.toThrow();

    await as(teacher);
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.skills')).rows[0].n).toBe(1298);
    await expect(db.query("insert into public.skill_mapping_review(taxonomy_version,grade,topic_id,subunit_id,reason) values ($1,8,'g8-exponents','u02-01','missing')", [V])).rejects.toThrow();

    await db.exec('reset role; set role anon');
    await expect(db.query('select count(*) from public.skills')).rejects.toThrow();
    await expect(db.query('select public.skill_taxonomy_coverage()')).rejects.toThrow();
  });

  it('keeps existing curriculum rows and lesson gating untouched', async () => {
    await admin();
    expect((await db.query<{ n: number }>('select count(*)::int as n from public.curriculum_subunits')).rows[0].n).toBe(1341);
    const title = (await db.query<{ title: string }>("select title from public.curriculum_subunits where topic_id='g8-inequalities' and subunit_id='u07-02'")).rows[0].title;
    expect(title).toBe('შეკრებისა და გამოკლების უტოლობები');
    // Existing linear path prerequisites are unchanged.
    const pathEdges = (await db.query<{ n: number }>('select count(*)::int as n from academy_private.learning_path_prerequisites where grade=8')).rows[0].n;
    expect(pathEdges).toBe(15);
    const gating = (await db.query<{ exists: boolean }>("select exists(select 1 from pg_proc where proname='student_can_access_lesson') as exists")).rows[0];
    expect(gating.exists).toBe(true);
    // Canonical skill edges are separate from the old linear lesson path.
    const skillEdges = (await db.query<{ n: number }>('select count(*)::int as n from public.skill_prerequisites')).rows[0].n;
    expect(skillEdges).toBe(23);
  });
});
