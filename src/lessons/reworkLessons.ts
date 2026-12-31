import type { Activity, ExplainActivity, ExplainBlock, Lesson, QuestionActivity, TilesActivity } from './types';
import { grade8DetailedExplanation } from './grade8-detailed-explanations';

type QuestionLike = QuestionActivity | TilesActivity;

const GRADE_1_TO_8 = /^g[1-8]-/;

/** Generic hints that do not teach a method; skip them when picking method steps. */
const GENERIC_HINT = /^(გაიხსენე|ყურადღებით|სცადე|ჯერ არ არის|შეამოწმე პასუხი|გაარჩიე|გამოთვალე საპირისპირო)/;

/** A Grade 4–8 explanation stays compact: about 5–6 short lines at most. */
const MAX_PAGE_TEXT = 380;

const isQuestionLike = (a: Activity): a is QuestionLike => a.kind === 'question' || a.kind === 'tiles';

function clean(text?: string): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

function specificHints(q: QuestionLike | undefined): string[] {
  if (!q || !('hints' in q) || !Array.isArray(q.hints)) return [];
  const out: string[] = [];
  for (const raw of q.hints) {
    const hint = clean(raw);
    if (hint.length >= 18 && hint.length <= 140 && !GENERIC_HINT.test(hint) && !out.includes(hint)) out.push(hint);
  }
  return out;
}

/** Cut at a sentence or word boundary so the explanation never stops mid-word. */
function clipText(text: string, max: number): string {
  if (text.length <= max) return text;
  const sentences = text.split(/(?<=[.!?])\s+/u).filter(Boolean);
  let out = '';
  for (const sentence of sentences) {
    if (out && out.length + 1 + sentence.length > max) break;
    if (!out && sentence.length > max) {
      const cut = sentence.slice(0, max);
      const lastSpace = cut.lastIndexOf(' ');
      return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/u, '')}…`;
    }
    out = out ? `${out} ${sentence}` : sentence;
  }
  return out || text.slice(0, max);
}

function pagePlainText(explain: ExplainActivity): string {
  const parts: string[] = [clean(explain.prompt)];
  for (const block of explain.blocks) {
    if (block.type === 'text' || block.type === 'callout') parts.push(clean(block.text));
    else if (block.type === 'worked') {
      parts.push(clean(block.title));
      for (const step of block.steps) parts.push(clean(step.text));
    } else if (block.type === 'equation') parts.push(clean(block.caption));
  }
  return parts.join(' ');
}

/** Stems of very common words that do not show which topic a page is about. */
const STOP_STEMS = new Set([
  'რომე', 'რიცხ', 'მოცე', 'შემდ', 'როგო', 'რატო', 'პასუ', 'სწორ', 'ერთი', 'ორივ',
  'დაწე', 'წაიკ', 'გამო', 'შეამ', 'რამდ', 'ამოი', 'მაგა', 'ნაბი', 'თითო', 'გაკვ',
  'წესი', 'წესე', 'პირო', 'უნდა', 'შეგი', 'ძალი', 'კითხ', 'სურა', 'შენი', 'ამის',
]);

/** Coarse word stems (first 4 letters) for topic matching between Georgian texts. */
function stems(text: string): Set<string> {
  const out = new Set<string>();
  const words = text.toLowerCase().split(/[^\p{L}\p{N}]+/u);
  for (const word of words) {
    if (word.length < 4) continue;
    const stem = word.slice(0, 4);
    if (!STOP_STEMS.has(stem)) out.add(stem);
  }
  return out;
}

function questionPlainText(q: QuestionLike): string {
  const hints = 'hints' in q && Array.isArray(q.hints) ? q.hints.join(' ') : '';
  return [q.title ?? '', q.prompt, q.explanation ?? '', hints].join(' ');
}

function overlapCount(a: Set<string>, b: Set<string>): number {
  let count = 0;
  for (const item of a) if (b.has(item)) count += 1;
  return count;
}

function cloneBlock(block: ExplainBlock): ExplainBlock {
  if (block.type === 'worked') {
    return { ...block, steps: block.steps.map((step) => ({ ...step })) };
  }
  return { ...block };
}

/** Remove the embedded widgets: demo GIFs, inline interactives and extra labs. */
function stripWidgets(explain: ExplainActivity): ExplainActivity {
  const { interactive: _interactive, additionalInteractives: _more, ...rest } = explain;
  void _interactive;
  void _more;
  return {
    ...rest,
    blocks: explain.blocks.filter((block) => block.type !== 'demo').map(cloneBlock),
  };
}

function asPractice(q: QuestionLike, screen: number): QuestionLike {
  return {
    ...q,
    stage: 'practice',
    screen,
    title: 'შეამოწმე თავი',
  } as QuestionLike;
}

function asCheck(q: QuestionLike, screen: number, index: number): QuestionLike {
  return {
    ...q,
    stage: 'check',
    screen,
    title: `ცოდნის შემოწმება ${index + 1}`,
  } as QuestionLike;
}

/**
 * Turn a Grade 4–8 explanation page into a concise teaching page:
 * merge the lead and text blocks, keep the page's own examples, and add
 * a method hint only when it clearly matches the page topic.
 */
function deepenPage(
  explain: ExplainActivity,
  lessonId: string,
  paired: QuestionLike | undefined,
  grade: number,
): ExplainActivity {
  const stripped = stripWidgets(explain);
  const title = clean(stripped.title) || 'გაკვეთილი';
  let originalPrompt = clean(stripped.prompt);
  // Grade 8 pages carry two extra detail paragraphs; keep only the core page text.
  if (lessonId.startsWith('g8-')) {
    const detail = grade8DetailedExplanation(lessonId, (stripped.screen ?? 1) - 1) ?? [];
    for (const paragraph of detail) originalPrompt = clean(originalPrompt.replace(clean(paragraph), ''));
  }
  const textBlocks = stripped.blocks
    .filter((block): block is Extract<ExplainBlock, { type: 'text' }> => block.type === 'text')
    .map((block) => clean(block.text))
    .filter(Boolean);
  const keptBlocks = stripped.blocks.filter((block) => block.type !== 'text');
  const questionLike = /\?\s*$/.test(originalPrompt);

  if (grade < 4) {
    const parts: string[] = [];
    if (questionLike) {
      parts.push(`ამ გვერდზე განვიხილავთ თემას „${title}“ და მის ამოხსნას.`);
      parts.push(`პირობა: ${originalPrompt}`);
      if (textBlocks.length) parts.push(`ამოხსნა: ${textBlocks.join(' ')}`);
    } else {
      if (originalPrompt) parts.push(originalPrompt);
      for (const text of textBlocks) {
        if (!parts.some((part) => part.includes(text))) parts.push(text);
      }
      if (!parts.length) parts.push(`ამ გვერდზე განვიხილავთ თემას „${title}“.`);
    }
    return {
      ...stripped,
      title,
      prompt: parts.join(' '),
      blocks: keptBlocks,
    };
  }

  const parts: string[] = [];
  if (questionLike) {
    parts.push(`მაგალითი: ${originalPrompt}`);
    if (textBlocks.length) parts.push(textBlocks.join(' '));
  } else {
    if (originalPrompt) parts.push(originalPrompt);
    for (const text of textBlocks) {
      if (!parts.some((part) => part.includes(text))) parts.push(text);
    }
  }
  if (!parts.length) parts.push(`ამ გვერდზე განვიხილავთ თემას „${title}“.`);

  const baseText = parts.join(' ');
  // Add a method hint only when at least two topic words match this page.
  if (baseText.length < 160) {
    const pageStems = stems(`${title} ${baseText}`);
    const hint = specificHints(paired).find((item) => overlapCount(pageStems, stems(item)) >= 2);
    if (hint && !baseText.includes(hint)) parts.push(hint);
  }

  return {
    ...stripped,
    title,
    prompt: clipText(parts.join(' '), MAX_PAGE_TEXT),
    blocks: keptBlocks,
  };
}

/**
 * Rework a Grade 1–8 lesson into the Grade 9 format:
 * 1. Remove demo GIFs, embedded interactive widgets and explore labs.
 * 2. Grades 3–8: 9 screens, each with one explanation and one practice question;
 *    screen 10 holds the knowledge checks.
 * 3. Grades 1–2: the 6 explanation pages keep their original content; the
 *    practice question sits on its matching screen and the checks share the
 *    final screen.
 * 4. Grades 4–8 explanation pages get concise, page-specific explanations.
 *
 * Idempotent: a lesson that was already reworked is returned as-is.
 */
export function reworkLesson(lesson: Lesson): Lesson {
  if (!GRADE_1_TO_8.test(lesson.id)) return lesson;
  if (lesson.reworked) return lesson;

  const grade = Number(lesson.id.slice(1, 2));
  const original = lesson.activities;
  const explains = original
    .filter((a): a is ExplainActivity => a.kind === 'explain')
    .sort((a, b) => (a.screen ?? 0) - (b.screen ?? 0));
  const questions = original.filter(isQuestionLike);
  const checks = questions.filter((q) => q.stage === 'check');
  const nonChecks = questions.filter((q) => q.stage !== 'check');

  if (grade <= 2) {
    const pages = explains.slice(0, 6);
    const pageStems = pages.map((explain) => stems(`${explain.title ?? ''} ${pagePlainText(explain)}`));
    let bestPage = 0;
    let bestScore = -1;
    const practiceCandidates = nonChecks.length ? nonChecks : [];
    for (let i = 0; i < pages.length; i += 1) {
      let score = 0;
      for (const q of practiceCandidates) {
        score += overlapCount(pageStems[i]!, stems(questionPlainText(q)));
      }
      if (pages[i]!.screen !== undefined) score += 0.1;
      if (score > bestScore) {
        bestScore = score;
        bestPage = i;
      }
    }

    const activities: Activity[] = [];
    pages.forEach((explain, index) => {
      const screen = index + 1;
      const page = deepenPage(explain, lesson.id, undefined, grade);
      activities.push({ ...page, screen });
      if (index === bestPage && practiceCandidates.length) {
        activities.push(asPractice(practiceCandidates[0]!, screen));
      }
    });
    const checkScreen = pages.length + 1;
    checks.forEach((q, index) => activities.push(asCheck(q, checkScreen, index)));

    return {
      ...lesson,
      reworked: true,
      status: 'published',
      screenCount: checkScreen,
      shufflePractice: false,
      completion: {
        ...lesson.completion,
        minCheckCorrect: Math.min(lesson.completion?.minCheckCorrect ?? 1, Math.max(1, checks.length)),
      },
      activities,
    };
  }

  // Grades 3–8: nine explanation + practice pairs, then screen 10 checks.
  const pageCount = 9;
  const pages = explains.slice(0, pageCount);
  const practiceByScreen = new Map<number, QuestionLike>();
  for (const q of nonChecks) {
    if (q.screen !== undefined && !practiceByScreen.has(q.screen)) practiceByScreen.set(q.screen, q);
  }
  const usedPractice = new Set<QuestionLike>();
  const practiceFor = (screen: number): QuestionLike | undefined => {
    const byScreen = practiceByScreen.get(screen);
    if (byScreen && !usedPractice.has(byScreen)) {
      usedPractice.add(byScreen);
      return byScreen;
    }
    const next = nonChecks.find((q) => !usedPractice.has(q));
    if (next) usedPractice.add(next);
    return next;
  };

  const activities: Activity[] = [];
  for (let index = 0; index < pageCount; index += 1) {
    const screen = index + 1;
    const explain = pages[index];
    if (!explain) break;
    const paired = practiceByScreen.get(screen);
    const page = deepenPage(explain, lesson.id, paired, grade);
    activities.push({ ...page, screen });
    const practice = practiceFor(screen);
    if (practice) activities.push(asPractice(practice, screen));
  }
  checks.forEach((q, index) => activities.push(asCheck(q, 10, index)));

  return {
    ...lesson,
    reworked: true,
    status: 'published',
    screenCount: 10,
    shufflePractice: false,
    completion: {
      ...lesson.completion,
      minCheckCorrect: checks.length ? Math.min(2, checks.length) : lesson.completion?.minCheckCorrect ?? 2,
    },
    activities,
  };
}

/** Runtime lessons (adaptive and term-2 rebuilds) also get the reworked order. */
export function reworkRuntimeLesson(lesson: Lesson): Lesson {
  return reworkLesson(lesson);
}
