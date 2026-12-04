-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u03-l1@grade1-foundations-v1:addMeaning', 1, 'Sekreba', 'ra-aris-Sekreba'),
 ('g1-u03-l1@grade1-foundations-v1:addWays', 1, 'Sekreba', 'raodenobis-gzebi'),
 ('g1-u03-l1@grade1-foundations-v1:addMissing', 1, 'Sekreba', 'uknobi-SeSveTi'),
 ('g1-u04-l1@grade1-foundations-v1:addLine', 1, 'Sekreba', 'ricxviT-xazze'),
 ('g1-u04-l1@grade1-foundations-v1:subLine', 1, 'Gamokleba', 'xazze-gamokleba'),
 ('g1-u04-l1@grade1-foundations-v1:add20', 1, 'Sekreba', 'cxrili-20'),
 ('g1-u05-l1@grade1-foundations-v1:equalParts', 1, 'toli-nawilebi', 'toli-nawilebi-2'),
 ('g1-u06-l1@grade1-foundations-v1:measureLength', 1, 'mdebareoba', 'sigrzis-gazomva'),
 ('g1-u07-l1@grade1-foundations-v1:timeClock', 1, 'dro', 'saatis-wakitxva'),
 ('g1-u08-l1@grade1-foundations-v1:geometryFlat', 1, 'geometria', 'brtyeli-formebi'),
 ('g1-u08-l1@grade1-foundations-v1:geometrySides', 1, 'geometria', 'gverdebi-kutxebi'),
 ('g1-u09-l1@grade1-foundations-v1:logicBalance', 1, 'logikuri-azrovneba', 'sascori'),
 ('g1-u09-l1@grade1-foundations-v1:addTruth', 1, 'Sekreba', 'martalia-tu-ara');
commit;
