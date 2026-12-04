-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g7-u02-l1@grade7-foundations-v1:g7U05_2',7,'g7-powers-roots','u05-02'),
 ('g7-u02-l2@grade7-foundations-v1:g7U05_2',7,'g7-powers-roots','u05-02'),
 ('g7-u04-l2@grade7-foundations-v1:g7U07_7',7,'g7-equations','u07-07'),
 ('g7-u04-l3@grade7-foundations-v1:g7U07_7',7,'g7-equations','u07-07'),
 ('g7-u04-l4@grade7-foundations-v1:g7U07_7',7,'g7-equations','u07-07'),
 ('g7-u07-l2@grade7-foundations-v1:g7U09_2',7,'g7-multistep','u09-02'),
 ('g7-u07-l3@grade7-foundations-v1:g7U09_2',7,'g7-multistep','u09-02'),
 ('g7-u07-l4@grade7-foundations-v1:g7U09_2',7,'g7-multistep','u09-02'),
 ('g7-u11-l1@grade7-foundations-v1:g7U12_4',7,'g7-probability','u12-04'),
 ('g7-u12-l3@grade7-foundations-v1:g7U12_8',7,'g7-probability','u12-08'),
 ('g7-u13-l2@grade7-foundations-v1:g7U12_8',7,'g7-probability','u12-08'),
 ('g7-u15-l2@grade7-foundations-v1:g7U09_2',7,'g7-multistep','u09-02'),
 ('g7-u16-l4@grade7-foundations-v1:g7U08_7',7,'g7-proportion-percent','u08-07'),
 ('g7-u17-l1@grade7-foundations-v1:g7U09_3',7,'g7-multistep','u09-03'),
 ('g7-u18-l3@grade7-foundations-v1:g7U11_1',7,'g7-data','u11-01')
on conflict (lesson_id) do update set grade=excluded.grade, topic_id=excluded.topic_id, subtopic_id=excluded.subtopic_id;
commit;
