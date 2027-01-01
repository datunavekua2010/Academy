import {GRADE8_YEAR_END_LESSONS} from '../grade8-year-end-design';
import {GRADE8_GEOMETRY_LESSONS} from '../grade8-geometry-design';
import {GRADE8_FUNCTIONS_LESSONS} from '../grade8-functions-design';
import {GRADE8_ALGEBRA_LESSONS} from '../grade8-algebra-design';
import {withGrade8Design} from '../grade8-design-lessons';
import {withGrade7Design} from '../grade7-design-lessons';
import {withGrade6Design} from '../grade6-design-lessons';
import {withGrade5Design} from '../grade5-design-lessons';
import {withGrade4Design} from '../grade4-design-lessons';
import {withGrade3Design} from '../grade3-design-lessons';
import {G8_FIRST_LESSONS} from './g8-first-lessons';
import { redesignGrade7First } from './g7-first-redesign';
import { redesignGrade6Supplement } from './g6-supp-redesign';
import { redesignGrade6More } from './g6-redesign-next';
import { redesignGrade6Lesson } from './g6-redesign';
import { redesignGrade5Lesson } from './g5-redesign';
import { redesignGrade4Lesson } from './g4-redesign';
import { redesignGrade3Lesson } from './g3-redesign';
import { redesignGrade2Lesson } from './g2-redesign';
import { withZipWidgets } from './zip-all-grades';
import { reworkLesson } from '../reworkLessons';
import { redesignGrade1NumberLesson } from './g1-number-redesign';
import {additionalLessons} from './additional-lessons';
import {g7Term2Lessons} from '../grade7Term2';
import {g7Lessons43to57} from './g7-lessons-43-57';
import {g7Lessons27to42} from './g7-lessons-27-42';
import {g7CatchupLessons} from '../grade7Catchup';
import {g7Lessons16to24} from './g7-lessons-16-24';
import {g7Lessons1to15} from './g7-lessons-1-15';
import {g6Lessons67to68} from './g6-lessons-67-68';
import {g6Lessons63to72} from './g6-lessons-63-72';
import {g6Lessons47to62} from './g6-lessons-47-62';
import {g6Lessons33to46} from './g6-lessons-33-46';
import {g6NextInstructionalLessons} from './g6-lessons-16-32';
import {g6CatchupLessons} from '../grade6Catchup';
import {g6FirstLessons} from './g6-first-lessons';
import {g5YearEndLessons} from './g5-year-end-lessons';
import {g5FinalLessons} from './g5-final-lessons';
import {g5MeasurementMore} from './g5-measurement-more';
import {g5DecimalsPercents} from './g5-decimals-percents';
import {g5TermReview} from './g5-term-review';
import {g5FractionOperations} from './g5-fraction-operations';
import {g5FractionFoundations} from './g5-fraction-foundations';
import {g5SpeedLessons} from './g5-speed-lessons';
import {g5Reviews} from './g5-reviews';
import {g5OperationsLessons} from './g5-operations-lessons';
import {g5DivisibilityLessons} from './g5-divisibility-lessons';
import {g5FirstLessons} from './g5-first-lessons';
import {g4Instructional60to72} from './g4-instructional-60-72';
import {g4LogicContinuation} from './g4-logic-continuation';
import {g4LogicPatternLessons} from './g4-logic-pattern-lessons';
import {g4DecimalLesson,g4FractionDecimalReview} from './g4-decimal-lesson';
import {g4FractionLessons} from './g4-fraction-lessons';
import {g4TimeMotionReview} from './g4-time-motion-review';
import {g4MotionProbability} from './g4-motion-probability';
import {g4GeometryContinuation} from './g4-geometry-continuation';
import {g4Lessons28to41} from './g4-lessons-28-41';
import { g4Lessons13to27 } from './g4-lessons-13-27';
import { g4FirstLessons } from './g4-first-lessons';
import { g3ExtraLogicLessons, g3ExtraStrategyLessons } from './g3-extra-strategies';
import { g3LogicFractionLessons } from './g3-logic-fractions';
import { g3WorldLessons } from './g3-world-lessons';
import { g3OperationsDataLessons } from './g3-operations-data';
import { g2ConsolidatedLessons } from './g2-consolidated';
import { g1ConsolidatedLessons } from './g1-consolidated';
import { g3DivisionQuantityLessons } from './g3-division-quantity';
import { g3MultiplicationLessons } from './g3-multiplication';
import { g1NumberBonds } from './g1-number-bonds';
import { g1SortingCharts } from './g1-sorting-charts';
import { g3WordEquationLessons } from './g3-word-equation-lessons';
import { g3FoundationScheduleLessons } from './g3-foundation-schedule';
import { g2TimeLogicFractionLessons } from './g2-time-logic-fractions';
import { g2DataMeasureMoneyLessons } from './g2-data-measure-money';
import { g2ComparisonModelLessons } from './g2-comparison-models';
import { g1MoneySharing } from './g1-money-sharing';
import { g2AddSubLessons } from './g2-addition-subtraction';
import { g2FoundationLessons } from './g2-foundation-lessons';
import type { Lesson } from '../types';
import { normalizeChoiceWording } from '../../practice/structured/wording';
import { g1GeometryTimeLogicLessons } from './g1-geometry-time-logic';
import { g1MixedModelsPatterns } from './g1-mixed-models-patterns';
import { g1PositionLessons } from './g1-foundations-position';
import { g1NumberLessons } from './g1-foundations-numbers';
import { g1ReviewLesson } from './g1-foundations-review';
import { g1CountingLessons } from './g1-counting';
import { g1Number100Lessons } from './g1-number100';
import { g1Review100 } from './g1-review100';
import { g1SubtractionLessons } from './g1-subtraction';
import { g1TensOperationsLessons } from './g1-tens-operations';
import { g1AdditionReview } from './g1-addition-review';
import { g1AdditionLessons } from './g1-addition';
import { g1OrderingLessons } from './g1-ordering';
import { g1ComparisonLessons } from './g1-comparisons';
import { GRADE9_TOPIC1_LESSONS_A } from './g9-u01-a';
import { GRADE9_TOPIC1_LESSONS_B } from './g9-u01-b';
import { GRADE9_TOPIC2_LESSONS_A } from './g9-u02-a';
import { GRADE9_TOPIC2_LESSONS_B } from './g9-u02-b';
import { combineGrade9Lessons } from '../grade9-lessons';
import { GRADE9_GENERATED_LESSONS } from '../grade9-generated';

/** Content is attached to the catalog; unlisted lessons remain unavailable. */
export const LESSON_CONTENT: Record<string, Lesson> = Object.fromEntries(
  [...G8_FIRST_LESSONS.map(withGrade8Design), ...GRADE8_ALGEBRA_LESSONS.map(withGrade8Design), ...GRADE8_FUNCTIONS_LESSONS.map(withGrade8Design), ...GRADE8_GEOMETRY_LESSONS.map(withGrade8Design), ...GRADE8_YEAR_END_LESSONS.map(withGrade8Design), ...additionalLessons, ...g7Term2Lessons, ...g7Lessons43to57, ...g7Lessons27to42, ...g7CatchupLessons, ...g7Lessons16to24, ...g7Lessons1to15, ...g6Lessons67to68, ...g6Lessons63to72, ...g6Lessons47to62, ...g6Lessons33to46, ...g6FirstLessons, ...g6NextInstructionalLessons, ...g6CatchupLessons, ...g5YearEndLessons, ...g5FinalLessons, ...g5MeasurementMore, ...g5DecimalsPercents, ...g5TermReview, ...g5FractionOperations, ...g5FractionFoundations, ...g5SpeedLessons, ...g5Reviews, ...g5OperationsLessons, ...g5FirstLessons, ...g5DivisibilityLessons, ...g4Instructional60to72, ...g4LogicContinuation, ...g4LogicPatternLessons, g4DecimalLesson, g4FractionDecimalReview, ...g4FractionLessons, g4TimeMotionReview, ...g4MotionProbability, ...g4GeometryContinuation, ...g4FirstLessons, ...g4Lessons13to27, ...g4Lessons28to41, ...g3ExtraLogicLessons, ...g3ExtraStrategyLessons, ...g3LogicFractionLessons, ...g3WorldLessons, ...g3OperationsDataLessons, ...g2ConsolidatedLessons, ...g1ConsolidatedLessons, ...g3DivisionQuantityLessons, ...g3MultiplicationLessons, ...g1NumberBonds, ...g1SortingCharts, ...g3WordEquationLessons, ...g3FoundationScheduleLessons, ...g2TimeLogicFractionLessons, ...g2DataMeasureMoneyLessons, ...g2ComparisonModelLessons, ...g2AddSubLessons, ...g2FoundationLessons, ...g1MoneySharing, ...g1GeometryTimeLogicLessons, ...g1MixedModelsPatterns, ...g1PositionLessons, ...g1NumberLessons, g1ReviewLesson, ...g1CountingLessons, ...g1Number100Lessons, g1Review100, ...g1ComparisonLessons, ...g1OrderingLessons, ...g1AdditionLessons, g1AdditionReview, ...g1SubtractionLessons, ...g1TensOperationsLessons].map((item) => [item.id, withGrade7Design(redesignGrade7First(withGrade6Design(redesignGrade6Supplement(redesignGrade6More(redesignGrade6Lesson(withGrade5Design(redesignGrade5Lesson(withGrade4Design(withGrade3Design(redesignGrade4Lesson(redesignGrade3Lesson(redesignGrade2Lesson(redesignGrade1NumberLesson(item))))))))))))))]),
);

// Grade 9: Topics 1-2 merge their authored single-subtopic lessons into
// 5 two-subtopic lessons per topic; Topics 3-18 use the generated 10-screen
// Grade 9 builder so every one of the 90 planned lessons has content.
const grade9Source = new Map(
  [...GRADE9_TOPIC1_LESSONS_A, ...GRADE9_TOPIC1_LESSONS_B, ...GRADE9_TOPIC2_LESSONS_A, ...GRADE9_TOPIC2_LESSONS_B]
    .map((lesson) => [lesson.id, lesson]),
);
function combinedGrade9Topic(prefix: 'g9-u01' | 'g9-u02'): Lesson[] {
  return [1, 2, 3, 4, 5].map((lessonNumber) => {
    const first = grade9Source.get(`${prefix}-l${lessonNumber * 2 - 1}`)!;
    const second = grade9Source.get(`${prefix}-l${lessonNumber * 2}`)!;
    return combineGrade9Lessons(`${prefix}-l${lessonNumber}`, first, second);
  });
}
for (const lesson of [...combinedGrade9Topic('g9-u01'), ...combinedGrade9Topic('g9-u02'), ...GRADE9_GENERATED_LESSONS]) {
  LESSON_CONTENT[lesson.id] = lesson;
}

// Grades 3-9: attach the fitting ZIP exploration widget beside the
// explanation page (Grades 1-2 already carry theirs).
/** Align legacy lesson wording with the real answer type (choice questions that say „ჩაწერე“). */
function normalizeLessonWording(lesson: Lesson): Lesson {
  let changed = false;
  const activities = lesson.activities.map((activity) => {
    if (activity.kind !== 'question' || activity.response.type !== 'choice') return activity;
    const prompt = normalizeChoiceWording(activity.prompt);
    if (prompt === activity.prompt) return activity;
    changed = true;
    return { ...activity, prompt };
  });
  return changed ? { ...lesson, activities } : lesson;
}

for (const [id, lesson] of Object.entries(LESSON_CONTENT)) {
  LESSON_CONTENT[id] = reworkLesson(normalizeLessonWording(withZipWidgets(lesson)));
}

export const getLessonContent = (lessonId: string): Lesson | undefined => LESSON_CONTENT[lessonId];

/** Internal status markers are shown only in development. */
export const showDevLabels = (): boolean => import.meta.env.DEV;
