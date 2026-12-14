-- Trusted, private multiple-choice diagnostic ingestion.
-- Grade 9 diagnostic test: g9-hard-1, 30 questions.
begin;

do $$
begin
  if exists (select 1 from academy_private.diagnostic_tests where id = 'g9-hard-1') then
    raise exception 'diagnostic test g9-hard-1 already exists';
  end if;
end $$;

insert into academy_private.diagnostic_tests (id, grade, title, status, min_questions)
values ('g9-hard-1', 9, 'მე-9 კლასი — საწყისი შეფასება', 'draft', 1);

insert into academy_private.diagnostic_skills (test_id, topic_id, skill_id) values
  ('g9-hard-1', 'g9-powers-roots-and-scientific-notation', 'exponent-rules'),
  ('g9-hard-1', 'g9-linear-equations', 'linear-equation'),
  ('g9-hard-1', 'g9-algebraic-identities-and-factorisation', 'factorization'),
  ('g9-hard-1', 'g9-quadratic-expressions-and-equations', 'quadratic-equation'),
  ('g9-hard-1', 'g9-polynomials-and-algebraic-fractions', 'algebraic-fraction'),
  ('g9-hard-1', 'g9-linear-inequalities', 'linear-inequality'),
  ('g9-hard-1', 'g9-linear-equations', 'consecutive-integers'),
  ('g9-hard-1', 'g9-systems-of-linear-equations', 'linear-system'),
  ('g9-hard-1', 'g9-linear-functions-and-graphs', 'function-evaluation'),
  ('g9-hard-1', 'g9-linear-functions-and-graphs', 'line-equation'),
  ('g9-hard-1', 'g9-linear-functions-and-graphs', 'intersection'),
  ('g9-hard-1', 'g9-transformations-and-analytic-geometry', 'distance-between-points'),
  ('g9-hard-1', 'g9-quadratic-expressions-and-equations', 'vertex'),
  ('g9-hard-1', 'g9-linear-functions-and-graphs', 'point-on-line'),
  ('g9-hard-1', 'g9-plane-geometry-and-angles', 'triangle-angle-sum'),
  ('g9-hard-1', 'g9-triangles-similarity-and-pythagoras', 'pythagorean-theorem'),
  ('g9-hard-1', 'g9-plane-geometry-and-angles', 'exterior-angle'),
  ('g9-hard-1', 'g9-circles-and-mensuration', 'circle-area'),
  ('g9-hard-1', 'g9-triangles-similarity-and-pythagoras', 'similar-triangle-area'),
  ('g9-hard-1', 'g9-circles-and-mensuration', 'cylinder-volume'),
  ('g9-hard-1', 'g9-plane-geometry-and-angles', 'rhombus-perimeter'),
  ('g9-hard-1', 'g9-circles-and-mensuration', 'sector-area'),
  ('g9-hard-1', 'g9-ratios-proportions-and-percentages', 'percent-change'),
  ('g9-hard-1', 'g9-ratios-proportions-and-percentages', 'mixture'),
  ('g9-hard-1', 'g9-statistics-probability-and-data-analysis', 'mean'),
  ('g9-hard-1', 'g9-statistics-probability-and-data-analysis', 'mean'),
  ('g9-hard-1', 'g9-statistics-probability-and-data-analysis', 'probability'),
  ('g9-hard-1', 'g9-statistics-probability-and-data-analysis', 'probability'),
  ('g9-hard-1', 'g9-plane-geometry-and-angles', 'rectangle-area'),
  ('g9-hard-1', 'g9-linear-functions-and-graphs', 'linear-model');

insert into academy_private.diagnostic_questions (test_id, id, topic_id, skill_id, position, prompt, options, answer, points) values
  ('g9-hard-1', 'q01', 'g9-powers-roots-and-scientific-notation', 'exponent-rules', 1, 'Simplify:
\[
\frac{2^5\cdot 2^{-2}}{2^{-1}}
\]', '["2", "4", "8", "16"]'::jsonb, '8', 1.00),
  ('g9-hard-1', 'q02', 'g9-linear-equations', 'linear-equation', 2, 'Solve:
\[
3(2x-5)-2(x+4)=17
\]', '["6", "7", "8", "9"]'::jsonb, '8', 1.00),
  ('g9-hard-1', 'q03', 'g9-algebraic-identities-and-factorisation', 'factorization', 3, 'Factor completely:
\[
2x^2-7x+3
\]', '["\\((2x-1)(x-3)\\)", "\\((2x+1)(x-3)\\)", "\\((2x-3)(x-1)\\)", "\\((x-1)(2x-3)\\)"]'::jsonb, '\((2x-1)(x-3)\)', 1.00),
  ('g9-hard-1', 'q04', 'g9-quadratic-expressions-and-equations', 'quadratic-equation', 4, 'Solve:
\[
x^2-5x-14=0
\]', '["\\(x=7,-2\\)", "\\(x=-7,2\\)", "\\(x=7,2\\)", "\\(x=-7,-2\\)"]'::jsonb, '\(x=7,-2\)', 1.00),
  ('g9-hard-1', 'q05', 'g9-polynomials-and-algebraic-fractions', 'algebraic-fraction', 5, 'Simplify, where \(x\ne 3,-3\):
\[
\frac{x^2-9}{x-3}-\frac{6}{x+3}
\]', '["\\(x+3-\\frac{6}{x+3}\\)", "\\(x-3-\\frac{6}{x+3}\\)", "\\(x+3-\\frac{6}{x-3}\\)", "\\(x-3+\\frac{6}{x+3}\\)"]'::jsonb, '\(x+3-\frac{6}{x+3}\)', 1.00),
  ('g9-hard-1', 'q06', 'g9-linear-inequalities', 'linear-inequality', 6, 'Solve the inequality:
\[
5-2x<13
\]', '["\\(x<-4\\)", "\\(x>-4\\)", "\\(x<4\\)", "\\(x>4\\)"]'::jsonb, '\(x>-4\)', 1.00),
  ('g9-hard-1', 'q07', 'g9-linear-equations', 'consecutive-integers', 7, 'The sum of two consecutive positive integers is 73. What is the larger integer?', '["35", "36", "37", "38"]'::jsonb, '37', 1.00),
  ('g9-hard-1', 'q08', 'g9-systems-of-linear-equations', 'linear-system', 8, 'Solve the system:
\[
\begin{cases}
2x+3y=17\\
x-y=1
\end{cases}
\]', '["\\(x=4,\\ y=3\\)", "\\(x=5,\\ y=4\\)", "\\(x=6,\\ y=5\\)", "\\(x=3,\\ y=2\\)"]'::jsonb, '\(x=4,\ y=3\)', 1.00),
  ('g9-hard-1', 'q09', 'g9-linear-functions-and-graphs', 'function-evaluation', 9, 'If \(f(x)=2x^2-3x+1\), find \(f(-2)\).', '["3", "7", "15", "11"]'::jsonb, '15', 1.00),
  ('g9-hard-1', 'q10', 'g9-linear-functions-and-graphs', 'line-equation', 10, 'A line passes through \((-2,5)\) and \((4,-7)\). What is its equation?', '["\\(y=-2x+1\\)", "\\(y=2x+1\\)", "\\(y=-2x-1\\)", "\\(y=2x-1\\)"]'::jsonb, '\(y=-2x+1\)', 1.00),
  ('g9-hard-1', 'q11', 'g9-linear-functions-and-graphs', 'intersection', 11, 'Find the intersection point of:
\[
y=3x-4,\qquad y=-x+8
\]', '["\\((2,2)\\)", "\\((3,5)\\)", "\\((3,1)\\)", "\\((4,8)\\)"]'::jsonb, '\((3,5)\)', 1.00),
  ('g9-hard-1', 'q12', 'g9-transformations-and-analytic-geometry', 'distance-between-points', 12, 'Find the distance between \(A(-3,2)\) and \(B(5,8)\).', '["8", "10", "12", "14"]'::jsonb, '10', 1.00),
  ('g9-hard-1', 'q13', 'g9-quadratic-expressions-and-equations', 'vertex', 13, 'A quadratic function is \(y=x^2-6x+5\). What is the \(x\)-coordinate of its vertex?', '["\\(-3\\)", "3", "5", "6"]'::jsonb, '3', 1.00),
  ('g9-hard-1', 'q14', 'g9-linear-functions-and-graphs', 'point-on-line', 14, 'Which point lies on the line \(2x-3y=12\)?', '["\\((3,-2)\\)", "\\((0,4)\\)", "\\((6,0)\\)", "\\((3,2)\\)"]'::jsonb, '\((3,-2)\)', 1.00),
  ('g9-hard-1', 'q15', 'g9-plane-geometry-and-angles', 'triangle-angle-sum', 15, 'The angles of a triangle are in the ratio \(2:3:4\). Find the largest angle.', '["\\(40^\\circ\\)", "\\(60^\\circ\\)", "\\(80^\\circ\\)", "\\(90^\\circ\\)"]'::jsonb, '\(80^\circ\)', 1.00),
  ('g9-hard-1', 'q16', 'g9-triangles-similarity-and-pythagoras', 'pythagorean-theorem', 16, 'A right triangle has hypotenuse 17 cm and one leg 8 cm. Find the other leg.', '["9 cm", "12 cm", "15 cm", "16 cm"]'::jsonb, '15 cm', 1.00),
  ('g9-hard-1', 'q17', 'g9-plane-geometry-and-angles', 'exterior-angle', 17, 'The exterior angle of a triangle is \(125^\circ\). One of the two opposite interior angles is \(48^\circ\). Find the other.', '["\\(67^\\circ\\)", "\\(73^\\circ\\)", "\\(77^\\circ\\)", "\\(83^\\circ\\)"]'::jsonb, '\(73^\circ\)', 1.00),
  ('g9-hard-1', 'q18', 'g9-circles-and-mensuration', 'circle-area', 18, 'A circle has circumference \(18\pi\) cm. Find its area.', '["\\(18\\pi\\text{ cm}^2\\)", "\\(36\\pi\\text{ cm}^2\\)", "\\(81\\pi\\text{ cm}^2\\)", "\\(324\\pi\\text{ cm}^2\\)"]'::jsonb, '\(81\pi\text{ cm}^2\)', 1.00),
  ('g9-hard-1', 'q19', 'g9-triangles-similarity-and-pythagoras', 'similar-triangle-area', 19, 'Two similar triangles have corresponding side lengths in the ratio \(3:5\). The smaller triangle has area \(27\text{ cm}^2\). Find the area of the larger triangle.', '["\\(45\\text{ cm}^2\\)", "\\(60\\text{ cm}^2\\)", "\\(75\\text{ cm}^2\\)", "\\(90\\text{ cm}^2\\)"]'::jsonb, '\(75\text{ cm}^2\)', 1.00),
  ('g9-hard-1', 'q20', 'g9-circles-and-mensuration', 'cylinder-volume', 20, 'A cylinder has radius 4 cm and height 9 cm. Find its volume.', '["\\(36\\pi\\text{ cm}^3\\)", "\\(72\\pi\\text{ cm}^3\\)", "\\(144\\pi\\text{ cm}^3\\)", "\\(288\\pi\\text{ cm}^3\\)"]'::jsonb, '\(144\pi\text{ cm}^3\)', 1.00),
  ('g9-hard-1', 'q21', 'g9-plane-geometry-and-angles', 'rhombus-perimeter', 21, 'The diagonals of a rhombus are 10 cm and 24 cm. Find its perimeter.', '["26 cm", "48 cm", "52 cm", "68 cm"]'::jsonb, '52 cm', 1.00),
  ('g9-hard-1', 'q22', 'g9-circles-and-mensuration', 'sector-area', 22, 'A sector has radius 6 cm and central angle \(120^\circ\). Find its area.', '["\\(6\\pi\\text{ cm}^2\\)", "\\(12\\pi\\text{ cm}^2\\)", "\\(18\\pi\\text{ cm}^2\\)", "\\(24\\pi\\text{ cm}^2\\)"]'::jsonb, '\(12\pi\text{ cm}^2\)', 1.00),
  ('g9-hard-1', 'q23', 'g9-ratios-proportions-and-percentages', 'percent-change', 23, 'A price is increased by 20% and then reduced by 20%. The final price is ₾96. What was the original price?', '["₾96", "₾100", "₾104", "₾120"]'::jsonb, '₾100', 1.00),
  ('g9-hard-1', 'q24', 'g9-ratios-proportions-and-percentages', 'mixture', 24, 'A solution contains 30% salt. How much water must be added to 20 liters of this solution to make it 20% salt?', '["5 liters", "8 liters", "10 liters", "15 liters"]'::jsonb, '10 liters', 1.00),
  ('g9-hard-1', 'q25', 'g9-statistics-probability-and-data-analysis', 'mean', 25, 'The mean of five numbers is 18. Four of them are 12, 16, 20, and 25. Find the fifth number.', '["15", "17", "18", "20"]'::jsonb, '17', 1.00),
  ('g9-hard-1', 'q26', 'g9-statistics-probability-and-data-analysis', 'mean', 26, 'The numbers \(4, 7, 7, 9, 13, x\) have a mean of 9. Find \(x\).', '["12", "14", "16", "18"]'::jsonb, '16', 1.00),
  ('g9-hard-1', 'q27', 'g9-statistics-probability-and-data-analysis', 'probability', 27, 'A bag contains 5 red, 4 blue, and 3 green balls. One ball is selected at random. What is the probability that it is **not blue**?', '["\\(\\frac13\\)", "\\(\\frac12\\)", "\\(\\frac23\\)", "\\(\\frac34\\)"]'::jsonb, '\(\frac23\)', 1.00),
  ('g9-hard-1', 'q28', 'g9-statistics-probability-and-data-analysis', 'probability', 28, 'Two fair six-sided dice are rolled. What is the probability that their sum is 9?', '["\\(\\frac1{12}\\)", "\\(\\frac19\\)", "\\(\\frac16\\)", "\\(\\frac29\\)"]'::jsonb, '\(\frac19\)', 1.00),
  ('g9-hard-1', 'q29', 'g9-plane-geometry-and-angles', 'rectangle-area', 29, 'A rectangle has a perimeter of 34 cm. Its length is 3 cm greater than its width. Find its area.', '["\\(60\\text{ cm}^2\\)", "\\(63\\text{ cm}^2\\)", "\\(70\\text{ cm}^2\\)", "\\(72\\text{ cm}^2\\)"]'::jsonb, '\(63\text{ cm}^2\)', 1.00),
  ('g9-hard-1', 'q30', 'g9-linear-functions-and-graphs', 'linear-model', 30, 'A taxi charges a fixed fee plus a constant price per kilometer. A 4 km trip costs ₾10, and a 10 km trip costs ₾22. How much does a 15 km trip cost?', '["₾28", "₾30", "₾32", "₾35"]'::jsonb, '₾32', 1.00);

update academy_private.diagnostic_tests set status = 'published' where id = 'g9-hard-1';

commit;