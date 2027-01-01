-- Extend the existing provisional skill taxonomy to all registered grades 1-9.
-- Grade 8 skills, mappings, review flags and proposed edges are preserved as-is.
-- New skills and mappings stay provisional. Ambiguous titles are flagged for
-- review and not mapped. No prerequisite edges are added for new grades.
begin;

-- Source IDs include case-sensitive legacy slugs (for example grZeli-mokle).
alter table public.skills drop constraint skills_skill_id_check;
alter table public.skills add constraint skills_skill_id_check check (skill_id ~ '^skill:[A-Za-z0-9][A-Za-z0-9/_.-]{2,119}$');

update public.skill_taxonomy_versions
set notes = 'Provisional taxonomy derived from curriculum subunit titles across Grades 1-9 (1341 subunits). Grade 8 was seeded first; other grades are seeded by 202703120003. Not validated by education experts.'
where version = '2027-01-v1';

insert into public.skill_mapping_review(taxonomy_version, grade, topic_id, subunit_id, reason, note)
select '2027-01-v1', grade, topic_id, subunit_id, 'ambiguous',
  'Subunit title suggests mixed or review content with multiple distinct skills; split into canonical skills before mapping.'
from public.curriculum_subunits
where grade <> 8
  and title ~ '(შერეული|გამეორება|შემაჯამებელი|შეჯამება)';

insert into public.skills(skill_id, title, description, grade, topic_id, subunit_id, status, taxonomy_version)
select 'skill:' || s.grade || '/' || s.topic_id || '/' || s.subunit_id,
  s.title,
  'Provisional skill derived from curriculum subunit "' || s.title || '" (' || s.topic_id || '/' || s.subunit_id || '). Not reviewed by education experts.',
  s.grade, s.topic_id, s.subunit_id, 'provisional', '2027-01-v1'
from public.curriculum_subunits s
where s.grade <> 8
  and s.title !~ '(შერეული|გამეორება|შემაჯამებელი|შეჯამება)';

insert into public.subunit_skill_map(taxonomy_version, grade, topic_id, subunit_id, skill_id, status, source, note)
select '2027-01-v1', s.grade, s.topic_id, s.subunit_id,
  'skill:' || s.grade || '/' || s.topic_id || '/' || s.subunit_id,
  'provisional', 'curriculum-subunit-title',
  'Derived from the curriculum subunit title; requires educational review.'
from public.curriculum_subunits s
where s.grade <> 8
  and s.title !~ '(შერეული|გამეორება|შემაჯამებელი|შეჯამება)';

commit;
