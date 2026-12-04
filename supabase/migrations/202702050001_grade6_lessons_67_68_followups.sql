-- REVIEW ONLY: do not apply without approval. Uses existing U14/U15 practice banks.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g6-u20-l67@grade6-foundations-v1:g6U15_1',6,'g6-statistics','u15-01'),
 ('g6-u20-l67@grade6-foundations-v1:g6U15_3',6,'g6-statistics','u15-03'),
 ('g6-u20-l67@grade6-foundations-v1:g6U15_5',6,'g6-statistics','u15-05'),
 ('g6-u20-l68@grade6-foundations-v1:g6U14_1',6,'g6-patterns-chance','u14-01'),
 ('g6-u20-l68@grade6-foundations-v1:g6U14_3',6,'g6-patterns-chance','u14-03'),
 ('g6-u20-l68@grade6-foundations-v1:g6U14_4',6,'g6-patterns-chance','u14-04'),
 ('g6-u20-l69@grade6-foundations-v1:g6U15_1',6,'g6-statistics','u15-01'),
 ('g6-u20-l69@grade6-foundations-v1:g6U15_3',6,'g6-statistics','u15-03'),
 ('g6-u20-l69@grade6-foundations-v1:g6U15_5',6,'g6-statistics','u15-05'),
 ('g6-u20-l69@grade6-foundations-v1:g6U14_1',6,'g6-patterns-chance','u14-01'),
 ('g6-u20-l69@grade6-foundations-v1:g6U14_3',6,'g6-patterns-chance','u14-03'),
 ('g6-u20-l69@grade6-foundations-v1:g6U14_4',6,'g6-patterns-chance','u14-04')
on conflict (lesson_id) do update set grade=excluded.grade, topic_id=excluded.topic_id, subtopic_id=excluded.subtopic_id;
commit;
