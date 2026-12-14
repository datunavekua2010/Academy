-- Remove five stale bare (unsuffixed) Grade 1 practice mappings whose
-- topic/subtopic pointed at the wrong skills. Each of these lessons also has
-- a correct suffixed row, so deleting the bare row does not remove practice
-- coverage. Targets are pinned by all four columns so no suffixed row can
-- be touched.
--
-- Rollback:
--   insert into academy_private.lesson_practice_mappings
--     (lesson_id, grade, topic_id, subtopic_id) values
--     ('g1-u01-l1', 1, 'datvla', 'win-ukan'),
--     ('g1-u01-l2', 1, 'ricxvebi100', 'ricxvebi-sityvebiT'),
--     ('g1-u01-l3', 1, 'kanonzomiereba', 'ricxviTi-mimdevroba'),
--     ('g1-u01-l4', 1, 'ricxvebi100', 'ricxviTi-xazi100'),
--     ('g1-u01-l5', 1, 'datvla', 'atobit-nabijebit');

begin;

delete from academy_private.lesson_practice_mappings
where (lesson_id, grade, topic_id, subtopic_id) in (
  ('g1-u01-l1', 1, 'datvla', 'win-ukan'),
  ('g1-u01-l2', 1, 'ricxvebi100', 'ricxvebi-sityvebiT'),
  ('g1-u01-l3', 1, 'kanonzomiereba', 'ricxviTi-mimdevroba'),
  ('g1-u01-l4', 1, 'ricxvebi100', 'ricxviTi-xazi100'),
  ('g1-u01-l5', 1, 'datvla', 'atobit-nabijebit')
);

commit;
