-- REVIEW ONLY: student-initiated follow-ups; do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g3-u04-l1@grade3-foundations-v1:g3Mul05', 3, 'g3-gamravleba', 'u04-facts-0-to-5'),
 ('g3-u04-l2@grade3-foundations-v1:g3Mul610', 3, 'g3-gamravleba', 'u04-facts-6-to-10'),
 ('g3-u04-l2@grade3-foundations-v1:g3MulFull', 3, 'g3-gamravleba', 'u04-full-table'),
 ('g3-u04-l3@grade3-foundations-v1:g3Factor', 3, 'g3-gamravleba', 'u04-unknown-factors'),
 ('g3-u04-l3@grade3-foundations-v1:g3RoundMul', 3, 'g3-gamravleba', 'u04-round-numbers'),
 ('g3-u04-l4@grade3-foundations-v1:g3Product', 3, 'g3-gamravleba', 'u04-single-digit-products'),
 ('g3-u04-l4@grade3-foundations-v1:g3Array', 3, 'g3-gamravleba', 'u04-rectangular-tables'),
 ('g3-u04-l5@grade3-foundations-v1:g3Repeated', 3, 'g3-gamravleba', 'u04-addition-multiplication-relation'),
 ('g3-u04-l5@grade3-foundations-v1:g3EqualFactors', 3, 'g3-gamravleba', 'u04-multiplying-same-number'),
 ('g3-u04-l6@grade3-foundations-v1:g3HundredMul', 3, 'g3-gamravleba', 'u04-tens-hundreds-multiplication'),
 ('g3-u04-l6@grade3-foundations-v1:g3MulTable', 3, 'g3-gamravleba', 'u04-table-filling');
commit;
