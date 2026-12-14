-- Remove practice mappings for the two retired Grade 4 measurement-overview
-- lessons (g4-u14-l1, g4-u14-l5). These lessons are filtered out of the
-- catalog (RETIRED_LESSON_IDS) but still carried practice rows, making 82
-- mapped ids for 80 visible lessons. No student_progress or followup rows are
-- keyed on these lesson ids (verified against production before this change),
-- so deleting the mappings orphans nothing.
--
-- Rollback:
--   insert into academy_private.lesson_practice_mappings
--     (lesson_id, grade, topic_id, subtopic_id) values
--     ('g4-u14-l1@grade4-foundations-v1:g4U10_5', 4, 'g4-gazomva', 'u10-unit-suitability'),
--     ('g4-u14-l5@grade4-foundations-v1:g4U10_4', 4, 'g4-gazomva', 'u10-measurement-operations');

begin;

delete from academy_private.lesson_practice_mappings
where regexp_replace(lesson_id, '@.*$', '') in ('g4-u14-l1', 'g4-u14-l5');

commit;
