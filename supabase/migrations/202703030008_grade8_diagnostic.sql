-- Trusted, private multiple-choice diagnostic ingestion.
-- Grade 8 diagnostic test: g8-hard-1, 25 questions.
begin;

do $$
begin
  if exists (select 1 from academy_private.diagnostic_tests where id = 'g8-hard-1') then
    raise exception 'diagnostic test g8-hard-1 already exists';
  end if;
end $$;

insert into academy_private.diagnostic_tests (id, grade, title, status, min_questions)
values ('g8-hard-1', 8, 'მე-8 კლასი — საწყისი შეფასება', 'draft', 1);

insert into academy_private.diagnostic_skills (test_id, topic_id, skill_id) values
  ('g8-hard-1', 'g8-real-numbers', 'integer-operations'),
  ('g8-hard-1', 'g8-exponents', 'exponent-rules'),
  ('g8-hard-1', 'g8-real-numbers', 'irrational-numbers'),
  ('g8-hard-1', 'g8-roots-scientific-notation', 'scientific-notation'),
  ('g8-hard-1', 'g8-roots-scientific-notation', 'square-roots'),
  ('g8-hard-1', 'g8-expressions-polynomials', 'simplify-expression'),
  ('g8-hard-1', 'g8-linear-equations', 'linear-equation'),
  ('g8-hard-1', 'g8-linear-equations', 'linear-equation-q08'),
  ('g8-hard-1', 'g8-identities-factorization', 'factorization'),
  ('g8-hard-1', 'g8-expressions-polynomials', 'evaluate-expression'),
  ('g8-hard-1', 'g8-ratios-proportions-percentages', 'percent-discount'),
  ('g8-hard-1', 'g8-ratios-proportions-percentages', 'ratio'),
  ('g8-hard-1', 'g8-ratios-proportions-percentages', 'speed-distance-time'),
  ('g8-hard-1', 'g8-functions', 'function-evaluation'),
  ('g8-hard-1', 'g8-ratios-proportions-percentages', 'percentage-increase'),
  ('g8-hard-1', 'g8-angles-lines-polygons', 'triangle-angle-sum'),
  ('g8-hard-1', 'g8-pythagorean-measurement', 'pythagorean-theorem'),
  ('g8-hard-1', 'g8-angles-lines-polygons', 'circle-area'),
  ('g8-hard-1', 'g8-angles-lines-polygons', 'trapezoid-area'),
  ('g8-hard-1', 'g8-angles-lines-polygons', 'exterior-angle'),
  ('g8-hard-1', 'g8-ratios-proportions-percentages', 'profit'),
  ('g8-hard-1', 'g8-linear-equations', 'consecutive-integers'),
  ('g8-hard-1', 'g8-ratios-proportions-percentages', 'tank-capacity'),
  ('g8-hard-1', 'g8-statistics-probability-review', 'mean'),
  ('g8-hard-1', 'g8-linear-equations', 'digit-puzzle');

insert into academy_private.diagnostic_questions (test_id, id, topic_id, skill_id, position, prompt, options, answer, points) values
  ('g8-hard-1', 'q01', 'g8-real-numbers', 'integer-operations', 1, 'Calculate: -12 + 5 × (-3) - (-8)', '["-35","-19","-11","11"]'::jsonb, '-19', 1.00),
  ('g8-hard-1', 'q02', 'g8-exponents', 'exponent-rules', 2, 'Simplify: 2^3 × 2^5 ÷ 2^4', '["8","12","16","32"]'::jsonb, '16', 1.00),
  ('g8-hard-1', 'q03', 'g8-real-numbers', 'irrational-numbers', 3, 'Which number is irrational?', '["sqrt(49)","7/8","sqrt(18)","0.125"]'::jsonb, 'sqrt(18)', 1.00),
  ('g8-hard-1', 'q04', 'g8-roots-scientific-notation', 'scientific-notation', 4, 'Express 0.000072 in scientific notation.', '["7.2 × 10^-4","7.2 × 10^-5","72 × 10^-5","7.2 × 10^5"]'::jsonb, '7.2 × 10^-5', 1.00),
  ('g8-hard-1', 'q05', 'g8-roots-scientific-notation', 'square-roots', 5, 'Simplify: sqrt(144)+sqrt(81)', '["17","19","21","23"]'::jsonb, '21', 1.00),
  ('g8-hard-1', 'q06', 'g8-expressions-polynomials', 'simplify-expression', 6, 'Simplify: 4(2x-3)-3(x+2)', '["5x-18","5x-6","11x-18","11x-6"]'::jsonb, '5x-18', 1.00),
  ('g8-hard-1', 'q07', 'g8-linear-equations', 'linear-equation', 7, 'Solve: 5x-7=3x+19', '["6","11","13","15"]'::jsonb, '13', 1.00),
  ('g8-hard-1', 'q08', 'g8-linear-equations', 'linear-equation-q08', 8, 'Solve: x/3+5=11', '["12","15","18","21"]'::jsonb, '18', 1.00),
  ('g8-hard-1', 'q09', 'g8-identities-factorization', 'factorization', 9, 'Factorise: 6x+18', '["6(x+3)","3(2x+18)","6(x+18)","2(3x+18)"]'::jsonb, '6(x+3)', 1.00),
  ('g8-hard-1', 'q10', 'g8-expressions-polynomials', 'evaluate-expression', 10, 'If a=-2 and b=3, calculate 2a^2-3b.', '["-1","1","5","17"]'::jsonb, '-1', 1.00),
  ('g8-hard-1', 'q11', 'g8-ratios-proportions-percentages', 'percent-discount', 11, 'A price of ₾320 is reduced by 25%. What is the new price?', '["₾220","₾230","₾240","₾260"]'::jsonb, '₾240', 1.00),
  ('g8-hard-1', 'q12', 'g8-ratios-proportions-percentages', 'ratio', 12, 'The ratio of two numbers is 4:7. Their sum is 99. What is the larger number?', '["36","54","63","72"]'::jsonb, '63', 1.00),
  ('g8-hard-1', 'q13', 'g8-ratios-proportions-percentages', 'speed-distance-time', 13, 'A car travels 270 km in 3 hours at a constant speed. How far will it travel in 4.5 hours at the same speed?', '["360 km","390 km","405 km","450 km"]'::jsonb, '405 km', 1.00),
  ('g8-hard-1', 'q14', 'g8-functions', 'function-evaluation', 14, 'If y=3x-4, what is y when x=7?', '["13","15","17","21"]'::jsonb, '17', 1.00),
  ('g8-hard-1', 'q15', 'g8-ratios-proportions-percentages', 'percentage-increase', 15, 'A number increases from 80 to 100. What is the percentage increase?', '["20%","25%","30%","40%"]'::jsonb, '25%', 1.00),
  ('g8-hard-1', 'q16', 'g8-angles-lines-polygons', 'triangle-angle-sum', 16, 'The angles of a triangle are x, 2x and 3x. What is the largest angle?', '["60°","75°","90°","120°"]'::jsonb, '90°', 1.00),
  ('g8-hard-1', 'q17', 'g8-pythagorean-measurement', 'pythagorean-theorem', 17, 'A right-angled triangle has perpendicular sides of 9 cm and 12 cm. Find the hypotenuse.', '["13 cm","14 cm","15 cm","18 cm"]'::jsonb, '15 cm', 1.00),
  ('g8-hard-1', 'q18', 'g8-angles-lines-polygons', 'circle-area', 18, 'A circle has a diameter of 14 cm. Using π=22/7, find its area.', '["44 cm²","88 cm²","154 cm²","308 cm²"]'::jsonb, '154 cm²', 1.00),
  ('g8-hard-1', 'q19', 'g8-angles-lines-polygons', 'trapezoid-area', 19, 'A trapezoid has parallel sides of 10 cm and 16 cm and a height of 7 cm. Find its area.', '["78 cm²","84 cm²","91 cm²","182 cm²"]'::jsonb, '91 cm²', 1.00),
  ('g8-hard-1', 'q20', 'g8-angles-lines-polygons', 'exterior-angle', 20, 'The exterior angle of a triangle is 125°. One of the two opposite interior angles is 55°. Find the other opposite interior angle.', '["60°","65°","70°","75°"]'::jsonb, '70°', 1.00),
  ('g8-hard-1', 'q21', 'g8-ratios-proportions-percentages', 'profit', 21, 'A shop buys 40 items for ₾18 each and sells them all for ₾25 each. What is the total profit?', '["₾240","₾260","₾280","₾300"]'::jsonb, '₾280', 1.00),
  ('g8-hard-1', 'q22', 'g8-linear-equations', 'consecutive-integers', 22, 'Three consecutive integers have a sum of 72. What is the largest integer?', '["23","24","25","26"]'::jsonb, '25', 1.00),
  ('g8-hard-1', 'q23', 'g8-ratios-proportions-percentages', 'tank-capacity', 23, 'A water tank is 2/5 full. After 36 litres are added, it becomes 4/5 full. What is the tank’s total capacity?', '["72 litres","90 litres","108 litres","180 litres"]'::jsonb, '90 litres', 1.00),
  ('g8-hard-1', 'q24', 'g8-statistics-probability-review', 'mean', 24, 'The average of five numbers is 26. Four numbers are 18, 23, 29 and 31. Find the fifth number.', '["25","27","29","31"]'::jsonb, '29', 1.00),
  ('g8-hard-1', 'q25', 'g8-linear-equations', 'digit-puzzle', 25, 'A two-digit number has digits that add up to 12. Reversing the digits makes the new number 18 greater than the original. What is the original number?', '["39","48","57","66"]'::jsonb, '57', 1.00);

update academy_private.diagnostic_tests set status = 'published' where id = 'g8-hard-1';

commit;
