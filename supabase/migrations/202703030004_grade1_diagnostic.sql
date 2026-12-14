-- Trusted, private multiple-choice diagnostic ingestion.
-- Grade 1 Advanced Mathematics Diagnostic Test (25 questions, 100 points).
begin;

do $$
begin
  if exists (select 1 from academy_private.diagnostic_tests where id = 'g1-hard-1') then
    raise exception 'diagnostic test g1-hard-1 already exists';
  end if;
end $$;

insert into academy_private.diagnostic_tests (id, grade, title, status, min_questions)
values ('g1-hard-1', 1, 'Grade 1 — Advanced Mathematics Diagnostic Test', 'draft', 1);

insert into academy_private.diagnostic_skills (test_id, topic_id, skill_id) values
  ('g1-hard-1', 'mdebareoba', 'core'),
  ('g1-hard-1', 'ricxvebi20', 'core'),
  ('g1-hard-1', 'datvla', 'core'),
  ('g1-hard-1', 'ricxvebi100', 'core'),
  ('g1-hard-1', 'Sedareba', 'core'),
  ('g1-hard-1', 'Sekreba', 'core'),
  ('g1-hard-1', 'Gamokleba', 'core'),
  ('g1-hard-1', 'ateulebi-orcifra', 'core'),
  ('g1-hard-1', 'Sereuli-amocanebi', 'core'),
  ('g1-hard-1', 'raodenobis-modeli', 'core'),
  ('g1-hard-1', 'kanonzomiereba', 'core'),
  ('g1-hard-1', 'geometria', 'core'),
  ('g1-hard-1', 'dro', 'core'),
  ('g1-hard-1', 'fasebi', 'core'),
  ('g1-hard-1', 'toli-nawilebi', 'core'),
  ('g1-hard-1', 'logikuri-azrovneba', 'core');

insert into academy_private.diagnostic_questions
  (test_id, id, topic_id, skill_id, position, prompt, options, answer, points)
values
  ('g1-hard-1', 'q01', 'mdebareoba', 'core', 1, 'Which number is the greatest?', '["38","83","78","80"]'::jsonb, '83', 4.00),
  ('g1-hard-1', 'q02', 'kanonzomiereba', 'core', 2, 'Complete the sequence: 24, 27, 30, __, __', '["33, 36","32, 35","34, 37","31, 34"]'::jsonb, '33, 36', 4.00),
  ('g1-hard-1', 'q03', 'ateulebi-orcifra', 'core', 3, 'I am a two-digit number. I have 5 tens and 3 ones. What number am I?', '["53","35","50","30"]'::jsonb, '53', 4.00),
  ('g1-hard-1', 'q04', 'Sedareba', 'core', 4, 'Which number is exactly halfway between 20 and 30?', '["24","25","26","29"]'::jsonb, '25', 4.00),
  ('g1-hard-1', 'q05', 'Sedareba', 'core', 5, 'Arrange these numbers from smallest to greatest: 41, 14, 40, 19', '["14, 19, 40, 41","14, 40, 19, 41","19, 14, 40, 41","41, 40, 19, 14"]'::jsonb, '14, 19, 40, 41', 4.00),
  ('g1-hard-1', 'q06', 'Sekreba', 'core', 6, 'Calculate: 17 + 8 = __', '["24","25","26","23"]'::jsonb, '25', 4.00),
  ('g1-hard-1', 'q07', 'Gamokleba', 'core', 7, 'Calculate: 32 − 9 = __', '["23","22","24","21"]'::jsonb, '23', 4.00),
  ('g1-hard-1', 'q08', 'ricxvebi20', 'core', 8, 'A number plus 7 equals 19. What is the number?', '["12","13","11","19"]'::jsonb, '12', 4.00),
  ('g1-hard-1', 'q09', 'Sekreba', 'core', 9, 'Complete the equation: 15 + __ = 23', '["7","8","9","6"]'::jsonb, '8', 4.00),
  ('g1-hard-1', 'q10', 'Sereuli-amocanebi', 'core', 10, 'Nino has 18 stickers. She gives 6 stickers to a friend and then receives 4 more. How many stickers does she have now?', '["16","14","22","12"]'::jsonb, '16', 4.00),
  ('g1-hard-1', 'q11', 'kanonzomiereba', 'core', 11, 'Find the next number: 2, 5, 8, 11, __', '["13","14","15","16"]'::jsonb, '14', 4.00),
  ('g1-hard-1', 'q12', 'kanonzomiereba', 'core', 12, 'Find the missing number: 40, 35, 30, __, 20', '["25","26","24","20"]'::jsonb, '25', 4.00),
  ('g1-hard-1', 'q13', 'geometria', 'core', 13, 'A pattern repeats: Circle, Triangle, Square, Circle, Triangle, Square, ... What is the 11th shape?', '["Circle","Triangle","Square","Rectangle"]'::jsonb, 'Triangle', 4.00),
  ('g1-hard-1', 'q14', 'logikuri-azrovneba', 'core', 14, 'Ana is taller than Luka. Luka is taller than Mari. Who is the shortest?', '["Ana","Luka","Mari","Cannot tell"]'::jsonb, 'Mari', 4.00),
  ('g1-hard-1', 'q15', 'raodenobis-modeli', 'core', 15, 'Three children each have 2 pencils. How many pencils do they have altogether? If they give away 2 pencils, how many remain?', '["6 and 4","5 and 3","8 and 6","6 and 2"]'::jsonb, '6 and 4', 4.00),
  ('g1-hard-1', 'q16', 'Sereuli-amocanebi', 'core', 16, 'There are 13 birds in a tree. Five fly away, and 4 more arrive. How many birds are in the tree now?', '["12","13","9","17"]'::jsonb, '12', 4.00),
  ('g1-hard-1', 'q17', 'Sereuli-amocanebi', 'core', 17, 'Giorgi has 25 marbles. Mari has 7 fewer marbles than Giorgi. How many marbles does Mari have?', '["18","17","20","32"]'::jsonb, '18', 4.00),
  ('g1-hard-1', 'q18', 'Sereuli-amocanebi', 'core', 18, 'A box holds 10 toy cars. There are 3 full boxes and 4 extra cars. How many toy cars are there in total?', '["34","30","14","33"]'::jsonb, '34', 4.00),
  ('g1-hard-1', 'q19', 'dro', 'core', 19, 'A bus has 12 passengers. At the next stop, 5 get off and 8 get on. How many passengers are on the bus now?', '["15","12","20","8"]'::jsonb, '15', 4.00),
  ('g1-hard-1', 'q20', 'fasebi', 'core', 20, 'You have 20 GEL. A book costs 8 GEL and a pencil costs 3 GEL. How much money will remain after buying both?', '["9","12","10","11"]'::jsonb, '9', 4.00),
  ('g1-hard-1', 'q21', 'ricxvebi100', 'core', 21, 'I am thinking of a number. It is greater than 30, smaller than 40, and has 6 ones. What number am I?', '["34","35","36","37"]'::jsonb, '36', 4.00),
  ('g1-hard-1', 'q22', 'datvla', 'core', 22, 'There are 3 red balls, 4 blue balls, and 2 green balls. How many balls must be added to make 12 balls?', '["2","3","4","5"]'::jsonb, '3', 4.00),
  ('g1-hard-1', 'q23', 'kanonzomiereba', 'core', 23, 'Complete the number puzzle: 8 + __ = 6 + 7', '["4","5","6","7"]'::jsonb, '5', 4.00),
  ('g1-hard-1', 'q24', 'toli-nawilebi', 'core', 24, 'A family has 2 parents and 3 children. Each person gets 2 cookies. How many cookies are needed altogether?', '["8","9","10","12"]'::jsonb, '10', 4.00),
  ('g1-hard-1', 'q25', 'logikuri-azrovneba', 'core', 25, 'A number is 5 more than 14. Then 3 is taken away from that number. What is the final number? Explain your thinking in one sentence.', '["16","19","13","22"]'::jsonb, '16', 4.00);

update academy_private.diagnostic_tests set status = 'published' where id = 'g1-hard-1';

commit;
