-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g5-u20-l43@grade5-foundations-v1:g5U13_3', 5, 'g5-measurement-scale', 'u13-03'),
 ('g5-u20-l43@grade5-foundations-v1:g5U13_4', 5, 'g5-measurement-scale', 'u13-04'),
 ('g5-u20-l43@grade5-foundations-v1:g5U13_5', 5, 'g5-measurement-scale', 'u13-05'),
 ('g5-u20-l44@grade5-foundations-v1:g5U13_6', 5, 'g5-measurement-scale', 'u13-06'),
 ('g5-u20-l44@grade5-foundations-v1:g5U13_7', 5, 'g5-measurement-scale', 'u13-07'),
 ('g5-u20-l44@grade5-foundations-v1:g5U13_8', 5, 'g5-measurement-scale', 'u13-08')
on conflict (lesson_id) do nothing;
commit;
