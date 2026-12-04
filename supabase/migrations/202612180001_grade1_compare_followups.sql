-- REVIEW ONLY: student-initiated practice, not teacher homework. Do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u13-l3@grade1-foundations-v1:orderUpDown', 1, 'Sedareba', 'dalageba'),
 ('g1-u13-l3@grade1-foundations-v1:orderCards', 1, 'Sedareba', 'dalageba-danayi'),
 ('g1-u13-l4@grade1-foundations-v1:difference', 1, 'Sedareba', 'ramdenit-meti'),
 ('g1-u13-l4@grade1-foundations-v1:equalGroups', 1, 'Sedareba', 'toli-raodenoba'),
 ('g1-u13-l5@grade1-foundations-v1:compare100', 1, 'Sedareba', 'Sedareba100'),
 ('g1-u13-l5@grade1-foundations-v1:orderUpDown', 1, 'Sedareba', 'dalageba'),
 ('g1-u13-l5@grade1-foundations-v1:difference', 1, 'Sedareba', 'ramdenit-meti');
commit;
