import { lesson, q, welcome } from './g1-foundation-helpers';
import { screen } from './g1-counting-helpers';
import type { Activity, Lesson, ResponseSpec } from '../types';

/**
 * Ten additional Grade 8 lessons, each with exactly seven interactive screens.
 * They follow the same convention as the other `gX-interactive-ten` sets: the
 * content is registered in `LESSON_CONTENT` but is not part of the grade's
 * catalog schedule, so no existing catalog lesson is replaced.
 *
 * Screen 1 discovers a pattern, screens 2–5 build the rule, screen 6 corrects a
 * typical error, screen 7 is a multi-step challenge. Every screen is a question:
 * no screen is static text.
 */

const fallback = 'Look again at the step you used and try once more.';

const pick = (
  id: string,
  stage: 'practice' | 'check',
  prompt: string,
  options: string[],
  right: number,
  explanation: string,
  hints: string[],
): Activity => ({
  ...q(id, stage, prompt, { type: 'choice', options: options.map((text, i) => ({ id: String(i), text })), answer: String(right) }, explanation, hints),
  fallbackFeedback: hints[0] ?? fallback,
});

const typed = (
  id: string,
  stage: 'practice' | 'check',
  prompt: string,
  answer: number,
  explanation: string,
  hints: string[],
  unit?: string,
): Activity => ({
  ...q(id, stage, prompt, { type: 'numeric', answer, ...(unit ? { unit } : {}) } as ResponseSpec, explanation, hints),
  fallbackFeedback: hints[0] ?? fallback,
});

const blank = (
  id: string,
  stage: 'practice' | 'check',
  prompt: string,
  template: string,
  answers: number[],
  explanation: string,
  hints: string[],
): Activity => ({
  ...q(id, stage, prompt, { type: 'blanks', template, answers }, explanation, hints),
  fallbackFeedback: hints[0] ?? fallback,
});

/** Seven screens, each with at least one question. */
const seven = (id: string, objective: string, screens: Activity[][], next?: string): Lesson => ({
  ...lesson(id, objective, screens.flatMap((items, index) => screen(index + 1, ...items)), 2, [objective]),
  minutes: 15,
  screenCount: 7,
  mascot: { complete: 'Good work. Try the practice questions next.', retry: 'Errors are part of learning. Try again.' },
  ...(next ? { nextPreview: { label: 'Next lesson', lessonId: next } } : {}),
});

export const g8UniqueTenLessons: Lesson[] = [
  // ── 1. laws of integer exponents ──────────────────────────────────────────
  seven('g8-u22-l1', 'Simplify expressions involving powers.', [
    [welcome('Laws of exponents', 'Multiply, divide and raise powers using the exponent laws.'),
      typed('s1', 'practice', 'Look at 2³ = 8, 2⁴ = 16, 2⁵ = ?. Each power multiplies by 2. What is 2⁵?', 32, '2⁵ = 2 × 2 × 2 × 2 × 2 = 32. The exponent counts the factors.', ['16 × 2 = ?', 'Multiply the last value by 2.'])],
    [typed('s2', 'practice', 'Multiply powers with the same base: 3⁴ × 3². What is the exponent of the answer?', 6, '3⁴ × 3² = 3⁶ = 729. Adding the exponents joins the factors.', ['Count the four 3s, then the two 3s.', '4 + 2 = ?'])],
    [typed('s3', 'practice', 'Divide powers with the same base: 5⁷ ÷ 5³. What is the exponent of the answer?', 4, '5⁷ ÷ 5³ = 5⁴ = 625. Subtracting cancels three factors.', ['Write seven 5s over three 5s.', '7 − 3 = ?'])],
    [typed('s4', 'practice', 'Power of a power: (2³)⁴ = 2ˣ. What is x?', 12, '(2³)⁴ = 2¹² = 4096. Four copies of 2³ hold twelve factors of 2.', ['Each bracket holds three factors.', 'Four groups of three.'])],
    [pick('s5', 'practice', 'Simplify 2x⁵ · 3x³.', ['6x⁸', '6x¹⁵', '5x⁸'], 0, 'Multiply the numbers (2 × 3 = 6) and add the exponents (5 + 3 = 8), so 6x⁸.', ['Handle numbers and powers separately.', 'Add the exponents.'])],
    [pick('s6', 'check', 'A student wrote 8x⁵ ÷ 2x² = 4x⁷. What is the correct answer, and what went wrong?', ['4x³ — the exponents must be subtracted', '4x⁷ — the answer is right', '4x¹⁰ — the exponents must be multiplied'], 0, '8 ÷ 2 = 4 and 5 − 2 = 3, so the answer is 4x³. Dividing subtracts exponents; it does not add them.', [])],
    [pick('s7', 'check', 'Challenge: simplify (x⁸ × x²) ÷ x⁵, where x ≠ 0.', ['x⁵', 'x¹¹', 'x¹⁵'], 0, 'x⁸ × x² = x¹⁰, then x¹⁰ ÷ x⁵ = x⁵. Multiply inside the bracket, divide by the last power.', [])],
  ], 'g8-u22-l2'),

  // ── 2. scientific notation ────────────────────────────────────────────────
  seven('g8-u22-l2', 'Represent very large and very small numbers using powers of ten.', [
    [welcome('Scientific notation', 'Write very large and very small numbers with powers of ten.'),
      pick('s1', 'practice', 'Which number is larger: 45,300,000 or 4,530,000?', ['45,300,000', '4,530,000', 'They are equal'], 0, '45,300,000 has one more digit before the decimal point, so it is ten times larger.', ['Compare how many digits each number has.', 'More digits on the left means a larger number.'])],
    [typed('s2', 'practice', 'Positive powers move the point right, negative powers move it left. Write 10⁻³ as a decimal.', 0.001, '10⁻³ = 1/1000 = 0.001.', ['A negative exponent means a reciprocal.', 'Divide 1 by 1000.'])],
    [pick('s3', 'practice', 'Write 7,200,000 in scientific notation.', ['7.2 × 10⁶', '7.2 × 10⁵', '72 × 10⁵'], 0, 'Move the point six places left to get 7.2, so 7,200,000 = 7.2 × 10⁶.', ['Count the places from 7,200,000 to 7.2.'])],
    [pick('s4', 'practice', 'Write 0.00045 in scientific notation.', ['4.5 × 10⁻⁴', '4.5 × 10⁻³', '45 × 10⁻⁵'], 0, 'Move the point four places right to get 4.5, so 0.00045 = 4.5 × 10⁻⁴.', ['Moving right gives a negative exponent.', 'Count the places to 4.5.'])],
    [pick('s5', 'practice', 'Which is greater: 6.1 × 10⁴ or 5.9 × 10⁵?', ['6.1 × 10⁴', '5.9 × 10⁵', 'They are equal'], 1, '10⁵ is ten times 10⁴, so 5.9 × 10⁵ = 590,000 is larger than 6.1 × 10⁴ = 61,000.', ['Compare the powers of ten first.', 'A bigger exponent wins here.'])],
    [pick('s6', 'check', 'Multiply (2 × 10³)(4 × 10⁵) and express the answer in scientific notation.', ['8 × 10⁸', '8 × 10¹⁵', '6 × 10⁸'], 0, 'Multiply the coefficients (2 × 4 = 8) and add the exponents (3 + 5 = 8): 8 × 10⁸.', [])],
    [pick('s7', 'check', 'Two measurements are 3 × 10⁻⁶ m and 5 × 10⁻⁶ m. Which statement is true?', ['5 × 10⁻⁶ m is longer by 2 × 10⁻⁶ m', '3 × 10⁻⁶ m is longer by 2 × 10⁻⁶ m', 'The two lengths are equal'], 0, 'Both share the power 10⁻⁶, so compare 5 and 3: the second is longer by 2 × 10⁻⁶ m = 0.000002 m.', [])],
  ], 'g8-u22-l3'),

  // ── 3. square of a sum and a difference ───────────────────────────────────
  seven('g8-u22-l3', 'Expand algebraic expressions using the square identities.', [
    [welcome('Square of a sum', 'Expand (a + b)² and (a − b)² with the area model.'),
      blank('s1', 'practice', 'A square has side a + b with a = 3 and b = 4. Find the side and the area.', 'The side is 3 + 4 = {1}, so the area is {2}.', [7, 49], 'The side is 3 + 4 = 7, so the area is 7² = 49. The same square is a² + 2ab + b² = 9 + 24 + 16 = 49.', ['First find the side length.', 'Square the side.'])],
    [pick('s2', 'practice', 'Which identity is correct for the square of a sum?', ['(a + b)² = a² + 2ab + b²', '(a + b)² = a² + b²', '(a + b)² = a² + ab + b²'], 0, 'A square of side a + b holds one a² square, one b² square and two ab rectangles.', ['Two rectangles have area ab each.'])],
    [typed('s3', 'practice', 'In the area model with a = 3 and b = 4, what is the total area of the two ab rectangles? That is the middle term 2ab.', 24, '2ab = 2 × 3 × 4 = 24, so the middle term is 24.', ['First find ab.', 'Double it.'])],
    [pick('s4', 'practice', 'Expand (x + 3)².', ['x² + 6x + 9', 'x² + 9', 'x² + 3x + 9'], 0, '(x + 3)² = x² + 2 · x · 3 + 3² = x² + 6x + 9.', ['The middle term is 2 × x × 3.'])],
    [pick('s5', 'practice', 'Which identity is correct for the square of a difference?', ['(a − b)² = a² − 2ab + b²', '(a − b)² = a² − b²', '(a − b)² = a² − 2ab − b²'], 0, 'The square of a difference has a minus middle term, but b² is still added: (a − b)² = a² − 2ab + b².', ['Only the middle term is negative.'])],
    [pick('s6', 'check', 'A student wrote (x + 5)² = x² + 25. What is the correct expansion?', ['x² + 10x + 25', 'x² + 25', 'x² + 5x + 25'], 0, '(x + 5)² = x² + 2 · x · 5 + 25 = x² + 10x + 25. The middle term is missing.', [])],
    [pick('s7', 'check', 'Expand and simplify (2x + 3)² − (2x − 3)².', ['24x', '12x', '24x + 18'], 0, '(2x + 3)² = 4x² + 12x + 9 and (2x − 3)² = 4x² − 12x + 9. Subtracting gives 12x + 12x = 24x.', [])],
  ], 'g8-u22-l4'),

  // ── 4. difference of two squares ──────────────────────────────────────────
  seven('g8-u22-l4', 'Factor expressions using the difference-of-squares identity.', [
    [welcome('Difference of squares', 'Factor a² − b² with the difference-of-squares identity.'),
      blank('s1', 'practice', 'Fill the pattern: 3² − 2² = 9 − 4 and 4² − 3² = 16 − 9.', '3² − 2² = {1} = 3 + 2, so 4² − 3² = {2} = 4 + 3.', [5, 7], 'Each difference equals the sum of the two numbers: 5 = 3 + 2 and 7 = 4 + 3. When a − b = 1, a² − b² = a + b.', ['Subtract the squares first.', 'Add the two numbers and compare.'])],
    [pick('s2', 'practice', 'A big square of side a has a small square of side b cut from one corner. The L-shape can be cut and rearranged into which rectangle?', ['A rectangle (a − b) wide and (a + b) long', 'A rectangle a wide and b long', 'A square of side a − b'], 0, 'The L-shape has the same area as a rectangle with sides a − b and a + b, so a² − b² = (a − b)(a + b).', ['The long side is a + b.', 'The short side is the difference of the sides.'])],
    [pick('s3', 'practice', 'Which identity is the difference of two squares?', ['a² − b² = (a − b)(a + b)', 'a² − b² = (a − b)²', 'a² + b² = (a + b)(a + b)'], 0, 'Multiplying (a − b)(a + b) gives a² + ab − ab − b² = a² − b². The middle terms cancel.', ['Multiply the brackets out and cancel.'])],
    [pick('s4', 'practice', 'Factor x² − 25.', ['(x − 5)(x + 5)', '(x − 5)²', '(x − 25)(x + 1)'], 0, '25 = 5², so x² − 25 = (x − 5)(x + 5).', ['Write 25 as a square first.'])],
    [pick('s5', 'practice', 'Factor 9x² − 16.', ['(3x − 4)(3x + 4)', '(9x − 4)(x + 4)', '(3x − 16)(3x + 1)'], 0, '9x² = (3x)² and 16 = 4², so 9x² − 16 = (3x − 4)(3x + 4).', ['Take the square root of each part.'])],
    [pick('s6', 'check', 'Why can x² + 16 not be factorised with the difference-of-squares identity over the real numbers?', ['It is a sum of squares, not a difference, and no real numbers give a negative product', 'Because 16 is not a perfect square', 'Because x² is negative for some x'], 0, 'The identity needs a minus sign. x² + 16 is a sum of two squares and does not factor into real linear factors.', [])],
    [pick('s7', 'check', 'Simplify (x² − 49) ÷ (x − 7), stating the restriction.', ['x + 7, where x ≠ 7', 'x − 7, where x ≠ 7', 'x + 7 for every x'], 0, 'x² − 49 = (x − 7)(x + 7). The factor (x − 7) cancels, so the result is x + 7, but x = 7 makes the original division invalid.', [])],
  ], 'g8-u22-l5'),

  // ── 5. linear equations with fractions ────────────────────────────────────
  seven('g8-u22-l5', 'Solve equations that contain fractional expressions.', [
    [welcome('Equations with fractions', 'Keep both sides balanced and clear the fractions.'),
      pick('s1', 'practice', 'An equation is like a balanced scale. What keeps it balanced?', ['Doing the same operation to both sides', 'Doing any operation to one side only', 'Changing only the left side'], 0, 'Both sides must change in the same way, so the balance and the solution stay true.', ['Think of a scale with equal weights.'])],
    [typed('s2', 'practice', 'Solve x/3 = 5. What is x?', 15, 'Multiply both sides by 3: x = 15.', ['Undo the division by 3.', '5 × 3 = ?'])],
    [typed('s3', 'practice', 'Solve x/2 + x/3 = 10. What is x?', 12, 'Multiply every term by 6: 3x + 2x = 60, so 5x = 60 and x = 12.', ['Multiply the whole equation by 6.', '3x + 2x = 5x.'])],
    [typed('s4', 'practice', 'Solve (x − 2)/4 = 3. What is x?', 14, 'Multiply by 4: x − 2 = 12, so x = 14.', ['Multiply both sides by 4.', 'Then add 2.'])],
    [typed('s5', 'practice', 'Solve x/2 + 3 = x/4 + 6. What is x?', 12, 'Multiply by 4: 2x + 12 = x + 24, so x = 12.', ['Multiply every term by 4.', 'Collect the x terms on one side.'])],
    [pick('s6', 'check', 'Substitute x = 5 into x/2 + 3 = x/4 + 6. What do you find?', ['It is not a solution: 5.5 ≠ 7.25', 'It is a solution: both sides are 5.5', 'It is not a solution: 8 ≠ 9'], 0, 'The left side is 2.5 + 3 = 5.5 and the right side is 1.25 + 6 = 7.25. The sides differ, so x = 5 does not work.', [])],
    [typed('s7', 'check', '(2x − 1)/3 − (x + 2)/4 = 2. Solve for x.', 6.8, 'Multiply by 12: 4(2x − 1) − 3(x + 2) = 24, so 8x − 4 − 3x − 6 = 24, 5x = 34 and x = 6.8.', [])],
  ], 'g8-u22-l6'),

  // ── 6. direct and inverse proportionality ─────────────────────────────────
  seven('g8-u22-l6', 'Recognise and solve direct and inverse proportion problems.', [
    [welcome('Direct and inverse proportion', 'Find the constant of proportionality and use it.'),
      blank('s1', 'practice', 'Three identical books cost ₾36. Find the price of one book and of five books.', 'One book costs {1} ₾, so five books cost {2} ₾.', [12, 60], 'One book costs 36 ÷ 3 = ₾12, so five books cost 5 × 12 = ₾60.', ['Find the price of one book.', 'Multiply by five.'])],
    [typed('s2', 'practice', 'A direct proportion has y = 4x. What is y when x = 7?', 28, 'y = 4 × 7 = 28. The constant of proportionality is 4.', ['Multiply 7 by 4.'])],
    [pick('s3', 'practice', 'The table for y = 4x holds (1, 4), (2, 8), (4, 16). Which point also lies on the line?', ['(3, 12)', '(3, 7)', '(6, 20)'], 0, 'y = 4x means the second number is four times the first, and 4 × 3 = 12.', ['Multiply the first number by 4.'])],
    [typed('s4', 'practice', 'Six workers finish a task in 10 hours. Assuming equal output, how long do 12 workers take?', 5, 'The work needs 60 worker-hours. Twelve workers need 60 ÷ 12 = 5 hours. Doubling the workers halves the time.', ['Find the total work in worker-hours.', 'Divide by the new number of workers.'], 'hours')],
    [typed('s5', 'practice', 'Compare y = 3x and y = 12/x. At which positive x do the two graphs meet?', 2, 'Set 3x = 12/x, so 3x² = 12, x² = 4 and x = 2. Both give y = 6.', ['Set the two expressions equal.', 'Divide by 3 and take the positive root.'])],
    [pick('s6', 'check', 'y is inversely proportional to x, and y = 6 when x = 4. Which equation fits?', ['y = 24/x', 'y = 1.5x', 'y = 2.5/x'], 0, 'For inverse proportion k = xy = 6 × 4 = 24, so y = 24/x.', [])],
    [typed('s7', 'check', 'Six identical machines finish a task in 10 hours. How long do 15 machines take, at equal productivity?', 4, 'The task needs 60 machine-hours, so 15 machines need 60 ÷ 15 = 4 hours.', [])],
  ], 'g8-u22-l7'),

  // ── 7. systems of two linear equations ────────────────────────────────────
  seven('g8-u22-l7', 'Solve pairs of linear equations graphically and algebraically.', [
    [welcome('Systems of equations', 'Find the pair of values that satisfies both equations.'),
      pick('s1', 'practice', 'Two numbers add to 12. The first is 4 more than the second. Which pair works?', ['8 and 4', '7 and 5', '9 and 3'], 0, '8 + 4 = 12 and 8 − 4 = 4, so the numbers are 8 and 4.', ['Check the sum first.', 'Then check the difference.'])],
    [pick('s2', 'practice', 'Which pair of equations describes "the sum is 12 and the first is 4 more than the second"?', ['x + y = 12 and x − y = 4', 'x + y = 12 and x + y = 4', 'x − y = 12 and x + y = 4'], 0, 'The sum condition is x + y = 12; "4 more" means their difference is 4, so x − y = 4.', ['"More" is a difference.'])],
    [pick('s3', 'practice', 'The graphs of y = 2x + 1 and y = −x + 7 cross at one point. Which point is it?', ['(2, 5)', '(3, 7)', '(1, 3)'], 0, 'At the crossing 2x + 1 = −x + 7, so 3x = 6 and x = 2. Then y = 2(2) + 1 = 5.', ['Set the two right sides equal.', 'Check both equations with the point.'])],
    [typed('s4', 'practice', 'Solve y = 2x + 1 and x + y = 10 by substitution. What is x?', 3, 'Substitute: x + (2x + 1) = 10, so 3x = 9 and x = 3. Then y = 7.', ['Replace y in the second equation.', 'Collect the x terms.'])],
    [pick('s5', 'practice', 'Solve 2x + y = 11 and 2x − y = 5 by elimination.', ['x = 4, y = 3', 'x = 3, y = 4', 'x = 5, y = 1'], 0, 'Adding removes y: 4x = 16, so x = 4. Then 2(4) + y = 11 gives y = 3.', ['Add the two equations.', 'Check the answer in both equations.'])],
    [pick('s6', 'check', 'Two straight lines are parallel and different. How many solutions does the system have?', ['No solution', 'Exactly one solution', 'Infinitely many solutions'], 0, 'Parallel different lines never meet, so no pair of values satisfies both. Infinitely many solutions happen only when the lines are identical.', [])],
    [pick('s7', 'check', 'Solve 3x + 2y = 16 and x − y = 2, then verify both equations.', ['x = 4, y = 2', 'x = 2, y = 4', 'x = 6, y = 2'], 0, 'From x = y + 2: 3(y + 2) + 2y = 16, so 5y = 10 and y = 2, x = 4. Check: 12 + 4 = 16 and 4 − 2 = 2.', [])],
  ], 'g8-u22-l8'),

  // ── 8. Pythagorean theorem applications ───────────────────────────────────
  seven('g8-u22-l8', 'Apply the Pythagorean theorem to find missing side lengths.', [
    [welcome('Pythagoras in problems', 'Find the hypotenuse and the missing leg.'),
      pick('s1', 'practice', 'In a right triangle, which side is the hypotenuse?', ['The side opposite the right angle, and the longest side', 'The shortest side', 'Either of the two legs'], 0, 'The hypotenuse is opposite the right angle and is always the longest side.', ['Find the right angle first.'])],
    [typed('s2', 'practice', 'Squares are drawn on the legs of a right triangle with legs 3 cm and 4 cm. Their areas are 9 cm² and 16 cm². What is the area of the square on the hypotenuse?', 25, '9 + 16 = 25 cm², so the hypotenuse is 5 cm because 5² = 25.', ['Add the two areas.', 'The square on the hypotenuse has that area.'])],
    [typed('s3', 'practice', 'A right triangle has legs 6 cm and 8 cm. Find the hypotenuse.', 10, '6² + 8² = 36 + 64 = 100, so c = √100 = 10 cm.', ['Square both legs and add.', 'Take the square root.'], 'cm')],
    [typed('s4', 'practice', 'The hypotenuse is 13 cm and one leg is 5 cm. Find the other leg.', 12, '13² − 5² = 169 − 25 = 144, so the leg is 12 cm.', ['Subtract the known square.', 'Take the square root.'], 'cm')],
    [pick('s5', 'practice', 'Is a triangle with sides 7, 24 and 25 right-angled?', ['Yes, because 7² + 24² = 25²', 'No, because 7² + 24² ≠ 25²', 'Only if the longest side is 24'], 0, '49 + 576 = 625 = 25², so the triangle is right-angled with 25 as the hypotenuse.', ['Test the two shorter sides.', 'Compare with the longest side squared.'])],
    [typed('s6', 'check', 'A rectangular screen measures 9 cm by 12 cm. How long is its diagonal?', 15, '9² + 12² = 81 + 144 = 225, so the diagonal is 15 cm.', [], 'cm')],
    [typed('s7', 'check', 'A rectangular field measures 20 m by 21 m. Find the length of its diagonal.', 29, '20² + 21² = 400 + 441 = 841, so the diagonal is 29 m.', [], 'm')],
  ], 'g8-u22-l9'),

  // ── 9. circle geometry: central and inscribed angles ──────────────────────
  seven('g8-u22-l9', 'Calculate angles using central and inscribed angle relationships.', [
    [welcome('Angles in a circle', 'Relate central angles, arcs and inscribed angles.'),
      pick('s1', 'practice', 'What is the straight line from the centre of a circle to a point on the circle called?', ['A radius', 'A chord', 'A diameter'], 0, 'A radius joins the centre to the circle. A chord joins two points on the circle, and a diameter is the longest chord through the centre.', ['Check where the line starts.'])],
    [typed('s2', 'practice', 'A central angle is 80°. What is the measure of the arc it intercepts?', 80, 'A central angle and its intercepted arc have the same measure in degrees: 80°.', ['The angle is measured at the centre.', 'The arc uses the same number of degrees.'])],
    [blank('s3', 'practice', 'Three angles meet at the centre of a circle and fill it: 120°, 95° and x. Find x.', 'x = 360 − 120 − 95 = {1}°.', [145], 'Angles around a point total 360°, so x = 360 − 120 − 95 = 145°.', ['Angles around a point add to 360°.', 'Subtract both known angles.'])],
    [pick('s4', 'practice', 'A central angle and an inscribed angle stand on the same arc. How are they related?', ['The inscribed angle is half the central angle', 'The inscribed angle equals the central angle', 'The inscribed angle is twice the central angle'], 0, 'Both intercept the same arc, and the inscribed angle is exactly half the central angle.', ['Test it with a central angle of 100°.'])],
    [typed('s5', 'practice', 'A central angle is 100°. What is the inscribed angle standing on the same arc?', 50, 'The inscribed angle is half of 100°, so 50°.', ['Halve the central angle.'], '°')],
    [pick('s6', 'check', 'An inscribed angle stands on a diameter. What is its measure?', ['90°', '180°', '45°'], 0, 'The central angle on a diameter is 180°, so the inscribed angle is 180 ÷ 2 = 90° (Thales\'s theorem).', [])],
    [typed('s7', 'check', 'An inscribed angle stands on a minor arc whose central angle is 136°. Find the inscribed angle.', 68, '136 ÷ 2 = 68°, because the inscribed angle is half the central angle on the same arc.', [], '°')],
  ], 'g8-u22-l10'),

  // ── 10. probability of combined events ────────────────────────────────────
  seven('g8-u22-l10', 'Calculate probabilities using sample spaces, tree diagrams and independent events.', [
    [welcome('Combined events', 'Count outcomes and multiply probabilities for two stages.'),
      typed('s1', 'practice', 'A spinner has 4 equal sections and a die has 6 faces. You spin once and roll once. How many outcomes are possible?', 24, 'Each of the 4 spinner results can pair with each of the 6 die results: 4 × 6 = 24 outcomes.', ['Multiply the number of results in each stage.'])],
    [typed('s2', 'practice', 'In the same 4 × 6 sample space, how many outcomes have spinner result 2 and an even number on the die?', 3, 'The spinner is fixed at 2, and the even results are 2, 4 and 6, which gives 3 outcomes.', ['List the even die results.', 'Keep the spinner result fixed.'])],
    [pick('s3', 'practice', 'A fair six-sided die is rolled. What is the probability of an even number?', ['1/2', '1/3', '2/3'], 0, 'The even results are 2, 4 and 6, so the probability is 3/6 = 1/2.', ['Count the even results.', 'Divide by all six results.'])],
    [pick('s4', 'practice', 'For independent events, probabilities multiply. If P(A) = 1/2 and P(B) = 1/3, what is P(A and B)?', ['1/6', '5/6', '2/3'], 0, 'Independent events multiply: 1/2 × 1/3 = 1/6.', ['Multiply the numerators and the denominators.'])],
    [pick('s5', 'practice', 'A fair coin is tossed twice. A tree diagram shows HH, HT, TH and TT. What is P(exactly one head)?', ['1/2', '1/4', '3/4'], 0, 'HT and TH are the two outcomes with exactly one head, so P = 2/4 = 1/2.', ['List the four outcomes.', 'Count those with one head.'])],
    [typed('s6', 'check', 'P(A) = 0.35. Use P(not A) = 1 − P(A). What is P(not A)?', 0.65, 'P(not A) = 1 − 0.35 = 0.65.', [])],
    [pick('s7', 'check', 'A fair die is rolled twice. What is the probability that both results are greater than 4?', ['1/9', '1/3', '2/9'], 0, 'Greater than 4 means 5 or 6, so P = 2/6 = 1/3 in each roll. Independent rolls: 1/3 × 1/3 = 1/9.', [])],
  ]),
];
