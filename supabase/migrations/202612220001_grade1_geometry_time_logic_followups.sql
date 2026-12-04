-- REVIEW ONLY: student-initiated practice, not teacher homework. Do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u21-l2@grade1-foundations-v1:geometrySides', 1, 'geometria', 'gverdebi-kutxebi'),
 ('g1-u21-l2@grade1-foundations-v1:geometryCount', 1, 'geometria', 'gverdebis-datvla'),
 ('g1-u21-l2@grade1-foundations-v1:geometryOpen', 1, 'geometria', 'gaRia-daxuruli'),
 ('g1-u21-l3@grade1-foundations-v1:geometrySimilar', 1, 'geometria', 'msgavsi-formebi'),
 ('g1-u21-l3@grade1-foundations-v1:geometryDaily', 1, 'geometria', 'formebi-cxovrebaSi'),
 ('g1-u21-l3@grade1-foundations-v1:geometryDescribe', 1, 'geometria', 'formebiT-agwera'),
 ('g1-u21-l4@grade1-foundations-v1:geometrySymmetry', 1, 'geometria', 'simetria'),
 ('g1-u22-l1@grade1-foundations-v1:timeClock', 1, 'dro', 'saatis-wakitxva'),
 ('g1-u22-l2@grade1-foundations-v1:timeWeek', 1, 'dro', 'kviris-dgeebi'),
 ('g1-u22-l2@grade1-foundations-v1:timeSeason', 1, 'dro', 'Tveebi-seasonebi'),
 ('g1-u22-l3@grade1-foundations-v1:timeProblems', 1, 'dro', 'drois-amocanebi'),
 ('g1-u22-l3@grade1-foundations-v1:timeOther', 1, 'dro', 'sxva-dro'),
 ('g1-u23-l1@grade1-foundations-v1:moneyCoins', 1, 'fasebi', 'monetebis-vertoba'),
 ('g1-u23-l1@grade1-foundations-v1:moneyEquivalent', 1, 'fasebi', 'tolzRvari-monetebi'),
 ('g1-u24-l1@grade1-foundations-v1:logicColors', 1, 'logikuri-azrovneba', 'ferebi-wesis-mixedviT'),
 ('g1-u24-l1@grade1-foundations-v1:logicEliminate', 1, 'logikuri-azrovneba', 'gamoricxva'),
 ('g1-u24-l2@grade1-foundations-v1:logicBalance', 1, 'logikuri-azrovneba', 'sascori'),
 ('g1-u24-l2@grade1-foundations-v1:logicNumber', 1, 'logikuri-azrovneba', 'Cafiqrebuli-ricxvi');
commit;
