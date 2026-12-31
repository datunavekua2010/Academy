import type { GradeId, Question } from '../types';
import type { InteractionSpec } from '../interactions/types';

/**
 * Canonical structured question model for every new or migrated exercise.
 *
 * Every question carries its own skill, grade, prompt, items/choices, correct
 * answer, hint and explanation. Wrong choices must be built from a realistic
 * student mistake and tagged with that mistake, so answer feedback can explain
 * the misconception and analytics can count it.
 */

export type StructuredQuestionType =
  | 'single-choice'
  | 'multi-select'
  | 'matching'
  | 'ordering'
  | 'number'
  | 'expression'
  | 'tap-diagram'
  | 'code';

/** A realistic mistake a student can make. Stored with every wrong choice. */
export type MistakeTag =
  | 'sign-error'
  | 'off-by-one'
  | 'operation-slip'
  | 'place-value'
  | 'rounding'
  | 'unit-slip'
  | 'swapped-coordinates'
  | 'wrong-formula'
  | 'wrong-category'
  | 'partial-set'
  | 'swapped-order'
  | 'wrong-match'
  | 'syntax-error'
  | 'generic';

export const MISTAKE_TAGS: readonly MistakeTag[] = [
  'sign-error',
  'off-by-one',
  'operation-slip',
  'place-value',
  'rounding',
  'unit-slip',
  'swapped-coordinates',
  'wrong-formula',
  'wrong-category',
  'partial-set',
  'swapped-order',
  'wrong-match',
  'syntax-error',
  'generic',
];

export interface StructuredChoice {
  id: string;
  text: string;
  /** Set only on wrong choices; the correct choice has no mistake tag. */
  mistake?: MistakeTag;
  /** Optional explanation of the misconception behind this wrong choice. */
  feedback?: string;
}

export interface CodeTest {
  input: string;
  expected: string;
}

export interface CodeSpec {
  language: 'python' | 'sql';
  starter?: string;
  solution: string;
  tests: CodeTest[];
}

export interface StructuredQuestion {
  id: string;
  type: StructuredQuestionType;
  grade: GradeId;
  topicId: string;
  subtopicId: string;
  /** Georgian skill title. Must match the curriculum subtopic title. */
  skill: string;
  prompt: string;
  /** Items for matching (left column) or ordering (items to arrange). */
  items?: string[];
  /** Choices for single/multi-select (wrong choices carry a mistake tag). */
  choices?: StructuredChoice[];
  /** Right-hand targets for matching; one item maps to one choice. */
  matchChoices?: string[];
  /** Correct answer, canonical for the type. */
  correctAnswer: string | string[] | Record<string, string>;
  hint: string;
  explanation: string;
  /** Tap-on-diagram questions reuse the existing interaction specs. */
  interaction?: InteractionSpec;
  /** Code questions (Python / SQL). */
  code?: CodeSpec;
  acceptedAnswers?: string[];
  difficulty?: 1 | 2 | 3;
  /** Optional labels carried from authored content. */
  labels?: string[];
}

export interface ValidationIssue {
  code: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export function mistakeChoice(id: string, text: string, mistake: MistakeTag, feedback?: string): StructuredChoice {
  return { id, text, mistake, ...(feedback ? { feedback } : {}) };
}

export function correctChoice(id: string, text: string): StructuredChoice {
  return { id, text };
}

/** Build a choice list from a correct answer and mistake-tagged wrong choices. */
export function choiceSet(
  answer: string,
  wrong: Array<{ text: string; mistake: MistakeTag; feedback?: string }>,
): StructuredChoice[] {
  return [
    correctChoice('a', answer),
    ...wrong.map((item, index) => mistakeChoice(String.fromCharCode(98 + index), item.text, item.mistake, item.feedback)),
  ];
}

/** Convert a structured question to the internal practice The Question shape. */
export function toQuestion(q: StructuredQuestion): Question {
  const base = {
    id: q.id,
    grade: q.grade,
    topicId: q.topicId,
    subtopicId: q.subtopicId,
    prompt: q.prompt,
    hint: q.hint,
    explanation: q.explanation,
    difficulty: q.difficulty ?? 1,
    options: [] as string[],
    answer: '',
    answerMode: undefined as Question['answerMode'],
    mistakeTags: undefined as Record<string, MistakeTag> | undefined,
  };

  if (q.type === 'single-choice') {
    const choices = q.choices ?? [];
    const answer = choices.find((c) => !c.mistake) ?? choices[0];
    return {
      ...base,
      answerMode: 'choice',
      options: choices.map((c) => c.text),
      answer: answer?.text ?? '',
      mistakeTags: Object.fromEntries(choices.filter((c) => c.mistake).map((c) => [c.text, c.mistake!])),
    };
  }
  if (q.type === 'multi-select') {
    const choices = q.choices ?? [];
    const correct = Array.isArray(q.correctAnswer) ? q.correctAnswer : [String(q.correctAnswer)];
    return {
      ...base,
      answerMode: 'multi',
      options: choices.map((c) => c.text),
      answer: choices.filter((c) => correct.includes(c.id) || correct.includes(c.text)).map((c) => c.text).join(', '),
      mistakeTags: Object.fromEntries(choices.filter((c) => c.mistake).map((c) => [c.text, c.mistake!])),
    };
  }
  if (q.type === 'matching') {
    return {
      ...base,
      answerMode: 'matching',
      matchItems: q.items ?? [],
      matchChoices: q.matchChoices ?? [],
      answer: typeof q.correctAnswer === 'string' ? q.correctAnswer : '',
    };
  }
  if (q.type === 'ordering') {
    const items = q.items ?? [];
    const order = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
    const answer = order.map((text) => String(items.indexOf(text) + 1)).join(',');
    return { ...base, answerMode: 'order', orderItems: items, answer };
  }
  if (q.type === 'tap-diagram') {
    return {
      ...base,
      answerMode: 'interactive',
      interaction: q.interaction,
      answer: typeof q.correctAnswer === 'string' ? q.correctAnswer : '',
    };
  }
  if (q.type === 'code') {
    return {
      ...base,
      answerMode: 'code',
      answer: q.code?.solution ?? '',
      codeLanguage: q.code?.language,
      codeStarter: q.code?.starter,
      codeTests: q.code?.tests,
    };
  }
  // number / expression
  return {
    ...base,
    answerMode: q.type === 'expression' ? 'symbolic' : 'number',
    answer: Array.isArray(q.correctAnswer) ? q.correctAnswer[0] ?? '' : String(q.correctAnswer),
    acceptedAnswers: q.acceptedAnswers,
  };
}
