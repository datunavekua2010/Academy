-- REVIEW ONLY: do not apply without approval.
begin;
alter table academy_private.lesson_practice_mappings drop constraint lesson_practice_mappings_grade_check;
alter table academy_private.lesson_practice_mappings add constraint lesson_practice_mappings_grade_check check(grade between 1 and 9);
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g9-u01-l1',9,'g9-real-numbers-and-number-systems','u01-01'),
 ('g9-u01-l2',9,'g9-real-numbers-and-number-systems','u01-02'),
 ('g9-u01-l3',9,'g9-real-numbers-and-number-systems','u01-03'),
 ('g9-u01-l4',9,'g9-real-numbers-and-number-systems','u01-04'),
 ('g9-u01-l5',9,'g9-real-numbers-and-number-systems','u01-05'),
 ('g9-u01-l6',9,'g9-real-numbers-and-number-systems','u01-06'),
 ('g9-u01-l7',9,'g9-real-numbers-and-number-systems','u01-07'),
 ('g9-u01-l8',9,'g9-real-numbers-and-number-systems','u01-08'),
 ('g9-u01-l9',9,'g9-real-numbers-and-number-systems','u01-09'),
 ('g9-u01-l10',9,'g9-real-numbers-and-number-systems','u01-10'),
 ('g9-u02-l1',9,'g9-powers-roots-and-scientific-notation','u02-01'),
 ('g9-u02-l2',9,'g9-powers-roots-and-scientific-notation','u02-02'),
 ('g9-u02-l3',9,'g9-powers-roots-and-scientific-notation','u02-03'),
 ('g9-u02-l4',9,'g9-powers-roots-and-scientific-notation','u02-04'),
 ('g9-u02-l5',9,'g9-powers-roots-and-scientific-notation','u02-05'),
 ('g9-u02-l6',9,'g9-powers-roots-and-scientific-notation','u02-06'),
 ('g9-u02-l7',9,'g9-powers-roots-and-scientific-notation','u02-07'),
 ('g9-u02-l8',9,'g9-powers-roots-and-scientific-notation','u02-08'),
 ('g9-u02-l9',9,'g9-powers-roots-and-scientific-notation','u02-09'),
 ('g9-u02-l10',9,'g9-powers-roots-and-scientific-notation','u02-10')
on conflict (lesson_id) do update set grade=excluded.grade, topic_id=excluded.topic_id, subtopic_id=excluded.subtopic_id;
commit;
