-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g5-u20-l20@grade5-foundations-v1:g5U07_1', 5, 'g5-fractions-mixed', 'u07-01'),
 ('g5-u20-l20@grade5-foundations-v1:g5U07_2', 5, 'g5-fractions-mixed', 'u07-02'),
 ('g5-u20-l20@grade5-foundations-v1:g5U07_3', 5, 'g5-fractions-mixed', 'u07-03'),
 ('g5-u20-l21@grade5-foundations-v1:g5U07_4', 5, 'g5-fractions-mixed', 'u07-04'),
 ('g5-u20-l21@grade5-foundations-v1:g5U07_5', 5, 'g5-fractions-mixed', 'u07-05'),
 ('g5-u20-l21@grade5-foundations-v1:g5U07_6', 5, 'g5-fractions-mixed', 'u07-06'),
 ('g5-u20-l22@grade5-foundations-v1:g5U07_7', 5, 'g5-fractions-mixed', 'u07-07'),
 ('g5-u20-l22@grade5-foundations-v1:g5U07_8', 5, 'g5-fractions-mixed', 'u07-08'),
 ('g5-u20-l22@grade5-foundations-v1:g5U07_9', 5, 'g5-fractions-mixed', 'u07-09'),
 ('g5-u20-l23@grade5-foundations-v1:g5U07_10', 5, 'g5-fractions-mixed', 'u07-10'),
 ('g5-u20-l23@grade5-foundations-v1:g5U07_11', 5, 'g5-fractions-mixed', 'u07-11'),
 ('g5-u20-l23@grade5-foundations-v1:g5U07_12', 5, 'g5-fractions-mixed', 'u07-12'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_1', 5, 'g5-fractions-mixed', 'u07-01'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_2', 5, 'g5-fractions-mixed', 'u07-02'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_3', 5, 'g5-fractions-mixed', 'u07-03'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_4', 5, 'g5-fractions-mixed', 'u07-04'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_5', 5, 'g5-fractions-mixed', 'u07-05'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_6', 5, 'g5-fractions-mixed', 'u07-06'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_7', 5, 'g5-fractions-mixed', 'u07-07'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_8', 5, 'g5-fractions-mixed', 'u07-08'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_9', 5, 'g5-fractions-mixed', 'u07-09'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_10', 5, 'g5-fractions-mixed', 'u07-10'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_11', 5, 'g5-fractions-mixed', 'u07-11'),
 ('g5-u20-l24@grade5-foundations-v1:g5U07_12', 5, 'g5-fractions-mixed', 'u07-12')
on conflict (lesson_id) do nothing;
commit;
