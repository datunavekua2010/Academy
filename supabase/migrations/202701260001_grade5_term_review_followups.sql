-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g5-u20-l25@grade5-foundations-v1:g5U01_1', 5, 'g5-numbers-place-value', 'u01-01'),
 ('g5-u20-l25@grade5-foundations-v1:g5U03_2', 5, 'g5-add-sub-whole', 'u03-02'),
 ('g5-u20-l25@grade5-foundations-v1:g5U04_2', 5, 'g5-multiplication', 'u04-02'),
 ('g5-u20-l25@grade5-foundations-v1:g5U05_3', 5, 'g5-division', 'u05-03'),
 ('g5-u20-l25@grade5-foundations-v1:g5U02_1', 5, 'g5-divisibility', 'u02-01'),
 ('g5-u20-l25@grade5-foundations-v1:g5U02_2', 5, 'g5-divisibility', 'u02-02'),
 ('g5-u20-l25@grade5-foundations-v1:g5U02_7', 5, 'g5-divisibility', 'u02-07'),
 ('g5-u20-l25@grade5-foundations-v1:g5U07_1', 5, 'g5-fractions-mixed', 'u07-01'),
 ('g5-u20-l25@grade5-foundations-v1:g5U07_3', 5, 'g5-fractions-mixed', 'u07-03'),
 ('g5-u20-l25@grade5-foundations-v1:g5U07_6', 5, 'g5-fractions-mixed', 'u07-06'),
 ('g5-u20-l25@grade5-foundations-v1:g5U07_9', 5, 'g5-fractions-mixed', 'u07-09'),
 ('g5-u20-l25@grade5-foundations-v1:g5U06_1', 5, 'g5-multi-step-speed', 'u06-01'),
 ('g5-u20-l25@grade5-foundations-v1:g5U06_4', 5, 'g5-multi-step-speed', 'u06-04')
on conflict (lesson_id) do nothing;
commit;
