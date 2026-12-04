-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g3-u14-l3@grade3-foundations-v1:g3Intervals', 3, 'g3-kanonzomiereba-logika', 'u14-interval-problems-color-choices'),
 ('g3-u14-l3@grade3-foundations-v1:g3Elimination', 3, 'g3-kanonzomiereba-logika', 'u14-elimination-logic-grids'),
 ('g3-u14-l3@grade3-foundations-v1:g3BalanceLogic', 3, 'g3-kanonzomiereba-logika', 'u14-balance-scale-reasoning'),
 ('g3-u14-l4@grade3-foundations-v1:g3Conditions', 3, 'g3-kanonzomiereba-logika', 'u14-condition-matching-elimination'),
 ('g3-u14-l4@grade3-foundations-v1:g3SortingLogic', 3, 'g3-kanonzomiereba-logika', 'u14-sorting-largest-smallest'),
 ('g3-u15-l1@grade3-foundations-v1:g3WholeParts', 3, 'g3-wiladebi-shesavali', 'u15-parts-of-a-whole'),
 ('g3-u15-l1@grade3-foundations-v1:g3Halves', 3, 'g3-wiladebi-shesavali', 'u15-equal-parts-halves');
commit;
