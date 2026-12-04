-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g4-u19-l1@grade4-foundations-v1:g4U11_9', 4, 'g4-geometria', 'u11-circles'),
 ('g4-u19-l1@grade4-foundations-v1:g4U11_10', 4, 'g4-geometria', 'u11-radius-diameter'),
 ('g4-u19-l2@grade4-foundations-v1:g4U11_11', 4, 'g4-geometria', 'u11-perimeter'),
 ('g4-u19-l2@grade4-foundations-v1:g4U11_12', 4, 'g4-geometria', 'u11-area'),
 ('g4-u19-l2@grade4-foundations-v1:g4U11_13', 4, 'g4-geometria', 'u11-perimeter-area-relation'),
 ('g4-u19-l2@grade4-foundations-v1:g4U11_14', 4, 'g4-geometria', 'u11-solid-figures'),
 ('g4-u19-l3@grade4-foundations-v1:g4U11_15', 4, 'g4-geometria', 'u11-quadrilateral-classification'),
 ('g4-u19-l3@grade4-foundations-v1:g4U11_16', 4, 'g4-geometria', 'u11-shape-completion'),
 ('g4-u19-l3@grade4-foundations-v1:g4U11_17', 4, 'g4-geometria', 'u11-area-square-units'),
 ('g4-u19-l4@grade4-foundations-v1:g4U11_18', 4, 'g4-geometria', 'u11-triangle-classification'),
 ('g4-u19-l4@grade4-foundations-v1:g4U11_19', 4, 'g4-geometria', 'u11-equal-areas'),
 ('g4-u19-l4@grade4-foundations-v1:g4U11_20', 4, 'g4-geometria', 'u11-shape-partitioning')
on conflict (lesson_id) do nothing;
commit;
