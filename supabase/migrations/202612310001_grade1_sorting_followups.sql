-- REVIEW ONLY. Student-initiated practice; do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u10-l1@grade1-foundations-v1:sortAttributes', 1, 'logikuri-azrovneba', 'dajgufeba-nishnebit'),
 ('g1-u10-l2@grade1-foundations-v1:pictureCharts', 1, 'logikuri-azrovneba', 'suratebiani-cxrilebi'),
 ('g1-u21-l1@grade1-foundations-v1:geometryFlat', 1, 'geometria', 'brtyeli-formebi'),
 ('g1-u21-l1@grade1-foundations-v1:geometrySolid', 1, 'geometria', 'moculobiti-formebi');
commit;
