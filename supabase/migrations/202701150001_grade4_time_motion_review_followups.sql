-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g4-u30-l1@grade4-foundations-v1:g4U12_1', 4, 'g4-dro', 'u12-time-sequence'),
 ('g4-u30-l1@grade4-foundations-v1:g4U12_2', 4, 'g4-dro', 'u12-time-unit-conversion'),
 ('g4-u30-l1@grade4-foundations-v1:g4U12_3', 4, 'g4-dro', 'u12-time-operations'),
 ('g4-u30-l1@grade4-foundations-v1:g4U12_4', 4, 'g4-dro', 'u12-elapsed-time'),
 ('g4-u30-l1@grade4-foundations-v1:g4U12_5', 4, 'g4-dro', 'u12-age-problems'),
 ('g4-u30-l1@grade4-foundations-v1:g4U12_6', 4, 'g4-dro', 'u12-work-rate-time'),
 ('g4-u30-l1@grade4-foundations-v1:g4U12_7', 4, 'g4-dro', 'u12-hourly-rate'),
 ('g4-u30-l1@grade4-foundations-v1:g4U13_1', 4, 'g4-sichkare-mandzili', 'u13-distance'),
 ('g4-u30-l1@grade4-foundations-v1:g4U13_2', 4, 'g4-sichkare-mandzili', 'u13-duration'),
 ('g4-u30-l1@grade4-foundations-v1:g4U13_3', 4, 'g4-sichkare-mandzili', 'u13-speed'),
 ('g4-u30-l1@grade4-foundations-v1:g4U13_4', 4, 'g4-sichkare-mandzili', 'u13-speed-time-distance'),
 ('g4-u30-l1@grade4-foundations-v1:g4U14_1', 4, 'g4-albatoba', 'u14-event-likelihood'),
 ('g4-u30-l1@grade4-foundations-v1:g4U14_2', 4, 'g4-albatoba', 'u14-outcomes'),
 ('g4-u30-l1@grade4-foundations-v1:g4U14_3', 4, 'g4-albatoba', 'u14-most-likely'),
 ('g4-u30-l1@grade4-foundations-v1:g4U14_4', 4, 'g4-albatoba', 'u14-combinations'),
 ('g4-u30-l1@grade4-foundations-v1:g4U14_5', 4, 'g4-albatoba', 'u14-probability-changes')
on conflict (lesson_id) do nothing;
commit;
