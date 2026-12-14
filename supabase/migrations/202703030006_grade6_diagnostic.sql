-- Trusted, private multiple-choice diagnostic ingestion.
-- Grade 6 diagnostic test: g6-hard-1, 25 questions.
begin;

do $$
begin
  if exists (select 1 from academy_private.diagnostic_tests where id = 'g6-hard-1') then
    raise exception 'diagnostic test g6-hard-1 already exists';
  end if;
end $$;

insert into academy_private.diagnostic_tests (id, grade, title, status, min_questions)
values ('g6-hard-1', 6, 'მე-6 კლასი — საწყისი შეფასება', 'draft', 1);

insert into academy_private.diagnostic_skills (test_id, topic_id, skill_id) values
  ('g6-hard-1', 'g6-whole-ops', 'whole-number-operations'),
  ('g6-hard-1', 'g6-decimals', 'decimal-comparison'),
  ('g6-hard-1', 'g6-numbers', 'lcm'),
  ('g6-hard-1', 'g6-numbers', 'gcf'),
  ('g6-hard-1', 'g6-patterns-chance', 'number-pattern'),
  ('g6-hard-1', 'g6-whole-ops', 'order-of-operations-q06'),
  ('g6-hard-1', 'g6-whole-ops', 'order-of-operations-q07'),
  ('g6-hard-1', 'g6-whole-ops', 'multiplication'),
  ('g6-hard-1', 'g6-whole-ops', 'division'),
  ('g6-hard-1', 'g6-algebra', 'linear-equation'),
  ('g6-hard-1', 'g6-fractions', 'fraction-addition'),
  ('g6-hard-1', 'g6-fractions', 'fraction-subtraction'),
  ('g6-hard-1', 'g6-percent', 'percent-of-number'),
  ('g6-hard-1', 'g6-percent', 'percent-discount'),
  ('g6-hard-1', 'g6-decimals', 'decimal-multiplication'),
  ('g6-hard-1', 'g6-multistep', 'ratio'),
  ('g6-hard-1', 'g6-measure-time', 'speed-distance-time'),
  ('g6-hard-1', 'g6-area-volume', 'perimeter'),
  ('g6-hard-1', 'g6-triangles-quads', 'triangle-angle-sum'),
  ('g6-hard-1', 'g6-area-volume', 'volume'),
  ('g6-hard-1', 'g6-multistep', 'multi-step'),
  ('g6-hard-1', 'g6-algebra', 'equation'),
  ('g6-hard-1', 'g6-fraction-decimal', 'fraction-of-quantity'),
  ('g6-hard-1', 'g6-statistics', 'mean'),
  ('g6-hard-1', 'g6-algebra', 'digit-puzzle');

insert into academy_private.diagnostic_questions (test_id, id, topic_id, skill_id, position, prompt, options, answer, points) values
  ('g6-hard-1', 'q01', 'g6-whole-ops', 'whole-number-operations', 1, 'Calculate: 7,845 + 6,978 − 4,569', '["10,154","10,254","10,354","11,254"]'::jsonb, '10,254', 1.00),
  ('g6-hard-1', 'q02', 'g6-decimals', 'decimal-comparison', 2, 'Which decimal is the greatest?', '["0.609","0.69","0.6099","0.699"]'::jsonb, '0.699', 1.00),
  ('g6-hard-1', 'q03', 'g6-numbers', 'lcm', 3, 'What is the least common multiple (LCM) of 16 and 28?', '["56","84","112","224"]'::jsonb, '112', 1.00),
  ('g6-hard-1', 'q04', 'g6-numbers', 'gcf', 4, 'What is the greatest common factor (GCF) of 96 and 144?', '["12","24","36","48"]'::jsonb, '48', 1.00),
  ('g6-hard-1', 'q05', 'g6-patterns-chance', 'number-pattern', 5, 'Find the next number in the sequence: 5, 11, 23, 47, ___', '["85","91","94","95"]'::jsonb, '95', 1.00),
  ('g6-hard-1', 'q06', 'g6-whole-ops', 'order-of-operations-q06', 6, 'Calculate: 180 ÷ 15 + 8 × 6', '["60","64","68","120"]'::jsonb, '60', 1.00),
  ('g6-hard-1', 'q07', 'g6-whole-ops', 'order-of-operations-q07', 7, 'Calculate: 300 − [48 ÷ 6 + 9 × 7]', '["221","229","237","245"]'::jsonb, '229', 1.00),
  ('g6-hard-1', 'q08', 'g6-whole-ops', 'multiplication', 8, 'What is 425 × 36?', '["14,300","15,300","15,400","16,300"]'::jsonb, '15,300', 1.00),
  ('g6-hard-1', 'q09', 'g6-whole-ops', 'division', 9, 'Calculate: 5,184 ÷ 24', '["206","216","226","236"]'::jsonb, '216', 1.00),
  ('g6-hard-1', 'q10', 'g6-algebra', 'linear-equation', 10, 'Solve for x: 7x − 13 = 64', '["9","10","11","12"]'::jsonb, '11', 1.00),
  ('g6-hard-1', 'q11', 'g6-fractions', 'fraction-addition', 11, 'Calculate: 5/6 + 3/4', '["1 1/12","1 5/12","1 7/12","1 11/12"]'::jsonb, '1 7/12', 1.00),
  ('g6-hard-1', 'q12', 'g6-fractions', 'fraction-subtraction', 12, 'Calculate: 7/8 − 5/12', '["7/24","9/24","11/24","13/24"]'::jsonb, '11/24', 1.00),
  ('g6-hard-1', 'q13', 'g6-percent', 'percent-of-number', 13, 'What is 28% of 350?', '["88","92","98","108"]'::jsonb, '98', 1.00),
  ('g6-hard-1', 'q14', 'g6-percent', 'percent-discount', 14, 'A bicycle costs ₾480. Its price is reduced by 15%. What is the new price?', '["₾388","₾398","₾408","₾418"]'::jsonb, '₾408', 1.00),
  ('g6-hard-1', 'q15', 'g6-decimals', 'decimal-multiplication', 15, 'Calculate: 3.6 × 0.25', '["0.09","0.9","9","90"]'::jsonb, '0.9', 1.00),
  ('g6-hard-1', 'q16', 'g6-multistep', 'ratio', 16, 'The ratio of boys to girls in a club is 4:7. There are 55 children in total. How many are girls?', '["20","28","35","40"]'::jsonb, '35', 1.00),
  ('g6-hard-1', 'q17', 'g6-measure-time', 'speed-distance-time', 17, 'A car travels 210 km in 3 hours at a constant speed. How far will it travel in 4.5 hours at the same speed?', '["280 km","300 km","315 km","350 km"]'::jsonb, '315 km', 1.00),
  ('g6-hard-1', 'q18', 'g6-area-volume', 'perimeter', 18, 'A rectangle has a perimeter of 74 cm and a length of 23 cm. What is its width?', '["12 cm","14 cm","16 cm","28 cm"]'::jsonb, '14 cm', 1.00),
  ('g6-hard-1', 'q19', 'g6-triangles-quads', 'triangle-angle-sum', 19, 'Two angles of a triangle measure 39° and 76°. What is the third angle?', '["55°","65°","75°","85°"]'::jsonb, '65°', 1.00),
  ('g6-hard-1', 'q20', 'g6-area-volume', 'volume', 20, 'A rectangular prism measures 8 cm × 5 cm × 6 cm. What is its volume?', '["190 cm³","220 cm³","240 cm³","260 cm³"]'::jsonb, '240 cm³', 1.00),
  ('g6-hard-1', 'q21', 'g6-multistep', 'multi-step', 21, 'A shop receives 24 boxes, each containing 36 notebooks. It sells 587 notebooks. How many notebooks remain?', '["267","277","287","297"]'::jsonb, '277', 1.00),
  ('g6-hard-1', 'q22', 'g6-algebra', 'equation', 22, 'A number is divided by 5, then 8 is added. The result is 21. What is the original number?', '["55","60","65","70"]'::jsonb, '65', 1.00),
  ('g6-hard-1', 'q23', 'g6-fraction-decimal', 'fraction-of-quantity', 23, 'A water tank is 2/5 full. After adding 30 litres, it becomes 7/10 full. What is the tank’s total capacity?', '["80 litres","90 litres","100 litres","120 litres"]'::jsonb, '100 litres', 1.00),
  ('g6-hard-1', 'q24', 'g6-statistics', 'mean', 24, 'The average of five numbers is 24. Four of the numbers are 18, 21, 25 and 29. What is the fifth number?', '["25","27","29","31"]'::jsonb, '27', 1.00),
  ('g6-hard-1', 'q25', 'g6-algebra', 'digit-puzzle', 25, 'A two-digit number has digits that add up to 12. Reversing its digits makes the number 18 greater than the original. What is the original number?', '["39","48","57","75"]'::jsonb, '57', 1.00);

update academy_private.diagnostic_tests set status = 'published' where id = 'g6-hard-1';

commit;
