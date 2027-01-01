import type { InteractionSpec } from './interactions/types';
import type { Picture } from './pictures/types';
/**
 * Curriculum model shared by the question bank, the practice engine and the
 * progress store.
 *
 * Content is always addressed Grade → Topic → Unit → Subtopic → Questions.
 */

export type GradeId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** Single application-wide grade range. Keep validation and selectors on this source. */
export const MIN_GRADE = 1;
export const MAX_GRADE = 9;
export const GRADE_IDS: readonly GradeId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export function isGradeId(value: unknown): value is GradeId {
  return typeof value === 'number' && Number.isInteger(value) && value >= MIN_GRADE && value <= MAX_GRADE;
}

export type Answer = string;

export interface Question {
  id: string;
  grade: GradeId;
  topicId: string;
  subtopicId: string;
  unit?: string;
  subtopic?: string;
  questionType?: number;
  interactionType?: string;
  parameters?: Record<string, unknown>;
  correctAnswer?: string;
  validationRule?: string;
  /** Georgian prompt. May contain simple `x`, `÷` and fraction text. */
  prompt: string;
  /** Optional support line drawn above the prompt (object row, groups, …). */
  visual?: string;
  /**
   * The exact times of the analogue clocks drawn in `visual`, in drawing order.
   * The text dial cannot tell every time apart (2:30 looks like 3:30), so the
   * drawn clock is built from these, not read back from the characters.
   */
  clocks?: number[];
  /** Optional supporting line (a number line hint, a diagram description…). */
  hint?: string;
  /**
   * How the answer is given.
   *
   * `choice` (the default) presents `options`. `number` asks the student to
   * type the answer: some questions — "how many are left?", "how much longer?"
   * — are answered more honestly by typing than by picking from four.
   * `order` asks the student to arrange the items; `orderItems` holds them and
   * the answer is their correct sequence as positions, e.g. "2,1,3".
   * `time` asks the student to type a clock time, `HH:MM`. It is a typed answer
   * like `number`, but compared by clock value rather than by spelling: a child
   * who writes `7:00` for `07:00` has read the clock correctly.
   * `multi` asks the student to mark *every* option that fits — „which of these
   * can you buy with 30 თეთრი?“ — and is marked only when the marked set is
   * exactly the right one. `options` holds every candidate and `answer` holds
   * the correct ones, comma-separated in display order.
   *
   * `choice`, `number`, `order` and `multi` are the four answer types the U14
   * specification names (single choice, typed number, ordering, multi-select);
   * `time` joined in U13.
   */
  answerMode?: 'choice' | 'number' | 'symbolic' | 'scientific' | 'polynomial' | 'factored' | 'inequality' | 'ratio' | 'order' | 'time' | 'multi' | 'interactive' | 'matching' | 'code';
  /** Matching questions: left column, right column and the answer map (`item:choice` pairs). */
  matchItems?: string[];
  matchChoices?: string[];
  /** Code questions (Python / SQL). */
  codeLanguage?: 'python' | 'sql';
  codeStarter?: string;
  codeSolution?: string;
  codeTests?: Array<{ input: string; expected: string }>;
  /** Wrong choice text -> realistic mistake tag. */
  mistakeTags?: Record<string, string>;
  /**
   * For `answerMode: 'interactive'` — what the student does to the picture.
   * The answer is one canonical string (see `InteractionSpec`), compared exactly.
   */
  interaction?: InteractionSpec;
  /** Drawn pictures the template supplies itself (as data), shown above the prompt. */
  pictures?: Picture[];
  /** For `answerMode: 'order'` — the items to arrange, in display order. */
  orderItems?: string[];
  /** Numeric value per displayed item, for ordering questions with equal values. */
  orderValues?: number[];
  /** Alternative valid numeric responses, when the question has many answers. */
  acceptedAnswers?: string[];
  /** Human-readable answer for questions with several valid responses. */
  answerDisplay?: string;
  /** Variables the prompt explicitly states are nonzero for symbolic checking. */
  symbolicNonzero?: string[];
  symbolicPositiveOnly?: boolean;
  inequalityVariable?: string;
  intervalOnly?: boolean;
  ratioSimplified?: boolean;
  numericFraction?: boolean;
  options: Answer[];
  answer: Answer;
  explanation: string;
  difficulty: 1 | 2 | 3;
}

export interface Subtopic {
  id: string;
  title: string;
  /** One short line that tells the student what they will practise. */
  summary: string;
  /** Non-playable placeholder, shown until real question templates are authored. */
  placeholderQuestion?: string;
}

/**
 * A unit groups subtopics inside a topic (U1, U2, …). Units are a grouping
 * only — questions and progress are still stored per subtopic, so no stored
 * data changes when the curriculum is reshaped into units.
 */
export interface Unit {
  id: string;
  /** Short label shown in the accordion, e.g. "U1". */
  code: string;
  title: string;
  subtopics: Subtopic[];
}

export interface Topic {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  units: Unit[];
  tone: 'blue' | 'teal' | 'yellow' | 'pink' | 'violet' | 'green';
}

export interface GradeCurriculum {
  grade: GradeId;
  /** Roman numeral used in the UI (I–IX). */
  roman: string;
  label: string;
  ageHint: string;
  topics: Topic[];
}

export interface SubtopicRef {
  grade: GradeId;
  topicId: string;
  subtopicId: string;
}

/** Every subtopic of a topic, in curriculum (unit) order. */
export function topicSubtopics(topic: Topic): Subtopic[] {
  return topic.units.flatMap((unit) => unit.subtopics);
}

/** The unit a subtopic belongs to, if any. */
export function unitOf(topic: Topic, subtopicId: string): Unit | undefined {
  return topic.units.find((unit) => unit.subtopics.some((item) => item.id === subtopicId));
}

export function subtopicKey(ref: SubtopicRef): string {
  return `${ref.grade}/${ref.topicId}/${ref.subtopicId}`;
}
