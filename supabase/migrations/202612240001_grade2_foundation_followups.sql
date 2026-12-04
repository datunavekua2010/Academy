-- REVIEW ONLY: student-initiated practice; do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g2-u01-l1@grade2-foundations-v1:g2Chart', 2, 'g2-ricxvebi100', 'u01-hundred-chart'),
 ('g2-u01-l1@grade2-foundations-v1:g2Words', 2, 'g2-ricxvebi100', 'u01-numbers-in-words'),
 ('g2-u01-l2@grade2-foundations-v1:g2Ordinal', 2, 'g2-ricxvebi100', 'u01-ordinal-numbers'),
 ('g2-u01-l2@grade2-foundations-v1:g2Place', 2, 'g2-ricxvebi100', 'u01-tens-and-ones'),
 ('g2-u01-l3@grade2-foundations-v1:g2Neighbor', 2, 'g2-ricxvebi100', 'u01-before-and-after'),
 ('g2-u01-l3@grade2-foundations-v1:g2Line', 2, 'g2-ricxvebi100', 'u01-number-line-100'),
 ('g2-u01-l4@grade2-foundations-v1:g2Extremes', 2, 'g2-ricxvebi100', 'u01-largest-and-smallest'),
 ('g2-u01-l4@grade2-foundations-v1:g2Roman', 2, 'g2-ricxvebi100', 'u01-roman-numerals'),
 ('g2-u02-l1@grade2-foundations-v1:g2Parity', 2, 'g2-datvla-mimdevroba', 'u02-even-and-odd'),
 ('g2-u02-l1@grade2-foundations-v1:g2Objects', 2, 'g2-datvla-mimdevroba', 'u02-counting-objects'),
 ('g2-u02-l1@grade2-foundations-v1:g2Steps', 2, 'g2-datvla-mimdevroba', 'u02-counting-with-steps'),
 ('g2-u02-l2@grade2-foundations-v1:g2Tables', 2, 'g2-datvla-mimdevroba', 'u02-counting-with-tables'),
 ('g2-u02-l2@grade2-foundations-v1:g2Sequence', 2, 'g2-datvla-mimdevroba', 'u02-number-sequences'),
 ('g2-u02-l3@grade2-foundations-v1:g2Movement', 2, 'g2-datvla-mimdevroba', 'u02-moves-on-number-line'),
 ('g2-u02-l3@grade2-foundations-v1:g2ParitySort', 2, 'g2-datvla-mimdevroba', 'u02-sorting-even-odd'),
 ('g2-u03-l1@grade2-foundations-v1:g2Single', 2, 'g2-ertnishna-moqmedebebi', 'u03-single-digit-add-sub'),
 ('g2-u03-l1@grade2-foundations-v1:g2Double', 2, 'g2-ertnishna-moqmedebebi', 'u03-doubling-and-halving'),
 ('g2-u03-l2@grade2-foundations-v1:g2Addition', 2, 'g2-ertnishna-moqmedebebi', 'u03-adding-to-20-pictures'),
 ('g2-u03-l2@grade2-foundations-v1:g2Subtract', 2, 'g2-ertnishna-moqmedebebi', 'u03-subtracting-to-20-pictures'),
 ('g2-u03-l3@grade2-foundations-v1:g2Zero', 2, 'g2-ertnishna-moqmedebebi', 'u03-adding-subtracting-zero'),
 ('g2-u03-l3@grade2-foundations-v1:g2Missing', 2, 'g2-ertnishna-moqmedebebi', 'u03-missing-digit'),
 ('g2-u03-l3@grade2-foundations-v1:g2Truth', 2, 'g2-ertnishna-moqmedebebi', 'u03-true-or-false'),
 ('g2-u03-l4@grade2-foundations-v1:g2Three', 2, 'g2-ertnishna-moqmedebebi', 'u03-adding-three-digits'),
 ('g2-u03-l4@grade2-foundations-v1:g2Four', 2, 'g2-ertnishna-moqmedebebi', 'u03-adding-four-or-more');
commit;
