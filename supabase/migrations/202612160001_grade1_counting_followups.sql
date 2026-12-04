-- REVIEW ONLY: additive student-requested bank follow-ups, not teacher assignments.
-- Requires the earlier lesson follow-up migration. Do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u11-l1@grade1-foundations-v1:objectsU03', 1, 'datvla', 'sruli-datvla'),
 ('g1-u11-l1@grade1-foundations-v1:forwardBackU03', 1, 'datvla', 'win-ukan');
commit;
