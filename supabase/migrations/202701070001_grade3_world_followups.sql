-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g3-u10-l1@grade3-foundations-v1:g3Thermometer', 3, 'g3-gazomva-geometria', 'u10-thermometers-units'),
 ('g3-u10-l1@grade3-foundations-v1:g3ConvertUnits', 3, 'g3-gazomva-geometria', 'u10-converting-units'),
 ('g3-u10-l2@grade3-foundations-v1:g3Ruler', 3, 'g3-gazomva-geometria', 'u10-ruler-applications'),
 ('g3-u10-l2@grade3-foundations-v1:g3FlatSolid', 3, 'g3-gazomva-geometria', 'u10-flat-solid-shapes'),
 ('g3-u10-l3@grade3-foundations-v1:g3ClassifyShapes', 3, 'g3-gazomva-geometria', 'u10-triangle-quadrilateral-classification'),
 ('g3-u10-l3@grade3-foundations-v1:g3SidesVertices', 3, 'g3-gazomva-geometria', 'u10-sides-vertices-edges-faces'),
 ('g3-u10-l4@grade3-foundations-v1:g3Perimeter', 3, 'g3-gazomva-geometria', 'u10-perimeter-calculations'),
 ('g3-u10-l4@grade3-foundations-v1:g3Angles', 3, 'g3-gazomva-geometria', 'u10-angle-classification'),
 ('g3-u10-l5@grade3-foundations-v1:g3Lines', 3, 'g3-gazomva-geometria', 'u10-lines-segments-rays'),
 ('g3-u10-l5@grade3-foundations-v1:g3Polygons', 3, 'g3-gazomva-geometria', 'u10-polygons-shape-filling'),
 ('g3-u11-l1@grade3-foundations-v1:g3MoneyCount', 3, 'g3-fuli', 'u11-counting-tetri-lari'),
 ('g3-u11-l1@grade3-foundations-v1:g3MoneyRound', 3, 'g3-fuli', 'u11-rounding-money'),
 ('g3-u11-l2@grade3-foundations-v1:g3MoneyOps', 3, 'g3-fuli', 'u11-money-operations'),
 ('g3-u11-l2@grade3-foundations-v1:g3Shopping', 3, 'g3-fuli', 'u11-sufficient-funds-shopping'),
 ('g3-u11-l3@grade3-foundations-v1:g3MoneyStory', 3, 'g3-fuli', 'u11-money-word-problems'),
 ('g3-u13-l1@grade3-foundations-v1:g3TimeSequence', 3, 'g3-dro-kalendari', 'u13-time-sequences-comparisons'),
 ('g3-u13-l1@grade3-foundations-v1:g3TimeLine', 3, 'g3-dro-kalendari', 'u13-time-number-lines'),
 ('g3-u13-l1@grade3-foundations-v1:g3Calendar', 3, 'g3-dro-kalendari', 'u13-calendar-unit-relations'),
 ('g3-u13-l2@grade3-foundations-v1:g3Elapsed', 3, 'g3-dro-kalendari', 'u13-elapsed-time-problems'),
 ('g3-u12-l4@grade3-foundations-v1:g3Event', 3, 'g3-monacemebi-albatoba', 'u12-event-types'),
 ('g3-u12-l5@grade3-foundations-v1:g3Combinations', 3, 'g3-monacemebi-albatoba', 'u12-combinations-likelihood');
commit;
