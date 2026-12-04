-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g5-u20-l1@grade5-foundations-v1:g5U01_1', 5, 'g5-numbers-place-value', 'u01-01'),
 ('g5-u20-l1@grade5-foundations-v1:g5U01_2', 5, 'g5-numbers-place-value', 'u01-02'),
 ('g5-u20-l1@grade5-foundations-v1:g5U01_3', 5, 'g5-numbers-place-value', 'u01-03'),
 ('g5-u20-l2@grade5-foundations-v1:g5U01_4', 5, 'g5-numbers-place-value', 'u01-04'),
 ('g5-u20-l2@grade5-foundations-v1:g5U01_5', 5, 'g5-numbers-place-value', 'u01-05'),
 ('g5-u20-l2@grade5-foundations-v1:g5U01_6', 5, 'g5-numbers-place-value', 'u01-06'),
 ('g5-u20-l3@grade5-foundations-v1:g5U01_7', 5, 'g5-numbers-place-value', 'u01-07'),
 ('g5-u20-l3@grade5-foundations-v1:g5U01_8', 5, 'g5-numbers-place-value', 'u01-08'),
 ('g5-u20-l3@grade5-foundations-v1:g5U01_9', 5, 'g5-numbers-place-value', 'u01-09'),
 ('g5-u20-l4@grade5-foundations-v1:g5U02_1', 5, 'g5-divisibility', 'u02-01'),
 ('g5-u20-l4@grade5-foundations-v1:g5U02_2', 5, 'g5-divisibility', 'u02-02'),
 ('g5-u20-l4@grade5-foundations-v1:g5U02_3', 5, 'g5-divisibility', 'u02-03'),
 ('g5-u20-l5@grade5-foundations-v1:g5U02_4', 5, 'g5-divisibility', 'u02-04'),
 ('g5-u20-l5@grade5-foundations-v1:g5U02_5', 5, 'g5-divisibility', 'u02-05'),
 ('g5-u20-l5@grade5-foundations-v1:g5U02_6', 5, 'g5-divisibility', 'u02-06'),
 ('g5-u20-l6@grade5-foundations-v1:g5U02_7', 5, 'g5-divisibility', 'u02-07'),
 ('g5-u20-l6@grade5-foundations-v1:g5U02_8', 5, 'g5-divisibility', 'u02-08'),
 ('g5-u20-l6@grade5-foundations-v1:g5U02_9', 5, 'g5-divisibility', 'u02-09')
on conflict (lesson_id) do nothing;
commit;
