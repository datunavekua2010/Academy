import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CURRICULUM } from '../src/practice/curriculum';
import { TEMPLATE_REGISTRY } from '../src/practice/templates/catalog';
import { CATALOG_TOPICS } from '../src/lessons/catalog';

const NEW_MIGRATIONS = [
  '202703120001_grade9_constraints.sql',
  '202703120002_curriculum_registration.sql',
  '202703120003_skill_taxonomy_all_grades.sql',
  '202703130001_grade9_ninety_lessons.sql',
];
const teacher = '00000000-0000-4000-8000-000000000101';
const student = '00000000-0000-4000-8000-000000000102';
const admin = '00000000-0000-4000-8000-000000000103';

describe('curriculum registration for all grades (database)', () => {
  let db: PGlite;
  let beforeNew: Record<string, unknown>;

  const snapshotGrade8 = async () => ({
    topics: (await db.query('select grade,topic_id,title,position from public.curriculum_topics where grade=8 order by topic_id')).rows,
    units: (await db.query('select grade,topic_id,unit_id,title,position from public.curriculum_units where grade=8 order by topic_id,unit_id')).rows,
    subunits: (await db.query('select grade,topic_id,unit_id,subunit_id,title,position from public.curriculum_subunits where grade=8 order by topic_id,subunit_id')).rows,
    templates: (await db.query('select template_id,grade,topic_id,subunit_id,version from public.exercise_templates where grade=8 order by template_id')).rows,
    skills: (await db.query('select * from public.skills where grade=8 order by skill_id')).rows,
    maps: (await db.query('select * from public.subunit_skill_map where grade=8 order by topic_id,subunit_id,skill_id')).rows,
    reviews: (await db.query('select * from public.skill_mapping_review where grade=8 order by topic_id,subunit_id')).rows,
    edges: (await db.query('select * from public.skill_prerequisites order by prerequisite_skill_id,dependent_skill_id')).rows,
  });

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth;
      create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, deleted_at timestamptz, is_anonymous boolean, banned_until timestamptz, raw_app_meta_data jsonb, raw_user_meta_data jsonb, created_at timestamptz default now(), encrypted_password text, phone text, phone_change text, email_change text, role text);
      create table auth.identities (id uuid primary key default gen_random_uuid(), user_id uuid, provider text, provider_id text, identity_data jsonb);
      create table auth.sessions (id uuid primary key, user_id uuid, created_at timestamptz default now());
      create table auth.refresh_tokens (id bigserial primary key, token text, user_id text, session_id uuid);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb) $$;
      grant usage on schema auth to authenticated, anon; grant execute on function auth.uid() to authenticated, anon; grant execute on function auth.jwt() to authenticated, anon;
      create schema supabase_migrations; create table supabase_migrations.schema_migrations (version text primary key, name text);`);
    for (const f of readdirSync('supabase/migrations').filter((n) => n.endsWith('.sql') && n < NEW_MIGRATIONS[0]).sort()) {
      await db.exec(readFileSync('supabase/migrations/' + f, 'utf8'));
    }
    beforeNew = await snapshotGrade8();
    for (const f of NEW_MIGRATIONS) await db.exec(readFileSync('supabase/migrations/' + f, 'utf8'));
    for (const id of [teacher, student, admin]) {
      await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [id, id + '@example.test']);
      await db.query("insert into public.profiles(id, display_name, first_name) values ($1, 'User', 'User')", [id]);
    }
    await db.query("insert into public.user_roles(user_id, role) values ($1,'teacher'),($2,'student'),($3,'admin')", [teacher, student, admin]);
    await db.query('insert into public.teacher_students(teacher_id, student_id) values ($1,$2)', [teacher, student]);
  }, 240000);

  afterAll(async () => { await db.close(); });

  const as = async (id: string) => {
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  };
  const owner = async () => { await db.exec('reset role'); };

  it('matches every grade topic, unit, subunit and template to the source registries', async () => {
    await owner();
    const expectedTopics = CURRICULUM.flatMap((grade) => grade.topics.map((topic, position) => `${grade.grade}|${topic.id}|${topic.title}|${position}`)).sort();
    const expectedUnits = CURRICULUM.flatMap((grade) => grade.topics.flatMap((topic) => topic.units.map((unit, position) => `${grade.grade}|${topic.id}|${unit.id}|${unit.title}|${position}`))).sort();
    const expectedSubunits = CURRICULUM.flatMap((grade) => grade.topics.flatMap((topic) => topic.units.flatMap((unit) => unit.subtopics.map((subunit, position) => `${grade.grade}|${topic.id}|${unit.id}|${subunit.id}|${subunit.title}|${position}`)))).sort();
    const expectedTemplates = TEMPLATE_REGISTRY.all.map((template) => `${template.id}|${template.grade}|${template.topicId}|${template.subtopicId}`).sort();

    const topics = (await db.query<{ grade: number; topic_id: string; title: string; position: number }>('select grade,topic_id,title,position from public.curriculum_topics')).rows.map((r) => `${r.grade}|${r.topic_id}|${r.title}|${r.position}`).sort();
    const units = (await db.query<{ grade: number; topic_id: string; unit_id: string; title: string; position: number }>('select grade,topic_id,unit_id,title,position from public.curriculum_units')).rows.map((r) => `${r.grade}|${r.topic_id}|${r.unit_id}|${r.title}|${r.position}`).sort();
    const subunits = (await db.query<{ grade: number; topic_id: string; unit_id: string; subunit_id: string; title: string; position: number }>('select grade,topic_id,unit_id,subunit_id,title,position from public.curriculum_subunits')).rows.map((r) => `${r.grade}|${r.topic_id}|${r.unit_id}|${r.subunit_id}|${r.title}|${r.position}`).sort();
    const templates = (await db.query<{ template_id: string; grade: number; topic_id: string; subunit_id: string; version: number }>('select template_id,grade,topic_id,subunit_id,version from public.exercise_templates')).rows;

    expect(topics).toEqual(expectedTopics);
    expect(units).toEqual(expectedUnits);
    expect(subunits).toEqual(expectedSubunits);
    expect(templates.every((row) => row.version === 1)).toBe(true);
    expect(templates.map((r) => `${r.template_id}|${r.grade}|${r.topic_id}|${r.subunit_id}`).sort()).toEqual(expectedTemplates);
    expect(subunits).toHaveLength(1341);
    expect(templates).toHaveLength(8315);
    expect(new Set(templates.map((row) => row.template_id)).size).toBe(8315);
    expect((await db.query<{ grade: number; n: number }>('select grade,count(*)::int n from public.curriculum_subunits group by grade order by grade')).rows)
      .toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map((grade) => ({ grade, n: [116, 142, 112, 174, 160, 160, 137, 160, 180][grade - 1] })));

    // No orphaned templates or broken parent chains.
    const orphans = (await db.query<{ n: number }>(`select count(*)::int n from public.exercise_templates e
      where not exists (select 1 from public.curriculum_subunits s where s.grade=e.grade and s.topic_id=e.topic_id and s.subunit_id=e.subunit_id)`)).rows[0].n;
    expect(orphans).toBe(0);
    const brokenUnits = (await db.query<{ n: number }>(`select count(*)::int n from public.curriculum_units u
      where not exists (select 1 from public.curriculum_topics t where t.grade=u.grade and t.topic_id=u.topic_id)`)).rows[0].n;
    expect(brokenUnits).toBe(0);
    const brokenSubunits = (await db.query<{ n: number }>(`select count(*)::int n from public.curriculum_subunits s
      where not exists (select 1 from public.curriculum_units u where u.grade=s.grade and u.topic_id=s.topic_id and u.unit_id=s.unit_id)`)).rows[0].n;
    expect(brokenSubunits).toBe(0);
    // Case-sensitive legacy IDs survived the database round trip.
    expect((await db.query<{ subunit_id: string }>("select subunit_id from public.curriculum_subunits where grade=1 and topic_id='mdebareoba' order by position")).rows.map((r) => r.subunit_id)).toContain('grZeli-mokle');
    expect((await db.query<{ subunit_id: string }>("select subunit_id from public.curriculum_subunits where grade=1 and topic_id='mdebareoba' order by position")).rows.map((r) => r.subunit_id)).toContain('mZime-msubuqi');
  });

  it('preserves all Grade 8 rows, skills, mappings, review flags and edges', async () => {
    await owner();
    expect(await snapshotGrade8()).toEqual(beforeNew);
    const g8 = beforeNew as {
      topics: unknown[]; units: unknown[]; subunits: unknown[]; templates: unknown[];
      skills: unknown[]; maps: unknown[]; reviews: unknown[]; edges: unknown[];
    };
    expect(g8.topics).toHaveLength(16);
    expect(g8.units).toHaveLength(16);
    expect(g8.subunits).toHaveLength(160);
    expect(g8.templates).toHaveLength(800);
    expect(g8.skills).toHaveLength(148);
    expect(g8.maps).toHaveLength(148);
    expect(g8.reviews).toHaveLength(16);
    expect(g8.edges).toHaveLength(23);
  });

  it('is idempotent, and fails explicitly on conflicting existing curriculum or template metadata', async () => {
    await owner();
    const counts = async () => (await db.query<{ t: number; u: number; s: number; e: number }>(`select
      (select count(*)::int from public.curriculum_topics) t,
      (select count(*)::int from public.curriculum_units) u,
      (select count(*)::int from public.curriculum_subunits) s,
      (select count(*)::int from public.exercise_templates) e`)).rows[0];
    const before = await counts();
    const sql = readFileSync('supabase/migrations/202703120002_curriculum_registration.sql', 'utf8');
    await db.exec(sql);
    expect(await counts()).toEqual(before);

    const originalTitle = (await db.query<{ title: string }>("select title from public.curriculum_topics where grade=1 and topic_id='mdebareoba'")).rows[0].title;
    await db.query("update public.curriculum_topics set title='WRONG' where grade=1 and topic_id='mdebareoba'");
    await expect(db.exec(sql)).rejects.toThrow(/conflict.*topic 1\/mdebareoba/i);
    await db.exec('rollback');
    await db.query("update public.curriculum_topics set title=$1 where grade=1 and topic_id='mdebareoba'", [originalTitle]);

    await db.query("update public.exercise_templates set subunit_id='u01-02' where template_id='g8-u01-01-q1'");
    await expect(db.exec(sql)).rejects.toThrow(/conflict.*template g8-u01-01-q1/i);
    await db.exec('rollback');
    await db.query("update public.exercise_templates set subunit_id='u01-01' where template_id='g8-u01-01-q1'");
    expect(await counts()).toEqual(before);
  });

  it('supports Grade 9 constraints and flows while preserving RLS and lesson gating', async () => {
    await owner();
    await db.exec('begin');
    let savepoint = 0;
    const reject = async (sql: string, params: unknown[] = []) => {
      savepoint += 1;
      const name = `sp_${savepoint}`;
      await db.exec(`savepoint ${name}`);
      let error: unknown;
      try { await db.query(sql, params); } catch (caught) { error = caught; }
      await db.exec(`rollback to savepoint ${name}`);
      expect(error, sql).toBeTruthy();
    };
    try {
      // student_grades: Grade 9 allowed, Grade 10 rejected.
      await db.query('insert into public.student_grades(student_id, grade) values ($1, 9)', [student]);
      await reject('update public.student_grades set grade=10 where student_id=$1', [student]);
      await reject('insert into public.curriculum_topics(grade,topic_id,title,position) values (10,$1,$2,0)', ['outside', 'Outside']);
      // classrooms and teacher flows.
      await as(teacher);
      const room = (await db.query<{ id: string }>("select public.teacher_classroom_save(null,'Grade 9',9::smallint,'',null) id")).rows[0].id;
      expect(room).toBeTruthy();
      await reject("select public.teacher_classroom_save(null,'Grade 10',10::smallint,'',null)");
      // teacher RPCs accept Grade 9 and still reject Grade 10.
      const homework = (await db.query<{ ids: string[] }>("select public.teacher_homework_create(gen_random_uuid(), $1, 'G9', '', now()+interval '1 day', $2::jsonb) ids", [student, JSON.stringify([{ grade: 9, topicId: 'g9-real-numbers-and-number-systems', subtopicId: 'u01-01' }])])).rows[0].ids;
      expect(homework).toHaveLength(1);
      await reject("select public.teacher_homework_create(gen_random_uuid(), $1, 'G10', '', now()+interval '1 day', $2::jsonb)", [student, JSON.stringify([{ grade: 10, topicId: 'g9-real-numbers-and-number-systems', subtopicId: 'u01-01' }])]);
      const grade9Test = {
        title: 'Grade 9', instructions: '', grade: 9, minutes: null, nameField: true, dateField: true, branding: false,
        questions: [], sections: [{ id: 'one', grade: 9, quantity: 1, topicId: 'g9-real-numbers-and-number-systems', unitId: 'g9-real-numbers-and-number-systems', subtopicId: 'u01-01', templateId: '' }],
      };
      expect((await db.query('select * from public.teacher_test_save(null,null,$1::jsonb)', [JSON.stringify(grade9Test)])).rows).toHaveLength(1);
      grade9Test.sections[0].grade = 10;
      await reject('select * from public.teacher_test_save(null,null,$1::jsonb)', [JSON.stringify(grade9Test)]);
      // Owner-level constraints on the remaining Grade 9 tables.
      await owner();
      await reject("insert into academy_private.learning_path_cycles(student_id,grade,curriculum_version,ordered_topics,diagnostic_baseline) values($1,10,'v','[{\"id\":\"x\"}]'::jsonb,'{}'::jsonb)", [student]);
      await db.query("insert into academy_private.diagnostic_tests(id,grade,title) values('g9-test',9,'G9')");
      await reject("insert into academy_private.diagnostic_tests(id,grade,title) values('g10-test',10,'G10')");
      await db.query("insert into public.adaptive_diagnostic_results(student_id,diagnostic_id,grade,topic_id,subunit_id,result) values($1,'00000000-0000-4000-8000-000000000011',9,'g9-real-numbers-and-number-systems','u01-01','{}')", [student]);
      await reject("insert into public.adaptive_diagnostic_results(student_id,diagnostic_id,grade,topic_id,subunit_id,result) values($1,'00000000-0000-4000-8000-000000000012',10,'g9-real-numbers-and-number-systems','u01-01','{}')", [student]);
      // Admin provisioning accepts Grade 9.
      const target = '00000000-0000-4000-8000-000000000104';
      await db.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())', [target, 'target9@example.test']);
      await as(admin);
      const request = '00000000-0000-4000-8000-000000000105';
      const provisioned = await db.query<{ id: string }>("select public.admin_provision_academy_profile($1,$2,'student','Nine','Learner',9::smallint,'G9-REF') id", [request, target]);
      expect(provisioned.rows[0].id).toBe(target);
      await reject("select public.admin_provision_academy_profile($1,$2,'student','Ten','Learner',10::smallint,'G10-REF')", ['00000000-0000-4000-8000-000000000106', '00000000-0000-4000-8000-000000000107']);
      // Student onboarding to Grade 9 creates a real path and keeps gating unchanged.
      await as(student);
      await reject('select public.set_own_grade(10::smallint)');
      expect((await db.query<{ ok: boolean }>('select public.set_own_grade(9::smallint) ok')).rows[0].ok).toBe(true);
      // The read-compatible path RPC never creates cycles (existing behaviour).
      expect((await db.query<{ path: unknown }>('select public.student_learning_path(false) path')).rows[0].path).toBeNull();
      await owner();
      const ordered = (await db.query<{ t: unknown[] }>("select jsonb_agg(jsonb_build_object('id',topic_id,'title',title,'position',position) order by position,topic_id) t from public.curriculum_topics where grade=9")).rows[0].t;
      await db.query("insert into academy_private.learning_path_cycles(student_id,grade,curriculum_version,ordered_topics,diagnostic_baseline) values($1,9,'test-g9',$2::jsonb,'{}'::jsonb)", [student, JSON.stringify(ordered)]);
      await as(student);
      const path = (await db.query<{ path: { grade: number; topics: unknown[] } }>('select public.student_learning_path(false) path')).rows[0].path;
      expect(path.grade).toBe(9);
      expect(path.topics).toHaveLength(18);
      expect((await db.query<{ ok: boolean }>("select public.student_can_access_lesson('g9-u01-l1') ok")).rows[0].ok).toBe(true);
      expect((await db.query<{ ok: boolean }>("select public.student_can_access_lesson('g9-u03-l1') ok")).rows[0].ok).toBe(true);
      expect((await db.query<{ ok: boolean }>("select public.student_can_access_lesson('g9-u01-l6') ok")).rows[0].ok).toBe(false);
      // Read-only canonical taxonomy remains readable and browser writes remain denied.
      expect((await db.query<{ n: number }>('select count(*)::int n from public.skills')).rows[0].n).toBe(1298);
      await reject("insert into public.skills(skill_id,title,grade,taxonomy_version) values ('skill:9/x/y','x',9,'2027-01-v1')");
      await db.exec('reset role; set role anon');
      await reject('select count(*) from public.skills');
      await owner();
      // Existing Grade 8 lesson gating still works through the old mappings.
      const mapCount = (await db.query<{ n: number }>('select count(*)::int n from academy_private.lesson_practice_mappings')).rows[0].n;
      expect(mapCount).toBe(2422);
      const invalidMappings = (await db.query<{ n: number }>(`select count(*)::int n from academy_private.lesson_practice_mappings m
        where not exists (select 1 from public.curriculum_subunits s where s.grade=m.grade and s.topic_id=m.topic_id and s.subunit_id=m.subtopic_id)`)).rows[0].n;
      expect(invalidMappings).toBe(0);
      const grade9Mappings = (await db.query<{ lesson_id: string }>("select lesson_id from academy_private.lesson_practice_mappings where grade=9 order by lesson_id")).rows.map((r) => r.lesson_id);
      const grade9Playable = CATALOG_TOPICS[9].flatMap((topic) => topic.units.flatMap((unit) => unit.lessons)).filter((lesson) => !lesson.planned).map((lesson) => lesson.id);
      expect([...grade9Mappings].sort()).toEqual([...grade9Playable].sort());
      const pathEdges = (await db.query<{ n: number }>('select count(*)::int n from academy_private.learning_path_prerequisites')).rows[0].n;
      expect(pathEdges).toBe(15);
    } finally {
      await owner();
      await db.exec('reset role');
      await db.exec('rollback');
      await db.query("select set_config('request.jwt.claim.sub', '', false)");
    }
  });
});
