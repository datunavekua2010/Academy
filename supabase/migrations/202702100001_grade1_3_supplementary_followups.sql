-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g1-u26-l1@grade1-foundations-v1:add20',1,'Sekreba','cxrili-20'),
 ('g1-u26-l2@grade1-foundations-v1:sub20',1,'Gamokleba','cxrili-20-gamokleba'),
 ('g1-u26-l3@grade1-foundations-v1:tensAdd',1,'ateulebi-orcifra','ateulebi-ateulebi'),
 ('g1-u26-l4@grade1-foundations-v1:patternNumbers',1,'kanonzomiereba','ricxviTi-mimdevroba'),
 ('g1-u26-l5@grade1-foundations-v1:timeClock',1,'dro','saatis-wakitxva'),
 ('g1-u26-l6@grade1-foundations-v1:moneyCoins',1,'fasebi','monetebis-vertoba'),
 ('g1-u26-l7@grade1-foundations-v1:equalParts',1,'toli-nawilebi','toli-nawilebi-2'),
 ('g1-u26-l8@grade1-foundations-v1:geometrySides',1,'geometria','gverdebi-kutxebi'),
 ('g2-u16-l1@grade2-foundations-v1:g2AddCarry',2,'g2-ornishna-sekreba','u04-with-regrouping'),
 ('g2-u16-l2@grade2-foundations-v1:g2SubBorrow',2,'g2-ornishna-gamokleba','u05-with-regrouping'),
 ('g2-u16-l3@grade2-foundations-v1:g2Brackets',2,'g2-mravalnabijiani-amocanebi','u08-brackets'),
 ('g2-u16-l4@grade2-foundations-v1:g2Round10',2,'g2-damrgvaleba','u09-nearest-10'),
 ('g2-u16-l5@grade2-foundations-v1:g2Bars',2,'g2-monacemebi-albatoba','u10-bar-charts'),
 ('g2-u16-l6@grade2-foundations-v1:g2Perimeter',2,'g2-gazomva-geometria','u11-perimeter'),
 ('g2-u16-l7@grade2-foundations-v1:g2MoneyOperations',2,'g2-fuli','u12-money-addition-subtraction'),
 ('g2-u16-l8@grade2-foundations-v1:g2Sequence',2,'g2-datvla-mimdevroba','u02-number-sequences'),
 ('g3-u17-l1@grade3-foundations-v1:g3ThreeAdd',3,'g3-ertnishna-moqmedebebi','u03-three-digit-addition'),
 ('g3-u17-l2@grade3-foundations-v1:g3ThreeSub',3,'g3-ertnishna-moqmedebebi','u03-three-digit-subtraction'),
 ('g3-u17-l3@grade3-foundations-v1:g3Repeated',3,'g3-gamravleba','u04-addition-multiplication-relation'),
 ('g3-u17-l4@grade3-foundations-v1:g3DivStories',3,'g3-gayofa','u05-word-problems-division'),
 ('g3-u17-l5@grade3-foundations-v1:g3Brackets',3,'g3-mravalmoqmedebiani','u07-multistep-brackets'),
 ('g3-u17-l6@grade3-foundations-v1:g3Factor',3,'g3-gamravleba','u04-unknown-factors'),
 ('g3-u17-l7@grade3-foundations-v1:g3Perimeter',3,'g3-gazomva-geometria','u10-perimeter-calculations'),
 ('g3-u17-l8@grade3-foundations-v1:g3Rounding',3,'g3-damrgvaleba','u09-rounding-tens-hundreds-thousands')
on conflict (lesson_id) do update set grade=excluded.grade, topic_id=excluded.topic_id, subtopic_id=excluded.subtopic_id;
commit;
