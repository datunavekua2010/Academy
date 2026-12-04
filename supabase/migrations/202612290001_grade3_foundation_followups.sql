-- REVIEW ONLY: student-initiated practice; do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g3-u01-l1@grade3-foundations-v1:g3Parity', 3, 'g3-tvla-mimdevrobebi', 'u02-even-odd'),
 ('g3-u01-l1@grade3-foundations-v1:g3Words', 3, 'g3-ricxvebi100', 'u01-number-words-1000'),
 ('g3-u01-l2@grade3-foundations-v1:g3Place', 3, 'g3-raodenobis-shedareba', 'u06-digit-ranks-place-values'),
 ('g3-u01-l2@grade3-foundations-v1:g3Order', 3, 'g3-ricxvebi100', 'u01-comparing-ordering-1000'),
 ('g3-u01-l3@grade3-foundations-v1:g3Order', 3, 'g3-ricxvebi100', 'u01-comparing-ordering-1000'),
 ('g3-u01-l3@grade3-foundations-v1:g3CompareExpressions', 3, 'g3-ertnishna-moqmedebebi', 'u03-compare-results'),
 ('g3-u01-l4@grade3-foundations-v1:g3Roman', 3, 'g3-ricxvebi100', 'u01-roman-numerals'),
 ('g3-u01-l4@grade3-foundations-v1:g3Chart', 3, 'g3-ricxvebi100', 'u01-hundred-chart'),
 ('g3-u02-l1@grade3-foundations-v1:g3Operations', 3, 'g3-ertnishna-moqmedebebi', 'u03-single-digit-addition'),
 ('g3-u02-l1@grade3-foundations-v1:g3SubOperations', 3, 'g3-ertnishna-moqmedebebi', 'u03-single-digit-subtraction'),
 ('g3-u02-l1@grade3-foundations-v1:g3Consecutive', 3, 'g3-ricxvebi100', 'u01-before-and-after'),
 ('g3-u02-l2@grade3-foundations-v1:g3Mean', 3, 'g3-tvla-mimdevrobebi', 'u02-arithmetic-mean'),
 ('g3-u02-l2@grade3-foundations-v1:g3Parity', 3, 'g3-tvla-mimdevrobebi', 'u02-even-odd'),
 ('g3-u02-l3@grade3-foundations-v1:g3SortParity', 3, 'g3-tvla-mimdevrobebi', 'u02-sorting-even-odd'),
 ('g3-u02-l3@grade3-foundations-v1:g3Order', 3, 'g3-ricxvebi100', 'u01-comparing-ordering-1000'),
 ('g3-u03-l1@grade3-foundations-v1:g3HundredsThousands', 3, 'g3-ertnishna-moqmedebebi', 'u03-hundreds-thousands'),
 ('g3-u03-l2@grade3-foundations-v1:g3ThreeAdd', 3, 'g3-ertnishna-moqmedebebi', 'u03-three-digit-addition'),
 ('g3-u03-l2@grade3-foundations-v1:g3ThreeSub', 3, 'g3-ertnishna-moqmedebebi', 'u03-three-digit-subtraction'),
 ('g3-u03-l3@grade3-foundations-v1:g3FourAdd', 3, 'g3-ertnishna-moqmedebebi', 'u03-four-digit-addition'),
 ('g3-u03-l3@grade3-foundations-v1:g3FourSub', 3, 'g3-ertnishna-moqmedebebi', 'u03-four-digit-subtraction'),
 ('g3-u03-l4@grade3-foundations-v1:g3Table', 3, 'g3-ertnishna-moqmedebebi', 'u03-arithmetic-tables'),
 ('g3-u03-l4@grade3-foundations-v1:g3Equality', 3, 'g3-ertnishna-moqmedebebi', 'u03-multidigit-equalities'),
 ('g3-u03-l5@grade3-foundations-v1:g3WordProblems', 3, 'g3-ertnishna-moqmedebebi', 'u03-multidigit-word-problems'),
 ('g3-u03-l6@grade3-foundations-v1:g3UnknownAdd', 3, 'g3-gantolebebi', 'u08-unknown-addends'),
 ('g3-u03-l6@grade3-foundations-v1:g3UnknownSub', 3, 'g3-gantolebebi', 'u08-unknown-minuends-subtrahends');
commit;
