-- REVIEW ONLY: do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g4-u25-l1@grade4-foundations-v1:g4U16_1', 4, 'g4-atwiladebi', 'u16-decimal-concept'),
 ('g4-u25-l1@grade4-foundations-v1:g4U16_2', 4, 'g4-atwiladebi', 'u16-decimal-comparison'),
 ('g4-u25-l1@grade4-foundations-v1:g4U16_3', 4, 'g4-atwiladebi', 'u16-fractions-to-decimals'),
 ('g4-u25-l1@grade4-foundations-v1:g4U16_4', 4, 'g4-atwiladebi', 'u16-decimal-addition'),
 ('g4-u25-l1@grade4-foundations-v1:g4U16_5', 4, 'g4-atwiladebi', 'u16-decimal-subtraction'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_1', 4, 'g4-tsiladebi', 'u15-parts-of-whole'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_2', 4, 'g4-tsiladebi', 'u15-numerator-denominator'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_3', 4, 'g4-tsiladebi', 'u15-fractions-number-line'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_4', 4, 'g4-tsiladebi', 'u15-reciprocal-fractions'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_5', 4, 'g4-tsiladebi', 'u15-fraction-division'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_6', 4, 'g4-tsiladebi', 'u15-equivalent-fractions-problems'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_7', 4, 'g4-tsiladebi', 'u15-fraction-addition-same-denom'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_8', 4, 'g4-tsiladebi', 'u15-fraction-subtraction-same-denom'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_9', 4, 'g4-tsiladebi', 'u15-fraction-word-problems'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_10', 4, 'g4-tsiladebi', 'u15-fraction-multiplication-problems'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_11', 4, 'g4-tsiladebi', 'u15-simplifying-fractions'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_12', 4, 'g4-tsiladebi', 'u15-fraction-multiplication'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_13', 4, 'g4-tsiladebi', 'u15-equivalent-fractions'),
 ('g4-u31-l1@grade4-foundations-v1:g4U15_14', 4, 'g4-tsiladebi', 'u15-equivalent-fractions-visual'),
 ('g4-u31-l1@grade4-foundations-v1:g4U16_1', 4, 'g4-atwiladebi', 'u16-decimal-concept'),
 ('g4-u31-l1@grade4-foundations-v1:g4U16_2', 4, 'g4-atwiladebi', 'u16-decimal-comparison'),
 ('g4-u31-l1@grade4-foundations-v1:g4U16_3', 4, 'g4-atwiladebi', 'u16-fractions-to-decimals'),
 ('g4-u31-l1@grade4-foundations-v1:g4U16_4', 4, 'g4-atwiladebi', 'u16-decimal-addition'),
 ('g4-u31-l1@grade4-foundations-v1:g4U16_5', 4, 'g4-atwiladebi', 'u16-decimal-subtraction')
on conflict (lesson_id) do nothing;
commit;
