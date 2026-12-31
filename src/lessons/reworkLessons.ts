import type { Activity, ExplainActivity, ExplainBlock, Lesson, QuestionActivity, TilesActivity } from './types';

type QuestionLike = QuestionActivity | TilesActivity;

const GRADE_1_TO_8 = /^g[1-8]-/;

/** Generic hints that do not teach a method; skip them when picking method steps. */
const GENERIC_HINT = /^(გაიხსენე ახსნილი წესი|ყურადღებით წაიკითხე პირობა|ყურადღებით დააკვირდი და სცადე|სცადე ხელახლა|ჯერ არ არის სწორი|სცადე კიდევ)/;

const DEPTH_TARGET = 520;

const isQuestionLike = (a: Activity): a is QuestionLike => a.kind === 'question' || a.kind === 'tiles';

function clean(text?: string): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

function specificHints(q: QuestionLike | undefined): string[] {
  if (!q || !('hints' in q) || !Array.isArray(q.hints)) return [];
  const out: string[] = [];
  for (const raw of q.hints) {
    const hint = clean(raw);
    if (hint.length >= 18 && !GENERIC_HINT.test(hint) && !out.includes(hint)) out.push(hint);
  }
  return out;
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
 * Turn a Grade 4–8 explanation page into an in-depth teaching page:
 * merge the lead and text blocks into the main explanation, then add method,
 * reasoning and self-check paragraphs when the page is still short.
 */
function deepenPage(
  explain: ExplainActivity,
  lesson: Lesson,
  paired: QuestionLike | undefined,
  grade: number,
): ExplainActivity {
  const stripped = stripWidgets(explain);
  const title = clean(stripped.title) || 'გაკვეთილი';
  const originalPrompt = clean(stripped.prompt);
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
    parts.push(`ამ გვერდზე განვიხილავთ თემას „${title}“ და მის ნაბიჯ-ნაბიჯ ამოხსნას.`);
    parts.push(`პირობა: ${originalPrompt}`);
    if (textBlocks.length) parts.push(`ამოხსნა: ${textBlocks.join(' ')}`);
  } else {
    if (originalPrompt) parts.push(originalPrompt);
    for (const text of textBlocks) {
      if (!parts.some((part) => part.includes(text))) parts.push(text);
    }
    if (!parts.length) parts.push(`ამ გვერდზე განვიხილავთ თემას „${title}“.`);
  }

  const baseText = parts.join(' ');
  if (questionLike || baseText.length < DEPTH_TARGET) {
    const objective = clean(lesson.objective);
    if (objective && !baseText.includes(objective)) {
      parts.push(`გაკვეთილის მიზანი: ${objective}`);
    }
    const concepts = (lesson.concepts ?? []).map(clean).filter(Boolean);
    if (questionLike) {
      parts.push(
        'მსჯელობის წესი: ჯერ განსაზღვრე, რა უნდა ვიპოვოთ, შემდეგ დააკვირდი მოცემულ სიდიდეებსა და მათ შორის კავშირს. აირჩიე შესაბამისი წესი და შეასრულე მოქმედება თანმიმდევრულად, ყოველი შუალედური ნაბიჯის ჩაწერით.',
      );
      parts.push(
        'შემოწმება: მიღებული პასუხი შეადარე პირობას და შეამოწმე, პასუხობს თუ არა ის დასმულ კითხვას. თუ რომელიმე ნაბიჯი ეჭვს იწვევს, გაიმეორე ის ნელა და გამოთვალე ხელახლა.',
      );
      parts.push(
        'რატომ მუშაობს: წესი ეყრდნობა იმას, რომ ყველა ნაბიჯი ერთიდაიგივე ლოგიკას მიჰყვება. შუალედური შედეგების შენარჩუნება კი პასუხს სანდოს ხდის და შეცდომის პოვნას გვიადვილებს.',
      );
    } else if (baseText.length < DEPTH_TARGET) {
      parts.push(
        `ამ თემაში მთავარია გავიგოთ, რატომ მუშაობს წესი და როგორ გამოვიყენოთ იგი სხვადასხვა ამოცანაში. დაიწყე იმით, რომ ყურადღებით წაიკითხე პირობა და გამოყავი მოცემული სიდიდეები და საძიებელი.`,
      );
      parts.push(
        'შემდეგ გაიხსენე შესაბამისი წესი ან მოქმედების თანმიმდევრობა და შეასრულე ნაბიჯები თანმიმდევრულად. ყველა შუალედური შედეგი ჩაწერე, რომ არ დაკარგო გამოთვლის გზა და შეცდომის პოვნა გაადვილდეს.',
      );
      parts.push(
        'ბოლოს შეამოწმე პასუხი: შეადარე ის პირობას, გამოთვალე საპირისპირო მოქმედებით ან შეადარე მოსალოდნელ სიდიდეს. თუ პასუხი არ ემთხვევა პირობას, დაბრუნდი იმ ეტაპზე, სადაც გადახრა გამოჩნდა.',
      );
    }
    if (concepts.length) {
      parts.push(`გამოიყენე ცნებები: ${concepts.slice(0, 4).join(', ')}.`);
    }
  }

  const blocks: ExplainBlock[] = [...keptBlocks];
  const hasPlan = blocks.some((block) => block.type === 'worked' && /მოქმედების გეგმა/.test(block.title));
  if (!hasPlan) {
    const steps = specificHints(paired).slice(0, 2).map((hint) => ({ text: `მეთოდი: ${hint}` }));
    steps.push(
      { text: 'გამოყავი მოცემული და საძიებელი, შემდეგ შეასრულე ნაბიჯები თანმიმდევრულად.' },
      { text: 'შეამოწმე პასუხი პირობის მიხედვით და გამოთვალე საპირისპირო მოქმედებით.' },
    );
    blocks.push({ type: 'worked', title: `მოქმედების გეგმა — ${title}`, steps });
  }

  return {
    ...stripped,
    title,
    prompt: parts.join(' '),
    blocks,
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
 * 4. Grades 4–8 explanation pages get in-depth teaching text and a method plan.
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
      const page = deepenPage(explain, lesson, undefined, grade);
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
    const page = deepenPage(explain, lesson, paired, grade);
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
