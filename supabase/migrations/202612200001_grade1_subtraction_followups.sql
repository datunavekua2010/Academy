-- REVIEW ONLY: student-initiated practice, not teacher homework. Do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u16-l1@grade1-foundations-v1:subMeaning', 1, 'Gamokleba', 'ra-aris-Gamokleba'),
 ('g1-u16-l1@grade1-foundations-v1:subPictures', 1, 'Gamokleba', 'SuratiT-10-gamokleba'),
 ('g1-u16-l2@grade1-foundations-v1:subStories', 1, 'Gamokleba', 'teqsti-gamokleba'),
 ('g1-u16-l2@grade1-foundations-v1:subLine', 1, 'Gamokleba', 'xazze-gamokleba'),
 ('g1-u16-l3@grade1-foundations-v1:subZeroHalf', 1, 'Gamokleba', 'nuli-taviT-gamokleba'),
 ('g1-u16-l3@grade1-foundations-v1:sub20', 1, 'Gamokleba', 'cxrili-20-gamokleba'),
 ('g1-u16-l4@grade1-foundations-v1:subMissing', 1, 'Gamokleba', 'uknobi-ricxvi'),
 ('g1-u16-l4@grade1-foundations-v1:subTruth', 1, 'Gamokleba', 'martalia-tu-ara-gamokleba'),
 ('g1-u16-l5@grade1-foundations-v1:subWays', 1, 'Gamokleba', 'gamoakeli-raodenoba'),
 ('g1-u16-l5@grade1-foundations-v1:subFewer', 1, 'Gamokleba', 'ramdenit-naklebi'),
 ('g1-u16-l6@grade1-foundations-v1:subChoose', 1, 'Gamokleba', 'Cevrebi-arCevani'),
 ('g1-u16-l6@grade1-foundations-v1:subTable', 1, 'Gamokleba', 'gamokleba-cxrili-Sevseba'),
 ('g1-u17-l1@grade1-foundations-v1:tensAdd', 1, 'ateulebi-orcifra', 'ateulebi-ateulebi'),
 ('g1-u17-l1@grade1-foundations-v1:tensSubtract', 1, 'ateulebi-orcifra', 'ateulebis-gamokleba'),
 ('g1-u17-l2@grade1-foundations-v1:addOnes', 1, 'ateulebi-orcifra', 'orcifra-ertcifra'),
 ('g1-u17-l2@grade1-foundations-v1:addRegroup', 1, 'ateulebi-orcifra', 'gadajgufebiT'),
 ('g1-u17-l3@grade1-foundations-v1:subOnes', 1, 'ateulebi-orcifra', 'esveTis-chamowerTa'),
 ('g1-u17-l3@grade1-foundations-v1:subDigit', 1, 'ateulebi-orcifra', 'nulidan-9-mde'),
 ('g1-u17-l4@grade1-foundations-v1:tens100', 1, 'ateulebi-orcifra', 'aszeulSi'),
 ('g1-u17-l4@grade1-foundations-v1:compareTen', 1, 'ateulebi-orcifra', 'Sedareba-10Tan');
commit;
