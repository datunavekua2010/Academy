-- REVIEW ONLY; additive mappings to existing private follow-up mechanism.
-- These are student-requested follow-ups, not teacher assignments or verified lesson evidence.
-- Review migration history and deployment separately; no production application is authorized.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u01-l1@grade1-foundations-v1:position', 1, 'mdebareoba', 'marcxena-marjvena'),
 ('g1-u01-l2@grade1-foundations-v1:relations', 1, 'mdebareoba', 'zeda-qveda'),
 ('g1-u01-l2@grade1-foundations-v1:pictureCounting', 1, 'mdebareoba', 'datvla-suratebidan'),
 ('g1-u01-l3@grade1-foundations-v1:length', 1, 'mdebareoba', 'grZeli-mokle'),
 ('g1-u01-l3@grade1-foundations-v1:height', 1, 'mdebareoba', 'magle-dabali'),
 ('g1-u01-l4@grade1-foundations-v1:weight', 1, 'mdebareoba', 'mZime-msubuqi'),
 ('g1-u01-l4@grade1-foundations-v1:width', 1, 'mdebareoba', 'gansieri-vicki'),
 ('g1-u01-l4@grade1-foundations-v1:allSome', 1, 'mdebareoba', 'yvela-rame'),
 ('g1-u02-l1@grade1-foundations-v1:counting', 1, 'ricxvebi20', 'ricxvebi1-10'),
 ('g1-u02-l2@grade1-foundations-v1:tens', 1, 'ricxvebi20', 'ricxvebi11-20'),
 ('g1-u02-l3@grade1-foundations-v1:ordinal', 1, 'ricxvebi20', 'rigobiti'),
 ('g1-u02-l3@grade1-foundations-v1:beforeAfter', 1, 'ricxvebi20', 'win-nak'),
 ('g1-u02-l4@grade1-foundations-v1:comparison', 1, 'ricxvebi20', 'udidesi-umciresti'),
 ('g1-u02-l4@grade1-foundations-v1:line', 1, 'ricxvebi20', 'ricxviTi-xazi20'),
 ('g1-u02-l5@grade1-foundations-v1:parity', 1, 'ricxvebi20', 'luwi-kenti'),
 ('g1-u02-l6@grade1-foundations-v1:counting', 1, 'ricxvebi20', 'ricxvebi1-10'),
 ('g1-u02-l6@grade1-foundations-v1:tens', 1, 'ricxvebi20', 'ricxvebi11-20'),
 ('g1-u02-l6@grade1-foundations-v1:ordinal', 1, 'ricxvebi20', 'rigobiti'),
 ('g1-u02-l6@grade1-foundations-v1:beforeAfter', 1, 'ricxvebi20', 'win-nak'),
 ('g1-u02-l6@grade1-foundations-v1:comparison', 1, 'ricxvebi20', 'udidesi-umciresti'),
 ('g1-u02-l6@grade1-foundations-v1:line', 1, 'ricxvebi20', 'ricxviTi-xazi20'),
 ('g1-u02-l6@grade1-foundations-v1:parity', 1, 'ricxvebi20', 'luwi-kenti');
commit;
