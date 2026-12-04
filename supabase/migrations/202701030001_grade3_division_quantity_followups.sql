-- REVIEW ONLY: student-initiated follow-ups; do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g3-u05-l1@grade3-foundations-v1:g3Div15', 3, 'g3-gayofa', 'u05-facts-1-to-5'),
 ('g3-u05-l1@grade3-foundations-v1:g3Div610', 3, 'g3-gayofa', 'u05-facts-6-to-10'),
 ('g3-u05-l1@grade3-foundations-v1:g3Div10', 3, 'g3-gayofa', 'u05-division-within-10'),
 ('g3-u05-l2@grade3-foundations-v1:g3RoundDiv', 3, 'g3-gayofa', 'u05-round-numbers'),
 ('g3-u05-l2@grade3-foundations-v1:g3UnknownDiv', 3, 'g3-gayofa', 'u05-unknown-dividends-divisors'),
 ('g3-u05-l3@grade3-foundations-v1:g3DivTable', 3, 'g3-gayofa', 'u05-division-tables'),
 ('g3-u05-l3@grade3-foundations-v1:g3DivStories', 3, 'g3-gayofa', 'u05-word-problems-division'),
 ('g3-u06-l1@grade3-foundations-v1:g3Place', 3, 'g3-raodenobis-shedareba', 'u06-digit-ranks-place-values'),
 ('g3-u06-l1@grade3-foundations-v1:g3Correspond', 3, 'g3-raodenobis-shedareba', 'u06-corresponding-numbers-samples'),
 ('g3-u06-l2@grade3-foundations-v1:g3SampleMul', 3, 'g3-raodenobis-shedareba', 'u06-multiplying-by-samples'),
 ('g3-u06-l2@grade3-foundations-v1:g3Structural', 3, 'g3-raodenobis-shedareba', 'u06-comparing-sums-without-addition'),
 ('g3-u06-l3@grade3-foundations-v1:g3Equalize', 3, 'g3-raodenobis-shedareba', 'u06-equalizing-quantities'),
 ('g3-u06-l3@grade3-foundations-v1:g3Quantity', 3, 'g3-raodenobis-shedareba', 'u06-object-quantity-analysis');
commit;
