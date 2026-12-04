-- REVIEW ONLY. Student-initiated follow-ups; do not apply without approval.
begin;
insert into academy_private.lesson_practice_mappings (lesson_id, grade, topic_id, subtopic_id) values
 ('g3-u03-l7@grade3-foundations-v1:g3WordProblems', 3, 'g3-ertnishna-moqmedebebi', 'u03-multidigit-word-problems'),
 ('g3-u03-l8@grade3-foundations-v1:g3UnknownAdd', 3, 'g3-gantolebebi', 'u08-unknown-addends'),
 ('g3-u03-l8@grade3-foundations-v1:g3UnknownSub', 3, 'g3-gantolebebi', 'u08-unknown-minuends-subtrahends');
commit;
