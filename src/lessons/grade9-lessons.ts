import type { ExplainActivity, Lesson, QuestionActivity } from './types';

/**
 * Grade 9 lesson plans (Topic 1 and Topic 2). The authoring format is a small
 * layer on top of the existing `Lesson` schema: every lesson has 10 screens,
 * 1–9 teach one idea and ask one practice question, and screen 10 holds the
 * knowledge check. Homework lives separately in `grade9Homework.ts`.
 */

export type G9Choice = {
  prompt: string;
  /** Options in authoring order; the first one is the right answer. */
  options: string[];
  /** Extra feedback for a specific wrong option, keyed by its text. */
  wrong?: Record<string, string>;
  hints: string[];
  explain: string;
};

export type G9Numeric = {
  prompt: string;
  numeric: number;
  unit?: string;
  hints: string[];
  explain: string;
};

export type G9Ask = G9Choice | G9Numeric;

export type G9Page = {
  title: string;
  /** Teaching text for the screen. */
  text: string;
  /** Lines of the worked example block; `$…$` maths is rendered by RichText. */
  example: string[];
  /** The interactive check on the same screen. */
  ask: G9Ask;
};

export type G9Plan = {
  objective: string;
  prerequisites: string[];
  concepts: string[];
  /** Nine teaching screens (1–9); each one is a explain + practice pair. */
  pages: G9Page[];
  /** Three knowledge-check questions on screen 10. */
  check: G9Ask[];
};

export const G9_SCREENS = 10;

/** The first option is correct; rotate the display order so it is not always first. */
export function rotateOptions(options: string[], shift: number): { options: string[]; answer: number } {
  const k = ((shift % options.length) + options.length) % options.length;
  const ordered = [...options.slice(k), ...options.slice(0, k)];
  return { options: ordered, answer: ordered.indexOf(options[0]) };
}

function buildQuestion(
  id: string,
  stage: 'practice' | 'check',
  screen: number,
  title: string,
  ask: G9Ask,
  seed: number,
): QuestionActivity {
  const base = {
    id,
    kind: 'question' as const,
    stage,
    screen,
    title,
    prompt: ask.prompt,
    hints: ask.hints,
    explanation: ask.explain,
    fallbackFeedback: 'ჯერ არ არის სწორი. გაიმეორე ნაბიჯები და სცადე ხელახლა.',
  };
  if ('options' in ask) {
    const { options, answer } = rotateOptions(ask.options, seed);
    const correct = ask.options[0];
    const misconceptions = Object.entries(ask.wrong ?? {})
      .filter(([text]) => text !== correct && options.includes(text))
      .map(([text, feedback]) => ({ id: `m${options.indexOf(text)}`, answers: [String(options.indexOf(text))], feedback }));
    return {
      ...base,
      response: { type: 'choice', options: options.map((text, i) => ({ id: String(i), text })), answer: String(answer) },
      misconceptions,
    };
  }
  return {
    ...base,
    response: { type: 'numeric', answer: ask.numeric, unit: ask.unit },
    misconceptions: [],
  };
}

export function buildGrade9Lesson(id: string, plan: G9Plan, seed: number): Lesson {
  const activities: Array<ExplainActivity | QuestionActivity> = [];
  plan.pages.forEach((page, i) => {
    const screen = i + 1;
    activities.push({
      id: `explain-${screen}`,
      kind: 'explain',
      stage: 'understand',
      screen,
      title: page.title,
      prompt: page.text,
      blocks: [{ type: 'equation', lines: page.example }],
    });
    activities.push(buildQuestion(`practice-${screen}`, 'practice', screen, 'შეამოწმე თავი', page.ask, seed + screen * 3));
  });
  plan.check.forEach((ask, i) => {
    activities.push(buildQuestion(`check-${i + 1}`, 'check', 10, `ცოდნის შემოწმება ${i + 1}`, ask, seed + 50 + i * 2));
  });
  return {
    id,
    status: 'published',
    objective: plan.objective,
    prerequisites: plan.prerequisites,
    minutes: 15,
    screenCount: G9_SCREENS,
    activities,
    completion: { minCheckCorrect: 2 },
    concepts: plan.concepts,
    mascot: {
      complete: 'შესანიშნავია! გაკვეთილი დასრულებულია — გადადი შემდეგ თემაზე.',
      retry: 'ჯერ არ დასრულებულა. გაიმეორე მაგალითები და კიდევ სცადე შემოწმება.',
    },
  };
}
