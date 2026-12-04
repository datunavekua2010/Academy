-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g4-u22-l1@grade4-foundations-v1:g4U13_1', 4, 'g4-sichkare-mandzili', 'u13-distance'),
 ('g4-u22-l1@grade4-foundations-v1:g4U13_2', 4, 'g4-sichkare-mandzili', 'u13-duration'),
 ('g4-u22-l1@grade4-foundations-v1:g4U13_3', 4, 'g4-sichkare-mandzili', 'u13-speed'),
 ('g4-u22-l1@grade4-foundations-v1:g4U13_4', 4, 'g4-sichkare-mandzili', 'u13-speed-time-distance'),
 ('g4-u23-l1@grade4-foundations-v1:g4U14_1', 4, 'g4-albatoba', 'u14-event-likelihood'),
 ('g4-u23-l1@grade4-foundations-v1:g4U14_2', 4, 'g4-albatoba', 'u14-outcomes'),
 ('g4-u23-l1@grade4-foundations-v1:g4U14_3', 4, 'g4-albatoba', 'u14-most-likely'),
 ('g4-u23-l1@grade4-foundations-v1:g4U14_4', 4, 'g4-albatoba', 'u14-combinations'),
 ('g4-u23-l1@grade4-foundations-v1:g4U14_5', 4, 'g4-albatoba', 'u14-probability-changes')
on conflict (lesson_id) do nothing;
commit;
