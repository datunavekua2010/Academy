-- Trusted, private multiple-choice diagnostic ingestion.
-- Grade 4 diagnostic test: g4-hard-1, 25 questions.
begin;

do $$
begin
  if exists (select 1 from academy_private.diagnostic_tests where id = 'g4-hard-1') then
    raise exception 'diagnostic test g4-hard-1 already exists';
  end if;
end $$;

insert into academy_private.diagnostic_tests (id, grade, title, status, min_questions)
values ('g4-hard-1', 4, 'მე-4 კლასი — საწყისი შეფასება', 'draft', 1);

insert into academy_private.diagnostic_skills (test_id, topic_id, skill_id) values
  ('g4-hard-1', 'g4-ricxvebi-sistemebi', 'comparison'),
  ('g4-hard-1', 'g4-ricxvebi-sistemebi', 'place-value'),
  ('g4-hard-1', 'g4-ricxvebi-sistemebi', 'rounding'),
  ('g4-hard-1', 'g4-ricxvebi-sistemebi', 'comparison-symbol'),
  ('g4-hard-1', 'g4-kanonzomierebebi', 'number-pattern'),
  ('g4-hard-1', 'g4-shekreba-gamokleba', 'addition'),
  ('g4-hard-1', 'g4-shekreba-gamokleba', 'subtraction'),
  ('g4-hard-1', 'g4-gamravleba', 'multiplication'),
  ('g4-hard-1', 'g4-gayofa', 'division'),
  ('g4-hard-1', 'g4-mravalsapexuriani-amocanebi', 'multi-step'),
  ('g4-hard-1', 'g4-gamravleba', 'multiplication-q11'),
  ('g4-hard-1', 'g4-gayofa', 'division-q12'),
  ('g4-hard-1', 'g4-mravalsapexuriani-amocanebi', 'multi-step-q13'),
  ('g4-hard-1', 'g4-algebra', 'expression-evaluation'),
  ('g4-hard-1', 'g4-algebra', 'equation'),
  ('g4-hard-1', 'g4-tsiladebi', 'equivalent-fractions'),
  ('g4-hard-1', 'g4-tsiladebi', 'fractions'),
  ('g4-hard-1', 'g4-geometria', 'perimeter'),
  ('g4-hard-1', 'g4-geometria', 'area'),
  ('g4-hard-1', 'g4-gazomva', 'conversion'),
  ('g4-hard-1', 'g4-mravalsapexuriani-amocanebi', 'multi-step-q21'),
  ('g4-hard-1', 'g4-kanonzomierebebi', 'number-pattern-q22'),
  ('g4-hard-1', 'g4-finansuri-tsigniereba-fuli', 'unit-price'),
  ('g4-hard-1', 'g4-mravalsapexuriani-amocanebi', 'multi-step-q24'),
  ('g4-hard-1', 'g4-logika', 'digit-constraints');

insert into academy_private.diagnostic_questions (test_id, id, topic_id, skill_id, position, prompt, options, answer, points) values
  ('g4-hard-1', 'q01', 'g4-ricxvebi-sistemebi', 'comparison', 1, 'Which number is the greatest?', '["48,509","48,950","48,905","48,590"]'::jsonb, '48,950', 1.00),
  ('g4-hard-1', 'q02', 'g4-ricxvebi-sistemebi', 'place-value', 2, 'What is the value of the digit 6 in 364,281?', '["600","6,000","60,000","600,000"]'::jsonb, '60,000', 1.00),
  ('g4-hard-1', 'q03', 'g4-ricxvebi-sistemebi', 'rounding', 3, 'Round 7,846 to the nearest hundred.', '["7,800","7,850","7,900","8,000"]'::jsonb, '7,800', 1.00),
  ('g4-hard-1', 'q04', 'g4-ricxvebi-sistemebi', 'comparison-symbol', 4, 'Which number makes the comparison correct?
56,708 __ 56,780', '[">","<","=","+"]'::jsonb, '<', 1.00),
  ('g4-hard-1', 'q05', 'g4-kanonzomierebebi', 'number-pattern', 5, 'What is the missing number?
2,450; 2,700; 2,950; __; 3,450', '["3,050","3,100","3,200","3,250"]'::jsonb, '3,200', 1.00),
  ('g4-hard-1', 'q06', 'g4-shekreba-gamokleba', 'addition', 6, 'Calculate: 3,487 + 2,956', '["6,343","6,443","6,453","6,543"]'::jsonb, '6,443', 1.00),
  ('g4-hard-1', 'q07', 'g4-shekreba-gamokleba', 'subtraction', 7, 'Calculate: 8,000 − 3,675', '["4,225","4,325","4,425","5,325"]'::jsonb, '4,325', 1.00),
  ('g4-hard-1', 'q08', 'g4-gamravleba', 'multiplication', 8, 'Calculate: 246 × 7', '["1,622","1,702","1,722","1,742"]'::jsonb, '1,722', 1.00),
  ('g4-hard-1', 'q09', 'g4-gayofa', 'division', 9, 'Calculate: 864 ÷ 8', '["98","108","118","128"]'::jsonb, '108', 1.00),
  ('g4-hard-1', 'q10', 'g4-mravalsapexuriani-amocanebi', 'multi-step', 10, 'A warehouse has 2,450 boxes. It receives 1,275 more and ships out 986. How many boxes remain?', '["2,639","2,739","2,839","3,739"]'::jsonb, '2,739', 1.00),
  ('g4-hard-1', 'q11', 'g4-gamravleba', 'multiplication-q11', 11, 'Calculate: 36 × 24', '["744","824","864","884"]'::jsonb, '864', 1.00),
  ('g4-hard-1', 'q12', 'g4-gayofa', 'division-q12', 12, 'Calculate: 1,248 ÷ 6', '["208","218","228","248"]'::jsonb, '208', 1.00),
  ('g4-hard-1', 'q13', 'g4-mravalsapexuriani-amocanebi', 'multi-step-q13', 13, 'A school buys 18 packs of pencils. Each pack contains 24 pencils. The school distributes 156 pencils. How many pencils remain?', '["266","276","286","296"]'::jsonb, '276', 1.00),
  ('g4-hard-1', 'q14', 'g4-algebra', 'expression-evaluation', 14, 'Which expression equals 72?', '["8 × 8 + 8","9 × 6 − 2","6 × 8 + 12","100 − 8 × 4"]'::jsonb, '8 × 8 + 8', 1.00),
  ('g4-hard-1', 'q15', 'g4-algebra', 'equation', 15, 'A number divided by 7 equals 16. What is the number?', '["102","108","112","116"]'::jsonb, '112', 1.00),
  ('g4-hard-1', 'q16', 'g4-tsiladebi', 'equivalent-fractions', 16, 'Which fraction is equivalent to 3/4?', '["6/10","6/8","8/12","9/16"]'::jsonb, '6/8', 1.00),
  ('g4-hard-1', 'q17', 'g4-tsiladebi', 'fractions', 17, 'A cake is divided into 12 equal pieces. Five pieces are eaten. What fraction remains?', '["5/12","7/12","7/5","12/7"]'::jsonb, '7/12', 1.00),
  ('g4-hard-1', 'q18', 'g4-geometria', 'perimeter', 18, 'A rectangular garden is 15 m long and 8 m wide. What is its perimeter?', '["23 m","46 m","120 m","60 m"]'::jsonb, '46 m', 1.00),
  ('g4-hard-1', 'q19', 'g4-geometria', 'area', 19, 'A rectangle has a length of 12 cm and a width of 7 cm. What is its area?', '["19 cm²","38 cm²","84 cm²","168 cm²"]'::jsonb, '84 cm²', 1.00),
  ('g4-hard-1', 'q20', 'g4-gazomva', 'conversion', 20, 'How many millilitres are there in 4 litres and 250 millilitres?', '["425 mL","2,500 mL","4,025 mL","4,250 mL"]'::jsonb, '4,250 mL', 1.00),
  ('g4-hard-1', 'q21', 'g4-mravalsapexuriani-amocanebi', 'multi-step-q21', 21, 'A theatre has 24 rows with 36 seats in each row. If 175 seats are empty, how many seats are occupied?', '["589","689","764","864"]'::jsonb, '689', 1.00),
  ('g4-hard-1', 'q22', 'g4-kanonzomierebebi', 'number-pattern-q22', 22, 'Find the next number:
5, 11, 23, 47, __', '["71","89","94","95"]'::jsonb, '95', 1.00),
  ('g4-hard-1', 'q23', 'g4-finansuri-tsigniereba-fuli', 'unit-price', 23, 'Four identical notebooks cost 36 GEL. At the same price per notebook, how much do 9 notebooks cost?', '["72 GEL","81 GEL","90 GEL","99 GEL"]'::jsonb, '81 GEL', 1.00),
  ('g4-hard-1', 'q24', 'g4-mravalsapexuriani-amocanebi', 'multi-step-q24', 24, 'A farmer has 48 chickens and three times as many ducks as chickens. How many chickens and ducks are there altogether?', '["144","192","196","240"]'::jsonb, '192', 1.00),
  ('g4-hard-1', 'q25', 'g4-logika', 'digit-constraints', 25, 'A three-digit number has a hundreds digit of 5. Its tens digit is 3 more than its hundreds digit. Its ones digit is 4 less than its tens digit. What is the number?', '["584","583","594","854"]'::jsonb, '584', 1.00);

update academy_private.diagnostic_tests set status = 'published' where id = 'g4-hard-1';

commit;