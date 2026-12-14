-- Trusted, private multiple-choice diagnostic ingestion.
-- Grade 7 diagnostic test: g7-hard-1, 25 questions.
begin;

do $$
begin
  if exists (select 1 from academy_private.diagnostic_tests where id = 'g7-hard-1') then
    raise exception 'diagnostic test g7-hard-1 already exists';
  end if;
end $$;

insert into academy_private.diagnostic_tests (id, grade, title, status, min_questions)
values ('g7-hard-1', 7, 'მე-7 კლასი — საწყისი შეფასება', 'draft', 1);

insert into academy_private.diagnostic_skills (test_id, topic_id, skill_id) values
  ('g7-hard-1', 'g7-numbers-ops', 'integer-addition-subtraction'),
  ('g7-hard-1', 'g7-comparing', 'decimal-comparison'),
  ('g7-hard-1', 'g7-numbers-ops', 'lcm'),
  ('g7-hard-1', 'g7-numbers-ops', 'equivalent-fractions'),
  ('g7-hard-1', 'g7-sequences', 'geometric-sequence'),
  ('g7-hard-1', 'g7-expressions', 'simplify-expression'),
  ('g7-hard-1', 'g7-equations', 'linear-equation'),
  ('g7-hard-1', 'g7-equations', 'linear-equation-q08'),
  ('g7-hard-1', 'g7-powers-roots', 'powers'),
  ('g7-hard-1', 'g7-expressions', 'evaluate-expression'),
  ('g7-hard-1', 'g7-numbers-ops', 'fraction-subtraction'),
  ('g7-hard-1', 'g7-numbers-ops', 'fraction-division'),
  ('g7-hard-1', 'g7-proportion-percent', 'percent-increase'),
  ('g7-hard-1', 'g7-proportion-percent', 'ratio'),
  ('g7-hard-1', 'g7-proportion-percent', 'percentage'),
  ('g7-hard-1', 'g7-triangles', 'triangle-angle-sum'),
  ('g7-hard-1', 'g7-area-volume', 'perimeter-from-area'),
  ('g7-hard-1', 'g7-lines-circles', 'circumference'),
  ('g7-hard-1', 'g7-area-volume', 'volume'),
  ('g7-hard-1', 'g7-quadrilaterals', 'quadrilateral-angle-sum'),
  ('g7-hard-1', 'g7-multistep', 'profit'),
  ('g7-hard-1', 'g7-equations', 'equation-q22'),
  ('g7-hard-1', 'g7-multistep', 'tank-capacity'),
  ('g7-hard-1', 'g7-data', 'mean'),
  ('g7-hard-1', 'g7-logic', 'digit-puzzle');

insert into academy_private.diagnostic_questions (test_id, id, topic_id, skill_id, position, prompt, options, answer, points) values
  ('g7-hard-1', 'q01', 'g7-numbers-ops', 'integer-addition-subtraction', 1, 'Calculate: -18 + 35 - 12', '["-5","5","11","29"]'::jsonb, '5', 1.00),
  ('g7-hard-1', 'q02', 'g7-comparing', 'decimal-comparison', 2, 'Which number is the smallest?', '["-0.7","-0.07","-0.77","0.07"]'::jsonb, '-0.77', 1.00),
  ('g7-hard-1', 'q03', 'g7-numbers-ops', 'lcm', 3, 'What is the least common multiple (LCM) of 24 and 36?', '["48","60","72","144"]'::jsonb, '72', 1.00),
  ('g7-hard-1', 'q04', 'g7-numbers-ops', 'equivalent-fractions', 4, 'Which fraction is equivalent to 7/12?', '["21/48","28/48","35/72","42/84"]'::jsonb, '28/48', 1.00),
  ('g7-hard-1', 'q05', 'g7-sequences', 'geometric-sequence', 5, 'Find the next number in the sequence: 4, 12, 36, 108, ___', '["216","324","432","648"]'::jsonb, '324', 1.00),
  ('g7-hard-1', 'q06', 'g7-expressions', 'simplify-expression', 6, 'Simplify: 5(2x - 3) + 4x', '["10x - 15","14x - 15","14x - 3","10x + 4"]'::jsonb, '14x - 15', 1.00),
  ('g7-hard-1', 'q07', 'g7-equations', 'linear-equation', 7, 'Solve: 3x + 17 = 56', '["11","12","13","14"]'::jsonb, '13', 1.00),
  ('g7-hard-1', 'q08', 'g7-equations', 'linear-equation-q08', 8, 'Solve: 4(x - 3) = 2x + 10', '["8","9","10","11"]'::jsonb, '11', 1.00),
  ('g7-hard-1', 'q09', 'g7-powers-roots', 'powers', 9, 'Calculate: 2^4 + 3^3', '["35","39","43","45"]'::jsonb, '43', 1.00),
  ('g7-hard-1', 'q10', 'g7-expressions', 'evaluate-expression', 10, 'Evaluate 6a - 2b when a = 5 and b = -3.', '["24","30","36","42"]'::jsonb, '36', 1.00),
  ('g7-hard-1', 'q11', 'g7-numbers-ops', 'fraction-subtraction', 11, 'Calculate: 5/6 - 1/4', '["7/12","2/3","3/8","1/2"]'::jsonb, '7/12', 1.00),
  ('g7-hard-1', 'q12', 'g7-numbers-ops', 'fraction-division', 12, 'Calculate: 3/5 ÷ 9/10', '["2/3","3/2","5/6","6/5"]'::jsonb, '2/3', 1.00),
  ('g7-hard-1', 'q13', 'g7-proportion-percent', 'percent-increase', 13, 'A jacket costs ₾240. Its price increases by 15%. What is the new price?', '["₾264","₾270","₾276","₾288"]'::jsonb, '₾276', 1.00),
  ('g7-hard-1', 'q14', 'g7-proportion-percent', 'ratio', 14, 'The ratio of red to blue marbles is 5:7. There are 96 marbles in total. How many are red?', '["35","40","42","56"]'::jsonb, '40', 1.00),
  ('g7-hard-1', 'q15', 'g7-proportion-percent', 'percentage', 15, 'A student answers 42 questions correctly out of 60. What percentage is correct?', '["60%","65%","70%","75%"]'::jsonb, '70%', 1.00),
  ('g7-hard-1', 'q16', 'g7-triangles', 'triangle-angle-sum', 16, 'Two angles of a triangle are 48° and 67°. What is the third angle?', '["55°","65°","75°","85°"]'::jsonb, '65°', 1.00),
  ('g7-hard-1', 'q17', 'g7-area-volume', 'perimeter-from-area', 17, 'A rectangle has an area of 180 cm² and a length of 15 cm. What is its perimeter?', '["48 cm","54 cm","60 cm","66 cm"]'::jsonb, '54 cm', 1.00),
  ('g7-hard-1', 'q18', 'g7-lines-circles', 'circumference', 18, 'A circle has a radius of 7 cm. Using π = 22/7, calculate its circumference.', '["22 cm","44 cm","49 cm","154 cm"]'::jsonb, '44 cm', 1.00),
  ('g7-hard-1', 'q19', 'g7-area-volume', 'volume', 19, 'A rectangular prism has dimensions 9 cm, 4 cm and 7 cm. What is its volume?', '["180 cm³","216 cm³","252 cm³","280 cm³"]'::jsonb, '252 cm³', 1.00),
  ('g7-hard-1', 'q20', 'g7-quadrilaterals', 'quadrilateral-angle-sum', 20, 'The angles of a quadrilateral are 85°, 95°, 110° and x. Find x.', '["60°","70°","80°","90°"]'::jsonb, '70°', 1.00),
  ('g7-hard-1', 'q21', 'g7-multistep', 'profit', 21, 'A store buys 35 notebooks for ₾4 each and sells every notebook for ₾5.50. What is the total profit if all notebooks are sold?', '["₾42.50","₾50.00","₾52.50","₾55.00"]'::jsonb, '₾52.50', 1.00),
  ('g7-hard-1', 'q22', 'g7-equations', 'equation-q22', 22, 'A number is multiplied by 3, then 8 is subtracted. The result is 37. What is the number?', '["13","14","15","16"]'::jsonb, '15', 1.00),
  ('g7-hard-1', 'q23', 'g7-multistep', 'tank-capacity', 23, 'A tank is 3/8 full. After 25 litres are added, it becomes 5/8 full. What is the tank’s total capacity?', '["80 litres","90 litres","100 litres","120 litres"]'::jsonb, '100 litres', 1.00),
  ('g7-hard-1', 'q24', 'g7-data', 'mean', 24, 'The average of six numbers is 17. Five of the numbers are 12, 14, 16, 19 and 21. What is the sixth number?', '["18","20","22","24"]'::jsonb, '20', 1.00),
  ('g7-hard-1', 'q25', 'g7-logic', 'digit-puzzle', 25, 'A two-digit number has digits that add up to 11. Reversing its digits makes the new number 27 greater than the original. What is the original number?', '["38","47","56","65"]'::jsonb, '47', 1.00);

update academy_private.diagnostic_tests set status = 'published' where id = 'g7-hard-1';

commit;
