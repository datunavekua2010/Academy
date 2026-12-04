-- REVIEW ONLY. Student-initiated follow-ups; do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u14-l3@grade1-foundations-v1:addMeaning',1,'Sekreba','ra-aris-Sekreba'),
 ('g1-u14-l3@grade1-foundations-v1:addWays',1,'Sekreba','raodenobis-gzebi'),
 ('g1-u14-l3@grade1-foundations-v1:addMissing',1,'Sekreba','uknobi-SeSveTi'),
 ('g1-u14-l4@grade1-foundations-v1:addWays',1,'Sekreba','raodenobis-gzebi'),
 ('g1-u14-l4@grade1-foundations-v1:addMissing',1,'Sekreba','uknobi-SeSveTi'),
 ('g1-u14-l4@grade1-foundations-v1:add20',1,'Sekreba','cxrili-20');
commit;
