-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g3-u14-l1@grade3-foundations-v1:g3LogicSequence', 3, 'g3-kanonzomiereba-logika', 'u14-number-sequences-triangles'),
 ('g3-u14-l1@grade3-foundations-v1:g3IllustratedPatterns', 3, 'g3-kanonzomiereba-logika', 'u14-illustrated-patterns'),
 ('g3-u14-l2@grade3-foundations-v1:g3GuessNumber', 3, 'g3-kanonzomiereba-logika', 'u14-thought-of-numbers-guessing'),
 ('g3-u14-l2@grade3-foundations-v1:g3AgeCode', 3, 'g3-kanonzomiereba-logika', 'u14-age-problems-word-coding'),
 ('g3-u15-l2@grade3-foundations-v1:g3ThirdsQuarters', 3, 'g3-wiladebi-shesavali', 'u15-thirds-and-quarters'),
 ('g3-u16-l1@grade3-foundations-v1:g3ThirdsQuarters', 3, 'g3-wiladebi-shesavali', 'u15-thirds-and-quarters'),
 ('g3-u16-l2@grade3-foundations-v1:g3ThirdsQuarters', 3, 'g3-wiladebi-shesavali', 'u15-thirds-and-quarters'),
 ('g3-u16-l3@grade3-foundations-v1:g3ThirdsQuarters', 3, 'g3-wiladebi-shesavali', 'u15-thirds-and-quarters'),
 ('g3-u16-l4@grade3-foundations-v1:g3ThirdsQuarters', 3, 'g3-wiladebi-shesavali', 'u15-thirds-and-quarters'),
 ('g3-u16-l5@grade3-foundations-v1:g3Ordinal', 3, 'g3-ricxvebi100', 'u01-ordinal-numbers'),
 ('g3-u16-l6@grade3-foundations-v1:g3SkipCount', 3, 'g3-tvla-mimdevrobebi', 'u02-skip-counting'),
 ('g3-u16-l7@grade3-foundations-v1:g3CountTables', 3, 'g3-tvla-mimdevrobebi', 'u02-counting-tables'),
 ('g3-u16-l8@grade3-foundations-v1:g3DoubleHalf', 3, 'g3-ertnishna-moqmedebebi', 'u03-doubling-halving'),
 ('g3-u16-l9@grade3-foundations-v1:g3MoveLine', 3, 'g3-tvla-mimdevrobebi', 'u02-number-line-movement'),
 ('g3-u16-l10@grade3-foundations-v1:g3AddMany', 3, 'g3-ertnishna-moqmedebebi', 'u03-adding-four-or-more'),
 ('g3-u16-l11@grade3-foundations-v1:g3Shopping', 3, 'g3-fuli', 'u11-sufficient-funds-shopping'),
 ('g3-u16-l12@grade3-foundations-v1:g3Calendar', 3, 'g3-dro-kalendari', 'u13-calendar-unit-relations'),
 ('g3-u16-l13@grade3-foundations-v1:g3Perimeter', 3, 'g3-gazomva-geometria', 'u10-perimeter-calculations'),
 ('g3-u16-l14@grade3-foundations-v1:g3Polygons', 3, 'g3-gazomva-geometria', 'u10-polygons-shape-filling'),
 ('g3-u16-l15@grade3-foundations-v1:g3Diagrams', 3, 'g3-monacemebi-albatoba', 'u12-diagrams-pictograms-dotplots'),
 ('g3-u16-l16@grade3-foundations-v1:g3Combinations', 3, 'g3-monacemebi-albatoba', 'u12-combinations-likelihood');
commit;
