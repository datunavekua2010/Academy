-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g3-u07-l1@grade3-foundations-v1:g3Terms', 3, 'g3-mravalmoqmedebiani', 'u07-terms-missing-steps'),
 ('g3-u07-l1@grade3-foundations-v1:g3Brackets', 3, 'g3-mravalmoqmedebiani', 'u07-multistep-brackets'),
 ('g3-u07-l2@grade3-foundations-v1:g3CompareSumsProducts', 3, 'g3-mravalmoqmedebiani', 'u07-comparing-sums-products'),
 ('g3-u07-l2@grade3-foundations-v1:g3CompareDiffQuot', 3, 'g3-mravalmoqmedebiani', 'u07-comparing-differences-quotients'),
 ('g3-u07-l3@grade3-foundations-v1:g3Scale', 3, 'g3-mravalmoqmedebiani', 'u07-scale-comparisons'),
 ('g3-u07-l3@grade3-foundations-v1:g3Distance', 3, 'g3-mravalmoqmedebiani', 'u07-distance-quantity'),
 ('g3-u07-l4@grade3-foundations-v1:g3SortOps', 3, 'g3-mravalmoqmedebiani', 'u07-sorting-operations'),
 ('g3-u08-l1@grade3-foundations-v1:g3UnknownAdd', 3, 'g3-gantolebebi', 'u08-unknown-addends'),
 ('g3-u08-l1@grade3-foundations-v1:g3UnknownSub', 3, 'g3-gantolebebi', 'u08-unknown-minuends-subtrahends'),
 ('g3-u08-l2@grade3-foundations-v1:g3EquationFactor', 3, 'g3-gantolebebi', 'u08-unknown-factors'),
 ('g3-u08-l2@grade3-foundations-v1:g3EquationDivision', 3, 'g3-gantolebebi', 'u08-unknown-dividends-divisors'),
 ('g3-u09-l1@grade3-foundations-v1:g3Rounding', 3, 'g3-damrgvaleba', 'u09-rounding-tens-hundreds-thousands'),
 ('g3-u09-l2@grade3-foundations-v1:g3RoundingStory', 3, 'g3-damrgvaleba', 'u09-word-problems-rounding'),
 ('g3-u09-l2@grade3-foundations-v1:g3Estimate', 3, 'g3-damrgvaleba', 'u09-approximate-operations'),
 ('g3-u12-l1@grade3-foundations-v1:g3Gather', 3, 'g3-monacemebi-albatoba', 'u12-gathering-grouping-data'),
 ('g3-u12-l2@grade3-foundations-v1:g3Diagrams', 3, 'g3-monacemebi-albatoba', 'u12-diagrams-pictograms-dotplots'),
 ('g3-u12-l3@grade3-foundations-v1:g3Venn', 3, 'g3-monacemebi-albatoba', 'u12-venn-diagrams-redundant-data'),
 ('g3-u12-l3@grade3-foundations-v1:g3Tables', 3, 'g3-monacemebi-albatoba', 'u12-table-data-comparison');
commit;
