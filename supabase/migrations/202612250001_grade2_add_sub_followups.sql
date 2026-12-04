-- REVIEW ONLY: student-initiated practice; do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g2-u04-l1@grade2-foundations-v1:g2AddTens', 2, 'g2-ornishna-sekreba', 'u04-adding-tens'),
 ('g2-u04-l1@grade2-foundations-v1:g2AddPlain', 2, 'g2-ornishna-sekreba', 'u04-without-regrouping'),
 ('g2-u04-l1@grade2-foundations-v1:g2AddCarry', 2, 'g2-ornishna-sekreba', 'u04-with-regrouping'),
 ('g2-u04-l2@grade2-foundations-v1:g2AddTable', 2, 'g2-ornishna-sekreba', 'u04-addition-table-100'),
 ('g2-u04-l2@grade2-foundations-v1:g2AddWays', 2, 'g2-ornishna-sekreba', 'u04-ways-to-make-number'),
 ('g2-u04-l2@grade2-foundations-v1:g2AddStory', 2, 'g2-ornishna-sekreba', 'u04-word-problems-expressions'),
 ('g2-u04-l3@grade2-foundations-v1:g2AddMissing', 2, 'g2-ornishna-sekreba', 'u04-missing-addend'),
 ('g2-u04-l3@grade2-foundations-v1:g2CompareSums', 2, 'g2-ornishna-sekreba', 'u04-comparing-examples'),
 ('g2-u04-l4@grade2-foundations-v1:g2ManyAdd', 2, 'g2-ornishna-sekreba', 'u04-adding-three-numbers'),
 ('g2-u04-l4@grade2-foundations-v1:g2MissingDigit', 2, 'g2-ornishna-sekreba', 'u04-missing-digits'),
 ('g2-u04-l4@grade2-foundations-v1:g2AddReview', 2, 'g2-ornishna-sekreba', 'u04-multi-digit-review'),
 ('g2-u04-l5@grade2-foundations-v1:g2FillAddTable', 2, 'g2-ornishna-sekreba', 'u04-filling-table'),
 ('g2-u04-l5@grade2-foundations-v1:g2ThreeAdd', 2, 'g2-ornishna-sekreba', 'u04-three-digit-addition'),
 ('g2-u05-l1@grade2-foundations-v1:g2SubTens', 2, 'g2-ornishna-gamokleba', 'u05-subtracting-tens'),
 ('g2-u05-l1@grade2-foundations-v1:g2SubPlain', 2, 'g2-ornishna-gamokleba', 'u05-without-regrouping'),
 ('g2-u05-l1@grade2-foundations-v1:g2SubBorrow', 2, 'g2-ornishna-gamokleba', 'u05-with-regrouping'),
 ('g2-u05-l2@grade2-foundations-v1:g2SubPictures', 2, 'g2-ornishna-gamokleba', 'u05-expressions-from-pictures'),
 ('g2-u05-l2@grade2-foundations-v1:g2SubTable', 2, 'g2-ornishna-gamokleba', 'u05-subtraction-table-100'),
 ('g2-u05-l3@grade2-foundations-v1:g2SubStory', 2, 'g2-ornishna-gamokleba', 'u05-word-problems'),
 ('g2-u05-l3@grade2-foundations-v1:g2SubWays', 2, 'g2-ornishna-gamokleba', 'u05-ways-to-make-number'),
 ('g2-u05-l3@grade2-foundations-v1:g2CompareDiff', 2, 'g2-ornishna-gamokleba', 'u05-comparing-examples'),
 ('g2-u05-l4@grade2-foundations-v1:g2FillSubTable', 2, 'g2-ornishna-gamokleba', 'u05-filling-table'),
 ('g2-u05-l4@grade2-foundations-v1:g2ThreeSub', 2, 'g2-ornishna-gamokleba', 'u05-three-digit-numbers');
commit;
