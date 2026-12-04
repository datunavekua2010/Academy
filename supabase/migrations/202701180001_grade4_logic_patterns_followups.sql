-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g4-u26-l1@grade4-foundations-v1:g4U17_1', 4, 'g4-logika', 'u17-thought-numbers'),
 ('g4-u26-l1@grade4-foundations-v1:g4U17_2', 4, 'g4-logika', 'u17-minimum-quantity'),
 ('g4-u26-l1@grade4-foundations-v1:g4U17_3', 4, 'g4-logika', 'u17-two-numbers-sum-difference'),
 ('g4-u26-l1@grade4-foundations-v1:g4U17_4', 4, 'g4-logika', 'u17-two-numbers-product-quotient'),
 ('g4-u26-l2@grade4-foundations-v1:g4U17_5', 4, 'g4-logika', 'u17-shape-puzzles'),
 ('g4-u26-l2@grade4-foundations-v1:g4U17_6', 4, 'g4-logika', 'u17-age-problems'),
 ('g4-u26-l2@grade4-foundations-v1:g4U17_7', 4, 'g4-logika', 'u17-time-quantity-problems'),
 ('g4-u26-l2@grade4-foundations-v1:g4U17_8', 4, 'g4-logika', 'u17-finding-differences'),
 ('g4-u26-l2@grade4-foundations-v1:g4U17_9', 4, 'g4-logika', 'u17-segment-problems'),
 ('g4-u26-l3@grade4-foundations-v1:g4U17_10', 4, 'g4-logika', 'u17-scale'),
 ('g4-u26-l3@grade4-foundations-v1:g4U17_11', 4, 'g4-logika', 'u17-graphs'),
 ('g4-u26-l3@grade4-foundations-v1:g4U17_12', 4, 'g4-logika', 'u17-number-ordering'),
 ('g4-u26-l3@grade4-foundations-v1:g4U17_13', 4, 'g4-logika', 'u17-condition-matching'),
 ('g4-u26-l3@grade4-foundations-v1:g4U17_14', 4, 'g4-logika', 'u17-elimination'),
 ('g4-u26-l3@grade4-foundations-v1:g4U17_15', 4, 'g4-logika', 'u17-digit-finding'),
 ('g4-u27-l1@grade4-foundations-v1:g4U18_1', 4, 'g4-kanonzomierebebi', 'u18-number-sequences'),
 ('g4-u27-l1@grade4-foundations-v1:g4U18_2', 4, 'g4-kanonzomierebebi', 'u18-next-element'),
 ('g4-u27-l1@grade4-foundations-v1:g4U18_3', 4, 'g4-kanonzomierebebi', 'u18-number-triangles')
on conflict (lesson_id) do nothing;
commit;
