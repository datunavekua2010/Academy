-- Canonical skill taxonomy and prerequisite graph (Prompt 3).
-- Versioned, read-only for browser roles. All seeded skills and mappings are
-- provisional: derived from existing Grade 8 curriculum subunit titles, not
-- validated by education experts. No BKT, mastery, or diagnosis is added here.
begin;

-- ---------------------------------------------------------------------------
-- 1. Taxonomy versions and canonical skills
-- ---------------------------------------------------------------------------
create table public.skill_taxonomy_versions (
  version text primary key check (version ~ '^[a-z0-9][a-z0-9.-]{1,39}$'),
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now()
);

-- A skill is one specific, learnable capability. The id is stable text:
--   skill:<grade>/<topic_id>/<subunit_id>        one-skill subunit
--   skill:<grade>/<topic_id>/<subunit_id>/<part> split subunit
create table public.skills (
  skill_id text primary key check (skill_id ~ '^skill:[a-z0-9][a-z0-9/_.-]{2,119}$'),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  grade smallint not null check (grade between 1 and 9),
  topic_id text,
  subunit_id text,
  status text not null default 'provisional' check (status in ('provisional', 'reviewed')),
  taxonomy_version text not null references public.skill_taxonomy_versions(version),
  created_at timestamptz not null default now(),
  check ((topic_id is null and subunit_id is null) or (topic_id is not null and subunit_id is not null)),
  check (topic_id is null or char_length(topic_id) between 1 and 120),
  check (subunit_id is null or char_length(subunit_id) between 1 and 120),
  foreign key (grade, topic_id, subunit_id) references public.curriculum_subunits(grade, topic_id, subunit_id) on delete restrict
);
create index skills_grade on public.skills(taxonomy_version, grade, topic_id, subunit_id);

-- Explicit mapping from existing curriculum subunits to canonical skills.
-- One subunit may map to several skills; each row records status and provenance.
create table public.subunit_skill_map (
  taxonomy_version text not null references public.skill_taxonomy_versions(version),
  grade smallint not null check (grade between 1 and 9),
  topic_id text not null check (char_length(topic_id) between 1 and 120),
  subunit_id text not null check (char_length(subunit_id) between 1 and 120),
  skill_id text not null references public.skills(skill_id) on delete restrict,
  status text not null default 'provisional' check (status in ('provisional', 'reviewed')),
  source text not null check (char_length(btrim(source)) between 1 and 200),
  note text not null default '' check (char_length(note) <= 2000),
  created_at timestamptz not null default now(),
  primary key (taxonomy_version, grade, topic_id, subunit_id, skill_id),
  foreign key (grade, topic_id, subunit_id) references public.curriculum_subunits(grade, topic_id, subunit_id) on delete restrict
);
create index subunit_skill_map_skill on public.subunit_skill_map(skill_id);
create index subunit_skill_map_subunit on public.subunit_skill_map(taxonomy_version, grade, topic_id, subunit_id);

-- Subunits flagged for review instead of being treated as one precise skill.
create table public.skill_mapping_review (
  taxonomy_version text not null references public.skill_taxonomy_versions(version),
  grade smallint not null check (grade between 1 and 9),
  topic_id text not null check (char_length(topic_id) between 1 and 120),
  subunit_id text not null check (char_length(subunit_id) between 1 and 120),
  reason text not null check (reason in ('ambiguous', 'missing')),
  note text not null default '' check (char_length(note) <= 2000),
  flagged_at timestamptz not null default now(),
  primary key (taxonomy_version, grade, topic_id, subunit_id),
  foreign key (grade, topic_id, subunit_id) references public.curriculum_subunits(grade, topic_id, subunit_id) on delete restrict
);

-- ---------------------------------------------------------------------------
-- 2. Directional prerequisite graph
-- A -> B (prerequisite_skill_id -> dependent_skill_id) means A is a
-- prerequisite for B. Rejected edges are retained but never traversed.
-- ---------------------------------------------------------------------------
create table public.skill_prerequisites (
  taxonomy_version text not null references public.skill_taxonomy_versions(version),
  prerequisite_skill_id text not null references public.skills(skill_id) on delete restrict,
  dependent_skill_id text not null references public.skills(skill_id) on delete restrict,
  status text not null default 'proposed' check (status in ('proposed', 'reviewed', 'rejected')),
  evidence text not null check (char_length(btrim(evidence)) between 1 and 1000),
  created_at timestamptz not null default now(),
  primary key (taxonomy_version, prerequisite_skill_id, dependent_skill_id),
  check (prerequisite_skill_id <> dependent_skill_id)
);
create index skill_prerequisites_dependent on public.skill_prerequisites(taxonomy_version, dependent_skill_id, status);
create index skill_prerequisites_prerequisite on public.skill_prerequisites(taxonomy_version, prerequisite_skill_id, status);

-- Bounded reachability used by the trigger and validator. Returns true when
-- p_dependent can reach p_prerequisite through active (non-rejected) edges,
-- i.e. adding p_prerequisite -> p_dependent would close a cycle.
create function academy_private.skill_edge_would_cycle(
  p_prerequisite text,
  p_dependent text,
  p_exclude_prerequisite text default null,
  p_exclude_dependent text default null
) returns boolean language sql stable security definer set search_path = '' as $$
  with recursive reachable(skill, depth, path) as (
    select e.dependent_skill_id, 1, array[p_dependent, e.dependent_skill_id]
    from public.skill_prerequisites e
    where e.prerequisite_skill_id = p_dependent
      and e.status <> 'rejected'
      and not (p_exclude_prerequisite is not null
        and e.prerequisite_skill_id = p_exclude_prerequisite and e.dependent_skill_id = p_exclude_dependent)
    union all
    select e.dependent_skill_id, r.depth + 1, r.path || e.dependent_skill_id
    from reachable r
    join public.skill_prerequisites e on e.prerequisite_skill_id = r.skill and e.status <> 'rejected'
    where r.depth < 64
      and not (e.dependent_skill_id = any(r.path))
      and not (p_exclude_prerequisite is not null
        and e.prerequisite_skill_id = p_exclude_prerequisite and e.dependent_skill_id = p_exclude_dependent)
  )
  select exists(select 1 from reachable where skill = p_prerequisite);
$$;
revoke all on function academy_private.skill_edge_would_cycle(text, text, text, text) from public, anon, authenticated, service_role;

-- Serialize edge writes and reject any edge that would close a cycle.
-- The advisory transaction lock removes the race between concurrent inserts.
create function academy_private.guard_skill_prerequisite() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.prerequisite_skill_id = new.dependent_skill_id then
    raise exception 'Self prerequisite is not allowed';
  end if;
  if new.status = 'rejected' then
    return new;
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.skill_graph', 0));
  if academy_private.skill_edge_would_cycle(
    new.prerequisite_skill_id,
    new.dependent_skill_id,
    case when tg_op = 'UPDATE' then old.prerequisite_skill_id end,
    case when tg_op = 'UPDATE' then old.dependent_skill_id end
  ) then
    raise exception 'Prerequisite cycle detected';
  end if;
  return new;
end; $$;
revoke all on function academy_private.guard_skill_prerequisite() from public, anon, authenticated, service_role;
create trigger skill_prerequisites_guard
  before insert or update on public.skill_prerequisites
  for each row execute function academy_private.guard_skill_prerequisite();

-- ---------------------------------------------------------------------------
-- 3. Repeatable validation, bounded traversal and coverage reporting
-- ---------------------------------------------------------------------------
-- Checks the full active graph for cycles (bounded to depth 64).
create function public.skill_graph_validate()
returns jsonb language sql stable security definer set search_path = '' as $$
  with recursive edges as (
    select prerequisite_skill_id as src, dependent_skill_id as dst
    from public.skill_prerequisites
    where status <> 'rejected'
  ), walk(src, current, depth, path) as (
    select src, dst, 1, array[src, dst] from edges
    union all
    select w.src, e.dst, w.depth + 1, w.path || e.dst
    from walk w
    join edges e on e.src = w.current
    where w.depth < 64
      -- Allow returning to the start node so a closed cycle is seen.
      and (e.dst = w.src or not (e.dst = any(w.path)))
  )
  select jsonb_build_object(
    'acyclic', not exists(select 1 from walk where current = src),
    'active_edges', (select count(*)::int from edges),
    'cycles', coalesce((
      select jsonb_agg(distinct jsonb_build_object('from', src, 'to', current))
      from walk where current = src
    ), '[]'::jsonb)
  );
$$;

-- Returns the given skill (depth 0) and its prerequisites up to a bounded depth.
create function public.skill_prerequisite_chain(p_skill_id text, p_max_depth integer default 8)
returns table(depth integer, skill_id text, path text[])
language sql stable security definer set search_path = '' as $$
  with recursive chain(skill, depth, path) as (
    select p_skill_id, 0, array[p_skill_id]
    where exists(select 1 from public.skills s where s.skill_id = p_skill_id)
    union all
    select e.prerequisite_skill_id, c.depth + 1, c.path || e.prerequisite_skill_id
    from chain c
    join public.skill_prerequisites e on e.dependent_skill_id = c.skill and e.status <> 'rejected'
    where c.depth < least(greatest(coalesce(p_max_depth, 8), 1), 16)
      and not (e.prerequisite_skill_id = any(c.path))
  )
  select depth, skill, path from chain order by depth, skill;
$$;

-- Coverage is calculated from live rows, never hard-coded.
create function public.skill_taxonomy_coverage(p_taxonomy_version text default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  with version_row as (
    select coalesce(
      p_taxonomy_version,
      (select version from public.skill_taxonomy_versions where status = 'active' order by created_at desc, version desc limit 1)
    ) as version
  ), v as (select version from version_row),
  grades as (
    select s.grade,
      count(*)::int as total_subunits,
      count(*) filter (where exists (
        select 1 from public.subunit_skill_map m
        where m.taxonomy_version = (select version from v)
          and m.grade = s.grade and m.topic_id = s.topic_id and m.subunit_id = s.subunit_id and m.status = 'reviewed'
      ))::int as reviewed_subunits,
      count(*) filter (where exists (
        select 1 from public.subunit_skill_map m
        where m.taxonomy_version = (select version from v)
          and m.grade = s.grade and m.topic_id = s.topic_id and m.subunit_id = s.subunit_id and m.status = 'provisional'
      ))::int as provisional_subunits,
      count(*) filter (where not exists (
        select 1 from public.subunit_skill_map m
        where m.taxonomy_version = (select version from v)
          and m.grade = s.grade and m.topic_id = s.topic_id and m.subunit_id = s.subunit_id
      ))::int as unmapped_subunits,
      count(*) filter (where exists (
        select 1 from public.skill_mapping_review r
        where r.taxonomy_version = (select version from v)
          and r.grade = s.grade and r.topic_id = s.topic_id and r.subunit_id = s.subunit_id and r.reason = 'ambiguous'
      ))::int as ambiguous_subunits
    from public.curriculum_subunits s
    group by s.grade
  )
  select jsonb_build_object(
    'taxonomy_version', (select version from v),
    'total_subunits', (select count(*)::int from public.curriculum_subunits),
    'reviewed_subunits', (select coalesce(sum(reviewed_subunits), 0)::int from grades),
    'provisional_subunits', (select coalesce(sum(provisional_subunits), 0)::int from grades),
    'unmapped_subunits', (select coalesce(sum(unmapped_subunits), 0)::int from grades),
    'ambiguous_subunits', (select coalesce(sum(ambiguous_subunits), 0)::int from grades),
    'skills', (select count(*)::int from public.skills where taxonomy_version = (select version from v)),
    'prerequisite_edges', (select count(*)::int from public.skill_prerequisites where taxonomy_version = (select version from v)),
    'by_grade', coalesce((select jsonb_agg(to_jsonb(g) order by g.grade) from grades g), '[]'::jsonb),
    'missing_grades', coalesce((
      select jsonb_agg(g.n order by g.n)
      from generate_series(1, 9) as g(n)
      where not exists (select 1 from public.curriculum_subunits s where s.grade = g.n)
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.skill_graph_validate() from public, anon, authenticated, service_role;
revoke all on function public.skill_prerequisite_chain(text, integer) from public, anon, authenticated, service_role;
revoke all on function public.skill_taxonomy_coverage(text) from public, anon, authenticated, service_role;
grant execute on function public.skill_graph_validate() to authenticated;
grant execute on function public.skill_prerequisite_chain(text, integer) to authenticated;
grant execute on function public.skill_taxonomy_coverage(text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Access controls: canonical data is read-only for browser roles
-- ---------------------------------------------------------------------------
alter table public.skill_taxonomy_versions enable row level security;
alter table public.skills enable row level security;
alter table public.subunit_skill_map enable row level security;
alter table public.skill_mapping_review enable row level security;
alter table public.skill_prerequisites enable row level security;
revoke all on public.skill_taxonomy_versions, public.skills, public.subunit_skill_map,
  public.skill_mapping_review, public.skill_prerequisites from public, anon, authenticated, service_role;
grant select on public.skill_taxonomy_versions, public.skills, public.subunit_skill_map,
  public.skill_mapping_review, public.skill_prerequisites to authenticated;
create policy skill_taxonomy_versions_read on public.skill_taxonomy_versions for select to authenticated using (true);
create policy skills_read on public.skills for select to authenticated using (true);
create policy subunit_skill_map_read on public.subunit_skill_map for select to authenticated using (true);
create policy skill_mapping_review_read on public.skill_mapping_review for select to authenticated using (true);
create policy skill_prerequisites_read on public.skill_prerequisites for select to authenticated using (true);
-- No insert, update or delete grants or policies exist for browser roles.

-- ---------------------------------------------------------------------------
-- 5. Seed provisional taxonomy from actual Grade 8 curriculum rows
-- ---------------------------------------------------------------------------
insert into public.skill_taxonomy_versions(version, status, notes)
values ('2027-01-v1', 'active',
  'Provisional taxonomy derived from existing Grade 8 curriculum subunit titles (160 subunits). Not validated by education experts.');

-- Subunits whose title indicates mixed or review material; flag instead of
-- pretending they are one precise skill.
insert into public.skill_mapping_review(taxonomy_version, grade, topic_id, subunit_id, reason, note)
select '2027-01-v1', grade, topic_id, subunit_id, 'ambiguous',
  'Subunit title suggests mixed or review content with multiple distinct skills; split into canonical skills before mapping.'
from public.curriculum_subunits
where grade = 8
  and (title ~ '(შერეული|გამეორება|შემაჯამებელი|შეჯამება)'
    or (topic_id, subunit_id) in (('g8-inequalities', 'u07-02'), ('g8-angles-lines-polygons', 'u12-02')));

-- One provisional skill per single-capability Grade 8 subunit.
insert into public.skills(skill_id, title, description, grade, topic_id, subunit_id, status, taxonomy_version)
select 'skill:' || s.grade || '/' || s.topic_id || '/' || s.subunit_id,
  s.title,
  'Provisional skill derived from curriculum subunit "' || s.title || '" (' || s.topic_id || '/' || s.subunit_id || '). Not reviewed by education experts.',
  s.grade, s.topic_id, s.subunit_id, 'provisional', '2027-01-v1'
from public.curriculum_subunits s
where s.grade = 8
  and s.title !~ '(შერეული|გამეორება|შემაჯამებელი|შეჯამება)'
  and (s.topic_id, s.subunit_id) not in (('g8-inequalities', 'u07-02'), ('g8-angles-lines-polygons', 'u12-02'));

insert into public.subunit_skill_map(taxonomy_version, grade, topic_id, subunit_id, skill_id, status, source, note)
select '2027-01-v1', s.grade, s.topic_id, s.subunit_id,
  'skill:' || s.grade || '/' || s.topic_id || '/' || s.subunit_id,
  'provisional', 'curriculum-subunit-title',
  'Derived from the curriculum subunit title; requires educational review.'
from public.curriculum_subunits s
where s.grade = 8
  and s.title !~ '(შერეული|გამეორება|შემაჯამებელი|შეჯამება)'
  and (s.topic_id, s.subunit_id) not in (('g8-inequalities', 'u07-02'), ('g8-angles-lines-polygons', 'u12-02'));

-- Two curated split mappings: each of these subunits names two distinct skills.
insert into public.skills(skill_id, title, description, grade, topic_id, subunit_id, status, taxonomy_version) values
  ('skill:8/g8-inequalities/u07-02/add', 'შეკრების უტოლობების ამოხსნა',
   'Provisional skill: solve one-step inequalities that use addition. Split from the combined subunit title. Not reviewed by education experts.',
   8, 'g8-inequalities', 'u07-02', 'provisional', '2027-01-v1'),
  ('skill:8/g8-inequalities/u07-02/subtract', 'გამოკლების უტოლობების ამოხსნა',
   'Provisional skill: solve one-step inequalities that use subtraction. Split from the combined subunit title. Not reviewed by education experts.',
   8, 'g8-inequalities', 'u07-02', 'provisional', '2027-01-v1'),
  ('skill:8/g8-angles-lines-polygons/u12-02/complementary', 'შემავსებელი კუთხეები',
   'Provisional skill: recognise and calculate complementary angles. Split from the combined subunit title. Not reviewed by education experts.',
   8, 'g8-angles-lines-polygons', 'u12-02', 'provisional', '2027-01-v1'),
  ('skill:8/g8-angles-lines-polygons/u12-02/supplementary', 'დამატებითი კუთხეები',
   'Provisional skill: recognise and calculate supplementary angles. Split from the combined subunit title. Not reviewed by education experts.',
   8, 'g8-angles-lines-polygons', 'u12-02', 'provisional', '2027-01-v1');

insert into public.subunit_skill_map(taxonomy_version, grade, topic_id, subunit_id, skill_id, status, source, note) values
  ('2027-01-v1', 8, 'g8-inequalities', 'u07-02', 'skill:8/g8-inequalities/u07-02/add', 'provisional', 'curated-split-title', 'Combined title names addition and subtraction inequalities; split provisionally.'),
  ('2027-01-v1', 8, 'g8-inequalities', 'u07-02', 'skill:8/g8-inequalities/u07-02/subtract', 'provisional', 'curated-split-title', 'Combined title names addition and subtraction inequalities; split provisionally.'),
  ('2027-01-v1', 8, 'g8-angles-lines-polygons', 'u12-02', 'skill:8/g8-angles-lines-polygons/u12-02/complementary', 'provisional', 'curated-split-title', 'Combined title names complementary and supplementary angles; split provisionally.'),
  ('2027-01-v1', 8, 'g8-angles-lines-polygons', 'u12-02', 'skill:8/g8-angles-lines-polygons/u12-02/supplementary', 'provisional', 'curated-split-title', 'Combined title names complementary and supplementary angles; split provisionally.');

-- Small hand-curated set of PROPOSED edges inside Grade 8 only. These are
-- instructional hypotheses, not reviewed prerequisites and not derived from
-- grade order alone. The graph remains deliberately incomplete.
insert into public.skill_prerequisites(taxonomy_version, prerequisite_skill_id, dependent_skill_id, status, evidence)
select '2027-01-v1', v.src, v.dst, 'proposed',
  'Local instructional dependency hypothesis; not reviewed by education experts.'
from (values
  ('skill:8/g8-exponents/u02-01', 'skill:8/g8-exponents/u02-02'),
  ('skill:8/g8-exponents/u02-01', 'skill:8/g8-exponents/u02-03'),
  ('skill:8/g8-exponents/u02-01', 'skill:8/g8-exponents/u02-04'),
  ('skill:8/g8-exponents/u02-01', 'skill:8/g8-exponents/u02-05'),
  ('skill:8/g8-exponents/u02-01', 'skill:8/g8-exponents/u02-06'),
  ('skill:8/g8-exponents/u02-01', 'skill:8/g8-exponents/u02-07'),
  ('skill:8/g8-exponents/u02-07', 'skill:8/g8-exponents/u02-08'),
  ('skill:8/g8-expressions-polynomials/u04-01', 'skill:8/g8-expressions-polynomials/u04-02'),
  ('skill:8/g8-expressions-polynomials/u04-01', 'skill:8/g8-expressions-polynomials/u04-03'),
  ('skill:8/g8-expressions-polynomials/u04-03', 'skill:8/g8-expressions-polynomials/u04-07'),
  ('skill:8/g8-expressions-polynomials/u04-03', 'skill:8/g8-expressions-polynomials/u04-08'),
  ('skill:8/g8-linear-equations/u06-01', 'skill:8/g8-linear-equations/u06-02'),
  ('skill:8/g8-linear-equations/u06-01', 'skill:8/g8-linear-equations/u06-03'),
  ('skill:8/g8-linear-equations/u06-02', 'skill:8/g8-linear-equations/u06-04'),
  ('skill:8/g8-linear-equations/u06-03', 'skill:8/g8-linear-equations/u06-04'),
  ('skill:8/g8-linear-equations/u06-04', 'skill:8/g8-linear-equations/u06-05'),
  ('skill:8/g8-linear-equations/u06-04', 'skill:8/g8-linear-equations/u06-06'),
  ('skill:8/g8-inequalities/u07-01', 'skill:8/g8-inequalities/u07-02/add'),
  ('skill:8/g8-inequalities/u07-01', 'skill:8/g8-inequalities/u07-02/subtract'),
  ('skill:8/g8-functions/u09-01', 'skill:8/g8-functions/u09-02'),
  ('skill:8/g8-functions/u09-02', 'skill:8/g8-functions/u09-05'),
  ('skill:8/g8-functions/u09-05', 'skill:8/g8-functions/u09-06'),
  ('skill:8/g8-functions/u09-06', 'skill:8/g8-functions/u09-07')
) as v(src, dst)
where exists (select 1 from public.skills s where s.skill_id = v.src)
  and exists (select 1 from public.skills s where s.skill_id = v.dst);

commit;
