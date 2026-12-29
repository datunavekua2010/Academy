import { bank } from './content/g5-first-lessons';
import { G5_AUTHORED_U01 } from '../practice/templates/g5-u01-authored';
import {
  G5_U01_TEMPLATES, G5_U02_TEMPLATES, G5_U03_TEMPLATES, G5_U04_TEMPLATES, G5_U05_TEMPLATES,
  G5_U06_TEMPLATES, G5_U07_TEMPLATES, G5_U08_TEMPLATES, G5_U09_TEMPLATES, G5_U10_TEMPLATES,
  G5_U11_TEMPLATES, G5_U12_TEMPLATES, G5_U13_TEMPLATES, G5_U14_TEMPLATES, G5_U15_TEMPLATES,
  G5_U16_TEMPLATES, G5_U17_TEMPLATES, G5_U18_TEMPLATES, G5_U19_TEMPLATES,
} from '../practice/templates/catalog';
import { GRADE5_HOMEWORK, GRADE5_LABEL, GRADE5_PRACTICE, GRADE5_REVIEW_SETS, type Grade5Skill } from './grade5Foundations';
import type { ExplainActivity, ExplainBlock, ExploreActivity, Lesson, QuestionActivity } from './types';

/**
 * Grade 5 lessons in the Grade 9 layout:
 * screens 1–9 each hold one explanation and one practice question,
 * screen 10 holds three check questions. Existing explanations and questions
 * are kept first and gaps are filled with fresh bank questions. Screen 1
 * also shows an animated topic demonstration for the lesson.
 */

const DEMO_CAPTION = 'ანიმაციური დემონსტრაცია';
const PRACTICE_HINT = 'გაიხსენე ამ გაკვეთილის წესი და ყურადღებით წაიკითხე პირობა.';
const REVIEW_TOOLS = new Set(['g5-review', 'g5-catchup', 'g5-year-summary', 'g5-reflection']);
const MAX_BASE_PAGES = 8;

const ALL_G5_TEMPLATES = [
  ...G5_AUTHORED_U01,
  ...G5_U01_TEMPLATES, ...G5_U02_TEMPLATES, ...G5_U03_TEMPLATES, ...G5_U04_TEMPLATES, ...G5_U05_TEMPLATES,
  ...G5_U06_TEMPLATES, ...G5_U07_TEMPLATES, ...G5_U08_TEMPLATES, ...G5_U09_TEMPLATES, ...G5_U10_TEMPLATES,
  ...G5_U11_TEMPLATES, ...G5_U12_TEMPLATES, ...G5_U13_TEMPLATES, ...G5_U14_TEMPLATES, ...G5_U15_TEMPLATES,
  ...G5_U16_TEMPLATES, ...G5_U17_TEMPLATES, ...G5_U18_TEMPLATES, ...G5_U19_TEMPLATES,
];
const templateCache = new Map<Grade5Skill, string>();

function hashId(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Place the correct option at `shift`, keep the other options in order. */
function placeAnswer(options: string[], correct: string, shift: number): { options: string[]; answer: number } {
  const rest = options.filter((o) => o !== correct);
  const ordered = [...rest];
  const at = ((shift % (rest.length + 1)) + (rest.length + 1)) % (rest.length + 1);
  ordered.splice(at, 0, correct);
  return { options: ordered, answer: at };
}

function buildWithTemplate(skill: Grade5Skill, templateId: string, seed: number, stage: 'practice' | 'check', id: string, screen: number, title: string, shift: number): QuestionActivity {
  const base = bank(skill, templateId, seed, stage);
  const response = base.response;
  if (response.type !== 'choice') {
    const cleaned = { ...base };
    delete cleaned.maxAttempts;
    delete cleaned.revealOnExhaust;
    return { ...cleaned, id, stage, screen, title, hints: stage === 'check' ? [] : base.hints };
  }
  const options = response.options.map((o) => o.text);
  const correct = response.options.find((o) => o.id === response.answer)?.text ?? options[0]!;
  const { options: ordered, answer } = placeAnswer(options, correct, shift);
  const cleaned = { ...base };
  delete cleaned.maxAttempts;
  delete cleaned.revealOnExhaust;
  return {
    ...cleaned,
    id,
    stage,
    screen,
    title,
    hints: stage === 'check' ? [] : base.hints,
    response: {
      type: 'choice',
      options: ordered.map((text, i) => ({ id: String(i), text })),
      answer: String(answer),
    },
  };
}

function generatedQuestion(
  skill: Grade5Skill,
  seed: number,
  id: string,
  stage: 'practice' | 'check',
  screen: number,
  title: string,
  shift: number,
): QuestionActivity {
  const ref = GRADE5_PRACTICE[skill];
  const candidates = [...new Set(ALL_G5_TEMPLATES.filter((t) => t.topicId === ref.topicId && t.subtopicId === ref.subtopicId).map((t) => t.id))];
  const cached = templateCache.get(skill);
  const order = cached ? [cached, ...candidates.filter((c) => c !== cached)] : candidates;
  let lastError: unknown;
  for (const templateId of order) {
    try {
      const q = buildWithTemplate(skill, templateId, seed, stage, id, screen, title, shift);
      templateCache.set(skill, templateId);
      return q;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error(`No Grade 5 template for ${skill}`);
}

function lessonSkills(base: Lesson, questions: QuestionActivity[]): Grade5Skill[] {
  const seen = new Set<Grade5Skill>();
  for (const q of questions) {
    const skill = q.skill as Grade5Skill | undefined;
    if (skill && skill in GRADE5_PRACTICE) seen.add(skill);
  }
  if (seen.size === 0) {
    for (const skill of [...(GRADE5_HOMEWORK[base.id] ?? []), ...(GRADE5_REVIEW_SETS[base.id] ?? [])]) {
      if (skill in GRADE5_PRACTICE) seen.add(skill);
    }
  }
  if (seen.size === 0) seen.add('g5U01_1' as Grade5Skill);
  return [...seen];
}

function practiceCopy(q: QuestionActivity, screen: number): QuestionActivity {
  const copy: QuestionActivity = { ...q, stage: 'practice', screen, title: 'შეამოწმე თავი' };
  delete copy.maxAttempts;
  delete copy.revealOnExhaust;
  copy.hints = q.hints && q.hints.length > 0 ? q.hints : [PRACTICE_HINT];
  return copy;
}

function checkCopy(q: QuestionActivity, screen: number, number: number): QuestionActivity {
  const copy: QuestionActivity = { ...q, stage: 'check', screen, title: `ცოდნის შემოწმება ${number}` };
  delete copy.maxAttempts;
  delete copy.revealOnExhaust;
  copy.hints = [];
  return copy;
}

function workedPage(id: string, screen: number, q: QuestionActivity, title = 'დამატებითი მაგალითი'): ExplainActivity {
  const blocks: ExplainBlock[] = [{ type: 'text', text: q.explanation }];
  return {
    id,
    kind: 'explain',
    stage: 'understand',
    screen,
    title,
    prompt: q.prompt,
    blocks,
    mascot: { intro: `${title} — მოდი, ერთად განვიხილოთ.` },
  };
}

function contentPage(raw: ExplainActivity, base: Lesson, screen: number, first: boolean): ExplainActivity {
  const blocks: ExplainBlock[] = [...(raw.blocks ?? [])];
  if (first) {
    blocks.unshift({
      type: 'demo',
      src: `/lessons/g5/${base.id}.svg`,
      alt: `${raw.title ?? 'გაკვეთილი'} — ${DEMO_CAPTION}`,
      caption: DEMO_CAPTION,
    });
  }
  const page: ExplainActivity = {
    id: `explain-${screen}`,
    kind: 'explain',
    stage: 'understand',
    screen,
    title: raw.title ?? 'გაკვეთილი',
    prompt: raw.prompt,
    blocks,
    mascot: raw.mascot ?? { intro: `${raw.title ?? 'გაკვეთილი'} — მოდი, ერთად განვიხილოთ.` },
    ...(raw.interactive ? { interactive: raw.interactive } : {}),
    ...(raw.additionalInteractives ? { additionalInteractives: [...raw.additionalInteractives] } : {}),
  };
  return page;
}

function recapPage(skills: Grade5Skill[], raw: ExplainActivity | undefined, seed: number): ExplainActivity {
  if (raw) {
    return {
      id: 'explain-9',
      kind: 'explain',
      stage: 'understand',
      screen: 9,
      title: raw.title ?? 'შეჯამება',
      prompt: raw.prompt,
      blocks: [...(raw.blocks ?? [])],
      mascot: raw.mascot ?? { intro: 'შეჯამება — გავიმეოროთ მთავარი.' },
    };
  }
  const labels = skills.map((s) => GRADE5_LABEL[s] ?? s).join(' · ');
  const example = generatedQuestion(skills[0]!, seed + 777, 'recap-example', 'practice', 9, 'მაგალითი', 2);
  return {
    id: 'explain-9',
    kind: 'explain',
    stage: 'understand',
    screen: 9,
    title: 'შეჯამება',
    prompt: `ამ გაკვეთილში გავიმეორეთ: ${labels}. გამოიყენე ეს წესები ამოცანის ამოხსნისას და პასუხი შეამოწმე.`,
    blocks: [{ type: 'text', text: `მაგალითი: ${example.prompt} ${example.explanation}` }],
    mascot: { intro: 'შეჯამება — გავიმეოროთ მთავარი.' },
  };
}

export function withGrade5Design(base: Lesson): Lesson {
  if (!/^g5-/.test(base.id)) return base;
  const seed = hashId(base.id);
  const allExplains = base.activities.filter((a): a is ExplainActivity => a.kind === 'explain');
  const understand = allExplains.filter((a) => a.stage === 'understand');
  const rawRecap = understand.find((a) => a.id === 'recap' || a.title === 'შეჯამება');
  const content = understand.filter((a) => a !== rawRecap).slice(0, MAX_BASE_PAGES);
  const allQuestions = base.activities.filter((a): a is QuestionActivity => a.kind === 'question');
  const skills = lessonSkills(base, allQuestions);

  const usedPrompts = new Set<string>();
  const checkPicks: QuestionActivity[] = [];
  const hasExtra = (q: QuestionActivity) => (q.visual || q.response.type !== 'choice' ? 0 : 1);
  const existingChecks = [...allQuestions.filter((q) => q.stage === 'check')].sort((a, b) => hasExtra(a) - hasExtra(b));
  const covers = (q: QuestionActivity) => checkPicks.some((p) => p.skill && p.skill === q.skill);
  for (const q of existingChecks) {
    if (checkPicks.length >= 3) break;
    if (usedPrompts.has(q.prompt) || covers(q)) continue;
    usedPrompts.add(q.prompt);
    checkPicks.push(checkCopy(q, 10, checkPicks.length + 1));
  }
  for (const q of existingChecks) {
    if (checkPicks.length >= 3) break;
    if (usedPrompts.has(q.prompt)) continue;
    usedPrompts.add(q.prompt);
    checkPicks.push(checkCopy(q, 10, checkPicks.length + 1));
  }
  for (let i = 0; checkPicks.length < 3 && i < 200; i++) {
    const skill = skills[i % skills.length]!;
    const q = generatedQuestion(skill, seed + 300 + i, `generated-check-${checkPicks.length + 1}`, 'check', 10, `ცოდნის შემოწმება ${checkPicks.length + 1}`, seed + i + 3);
    if (usedPrompts.has(q.prompt)) continue;
    usedPrompts.add(q.prompt);
    checkPicks.push(q);
  }

  const practicePicks: QuestionActivity[] = [];
  const takePractice = (q: QuestionActivity, fromGenerated = false) => {
    if (practicePicks.length >= 9 || usedPrompts.has(q.prompt)) return;
    usedPrompts.add(q.prompt);
    practicePicks.push(fromGenerated ? q : practiceCopy(q, practicePicks.length + 1));
  };
  const existingNonChecks = [...allQuestions.filter((a) => a.stage === 'practice'), ...allQuestions.filter((a) => a.stage !== 'practice' && a.stage !== 'check')]
    .sort((a, b) => hasExtra(a) - hasExtra(b));
  for (const q of existingNonChecks) {
    if (practicePicks.length >= 9) break;
    takePractice(q);
  }
  for (const q of existingChecks) {
    if (practicePicks.length >= 9) break;
    takePractice(q);
  }
  for (let i = 0; practicePicks.length < 9; i++) {
    const skill = skills[i % skills.length]!;
    const q = generatedQuestion(skill, seed + 600 + i, `generated-practice-${practicePicks.length + 1}`, 'practice', practicePicks.length + 1, 'შეამოწმე თავი', seed + i + 7);
    if (usedPrompts.has(q.prompt)) continue;
    takePractice(q, true);
    if (i > 120) break;
  }
  const practices = practicePicks.map((q, i) => ({ ...q, stage: 'practice' as const, screen: i + 1, title: 'შეამოწმე თავი' }));

  const pages: ExplainActivity[] = content.map((raw, i) => contentPage(raw, base, i + 1, i === 0));
  let extraIndex = 0;
  while (pages.length < MAX_BASE_PAGES) {
    const screen = pages.length + 1;
    const skill = skills[extraIndex % skills.length]!;
    const q = generatedQuestion(skill, seed + 900 + extraIndex, `extra-example-${extraIndex + 1}`, 'practice', screen, 'დამატებითი მაგალითი', seed + extraIndex + 11);
    pages.push(workedPage(`explain-${screen}`, screen, q));
    extraIndex++;
  }
  pages.push(recapPage(skills, rawRecap, seed));

  const labs = base.activities.filter((a): a is ExploreActivity => a.kind === 'explore' && !REVIEW_TOOLS.has(a.tool.tool));
  for (const lab of labs) {
    const idx = Math.max(0, Math.min(pages.length - 1, (lab.screen ?? 2) - 2));
    const page = pages[idx]!;
    const embedded = { title: lab.title ?? 'ვიზუალური გამოკვლევა', prompt: lab.prompt, tool: lab.tool };
    if (!page.interactive) page.interactive = embedded;
    else page.additionalInteractives = [...(page.additionalInteractives ?? []), embedded];
  }

  const activities: Array<ExplainActivity | QuestionActivity> = [];
  for (let i = 0; i < 9; i++) {
    activities.push(pages[i]!);
    activities.push(practices[i]!);
  }
  for (const q of checkPicks) activities.push({ ...q, screen: 10 });

  return {
    ...base,
    status: 'published',
    screenCount: 10,
    shufflePractice: false,
    completion: { minCheckCorrect: 2 },
    activities,
    mascot: {
      complete: 'შესანიშნავია! გაკვეთილი დასრულებულია — გადადი შემდეგ გაკვეთილზე.',
      retry: 'ჯერ არ დასრულებულა. გაიმეორე მაგალითები და კიდევ სცადე შემოწმება.',
    },
  };
}
