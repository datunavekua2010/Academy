-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g5-u20-l16@grade5-foundations-v1:g5U05_7', 5, 'g5-division', 'u05-07'),
 ('g5-u20-l16@grade5-foundations-v1:g5U05_8', 5, 'g5-division', 'u05-08'),
 ('g5-u20-l16@grade5-foundations-v1:g5U06_1', 5, 'g5-multi-step-speed', 'u06-01'),
 ('g5-u20-l17@grade5-foundations-v1:g5U06_2', 5, 'g5-multi-step-speed', 'u06-02'),
 ('g5-u20-l17@grade5-foundations-v1:g5U06_3', 5, 'g5-multi-step-speed', 'u06-03'),
 ('g5-u20-l17@grade5-foundations-v1:g5U06_4', 5, 'g5-multi-step-speed', 'u06-04'),
 ('g5-u20-l18@grade5-foundations-v1:g5U06_5', 5, 'g5-multi-step-speed', 'u06-05'),
 ('g5-u20-l18@grade5-foundations-v1:g5U06_6', 5, 'g5-multi-step-speed', 'u06-06'),
 ('g5-u20-l19@grade5-foundations-v1:g5U05_1', 5, 'g5-division', 'u05-01'),
 ('g5-u20-l19@grade5-foundations-v1:g5U05_2', 5, 'g5-division', 'u05-02'),
 ('g5-u20-l19@grade5-foundations-v1:g5U05_3', 5, 'g5-division', 'u05-03'),
 ('g5-u20-l19@grade5-foundations-v1:g5U05_4', 5, 'g5-division', 'u05-04'),
 ('g5-u20-l19@grade5-foundations-v1:g5U05_5', 5, 'g5-division', 'u05-05'),
 ('g5-u20-l19@grade5-foundations-v1:g5U05_6', 5, 'g5-division', 'u05-06'),
 ('g5-u20-l19@grade5-foundations-v1:g5U05_7', 5, 'g5-division', 'u05-07'),
 ('g5-u20-l19@grade5-foundations-v1:g5U05_8', 5, 'g5-division', 'u05-08'),
 ('g5-u20-l19@grade5-foundations-v1:g5U06_1', 5, 'g5-multi-step-speed', 'u06-01'),
 ('g5-u20-l19@grade5-foundations-v1:g5U06_2', 5, 'g5-multi-step-speed', 'u06-02'),
 ('g5-u20-l19@grade5-foundations-v1:g5U06_3', 5, 'g5-multi-step-speed', 'u06-03'),
 ('g5-u20-l19@grade5-foundations-v1:g5U06_4', 5, 'g5-multi-step-speed', 'u06-04'),
 ('g5-u20-l19@grade5-foundations-v1:g5U06_5', 5, 'g5-multi-step-speed', 'u06-05'),
 ('g5-u20-l19@grade5-foundations-v1:g5U06_6', 5, 'g5-multi-step-speed', 'u06-06')
on conflict (lesson_id) do nothing;
commit;
