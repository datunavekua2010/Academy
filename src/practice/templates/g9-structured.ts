import type { QuestionTemplate } from './types';
import { defineTemplate } from './types';
import { GRADE9_TOPICS } from '../grade9-curriculum';
import type { MistakeTag } from '../structured/types';
import { equivalentMonomials } from '../symbolic';
import { G9_U01_U03_TEMPLATES } from './g9-u01-u03';
import { G9_U04_U08_TEMPLATES } from './g9-u04-u08';
import { G9_U09_U13_TEMPLATES } from './g9-u09-u13';
import { G9_U14_U18_TEMPLATES } from './g9-u14-u18';

/**
 * Grade 9 structured migration.
 *
 * The legacy Grade 9 bank was generated with a few systematic defects:
 * two-option questions used "სხვა" as the only wrong choice, matching tasks
 * were crammed into one prompt string, explanations only repeated the answer,
 * and the skill label came from a different unit order than the curriculum.
 *
 * This module converts every legacy template to the canonical structured form:
 *  - "შეუსაბამე" templates become real matching questions (items, choices, map);
 *  - "სხვა" is replaced with three sibling distractors, each tagged with a
 *    realistic mistake;
 *  - prompts are cleaned, hints and explanations are written;
 *  - every template is filed under the curriculum skill that matches its label.
 * Templates that still fail validation are hidden by the question gate.
 */

const LEGACY = [
  ...G9_U01_U03_TEMPLATES,
  ...G9_U04_U08_TEMPLATES,
  ...G9_U09_U13_TEMPLATES,
  ...G9_U14_U18_TEMPLATES,
];

const OTHER_RE = /^(სხვა|სხვა პასუხი|სხვა ვარიანტი|სხვა\.?|other)$/i;

/** Prompts where the answer word appeared in the condition; rephrased so it does not leak. */
const PROMPT_FIXES: Record<string, string> = {
  'g9-u16-02-q4': 'რადიუსის გაორმაგებისას როგორ იცვლება წრეწირის სიგრძე?',
  'g9-u16-05-q5': 'ცენტრალური კუთხის გაორმაგებისას უცვლელი რადიუსით როგორ იცვლება სექტორის ფართობი?',
  'g9-u16-06-q4': 'ერთი წრის ორი ქორდის დაშორებები ცენტრიდან:',
  'g9-u01-05-q3': 'როგორ იწერება მანძილი ორ ნამდვილ რიცხვს a და b შორის აბსოლუტური მნიშვნელობით?',
};
const VARS = { v: 0 };

type SkillRef = { grade: 9; topicId: string; subtopicId: string; title: string; unitCode: string };

const SKILLS: SkillRef[] = GRADE9_TOPICS.flatMap((topic) =>
  topic.units.flatMap((unit) =>
    unit.subtopics.map((sub) => ({
      grade: 9 as const,
      topicId: topic.id,
      subtopicId: sub.id,
      title: sub.title,
      unitCode: unit.code,
    })),
  ),
);

/** Source unit -> target curriculum units. U01-U03, U05-U07, U13, U16, U18 align directly. */
const TARGET_UNITS: Record<number, number[]> = {
  1: [1], 2: [2], 3: [3], 4: [4, 10], 5: [5], 6: [6], 7: [7], 8: [8, 9],
  9: [2], 10: [2], 11: [10], 12: [11], 13: [12], 14: [17, 9], 15: [14, 15],
  16: [16], 17: [16, 15], 18: [18],
};

const STOP = new Set(['და', 'ან', 'რიცხვები', 'რიცხვების', 'ამოცანები', 'შერეული', 'მარტივი', 'პოვნა', 'გამოყენება', 'მათი', 'როგორც']);

function tokens(text: string): Set<string> {
  return new Set(
    text.toLowerCase().replace(/[^ა-ჰ0-9]+/g, ' ').split(' ').filter((w) => w.length >= 4 && !STOP.has(w)),
  );
}

function titleScore(a: string, b: string): number {
  const ta = tokens(a);
  const tb = tokens(b);
  if (ta.size === 0 || tb.size === 0) return 0;
  let common = 0;
  for (const token of ta) if (tb.has(token)) common += 1;
  return common / Math.min(ta.size, tb.size);
}

function destinationFor(legacy: (typeof LEGACY)[number]): SkillRef {
  const unitNumber = Number(legacy.unit?.slice(1) ?? legacy.subtopicId.slice(1, 3));
  const candidates = SKILLS.filter((skill) => (TARGET_UNITS[unitNumber] ?? [unitNumber]).includes(Number(skill.unitCode.slice(1))));
  let best: SkillRef | null = null;
  let bestScore = 0;
  for (const candidate of candidates) {
    const score = titleScore(legacy.subtopic ?? '', candidate.title);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  if (best) return best;
  return SKILLS.find((skill) => skill.subtopicId === legacy.subtopicId) ?? SKILLS[0]!;
}

function parseNumber(text: string): number | null {
  const cleaned = text.trim().replace(/−/g, '-').replace(',', '.');
  if (!/^[+-]?\d+(\.\d+)?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

export function classifyMistake(answer: string, wrong: string): MistakeTag {
  const a = parseNumber(answer);
  const w = parseNumber(wrong);
  if (a !== null && w !== null) {
    if (w === -a && a !== 0) return 'sign-error';
    if (Math.abs(w - a) === 1) return 'off-by-one';
    if (a !== 0 && (Math.abs(w) === Math.abs(a) * 10 || Math.abs(w) === Math.abs(a) / 10)) return 'place-value';
    return 'operation-slip';
  }
  if (/^[\d\s+\-−*×/÷().^xXyYaAbBmMnN]+$/.test(answer) && /^[\d\s+\-−*×/÷().^xXyYaAbBmMnN]+$/.test(wrong)) {
    const strip = (s: string) => s.replace(/\s/g, '');
    if (strip(answer) === strip(wrong)) return 'swapped-order';
    if (answer.includes('-') !== wrong.includes('-') && strip(answer.replace(/-/g, '')) === strip(wrong.replace(/-/g, ''))) return 'sign-error';
    return 'wrong-formula';
  }
  if (answer.trim().toLowerCase() === wrong.trim().toLowerCase()) return 'operation-slip';
  return 'wrong-category';
}

export function feedbackFor(tag: MistakeTag): string {
  switch (tag) {
    case 'sign-error': return 'შეამოწმე ნიშანი: უარყოფითი რიცხვის გამყოფზე ან მამრავლზე ნიშანი იცვლება.';
    case 'off-by-one': return 'შეამოწმე ერთით ნაკლები ან მეტი ნაბიჯი — დათვალე ზუსტად.';
    case 'place-value': return 'შეამოწმე ათობითი ადგილი ან ათის ხარისხი.';
    case 'rounding': return 'შეამოწმე დამრგვალების წესი და საჭირო სიზუსტე.';
    case 'unit-slip': return 'შეამოწმე ერთეული და გადაიყვანე სწორ თანაფარდობაში.';
    case 'swapped-coordinates': return 'შეამოწმე x და y ადგილები: ჯერ x, შემდეგ y.';
    case 'wrong-formula': return 'შეამოწმე ფორმულა ან წესი, სანამ ჩასვამ მნიშვნელობებს.';
    case 'partial-set': return 'ამონახსნის ყველა ნაწილი უნდა იყოს ჩართული.';
    case 'swapped-order': return 'შეამოწმე ოპერაციების ან ელემენტების რიგი.';
    case 'wrong-match': return 'შეადარე ელემენტის თვისება და ვარიანტის არსი.';
    case 'syntax-error': return 'შეამოწმე კოდის სინტაქსი და ბრჭყალები.';
    default: return 'შეადარე ამოხსნის ნაბიჯები და იპოვე, სად დაუშვი შეცდომა.';
  }
}

interface ParsedMatching {
  prompt: string;
  items: string[];
  choices: string[];
  key: string;
  explanation: string;
}

const CHOICES_MARKER = /(?:ვარიანტები|კატეგორიები|მნიშვნელობები|სახეები|ჩანაწერები|ადგილები|საპირისპიროები|წილადები|ათწილადები|მანძილები|პასუხები|ინტერვალები)\s*:/;
const ITEMS_MARKER = /(?:მოცემული(ა)?|რიცხვები|ელემენტები)\s*:/;

/** Remove the list part from a matching prompt and keep the task sentence. */
function cleanMatchingPrompt(prompt: string): string {
  const candidates: number[] = [];
  const items = prompt.search(ITEMS_MARKER);
  if (items >= 0) candidates.push(items);
  const dash = prompt.search(/\s+-\s+/);
  if (dash >= 0) candidates.push(dash);
  const choice = prompt.search(CHOICES_MARKER);
  if (choice > 0 && prompt.slice(0, choice).trim().endsWith('.')) candidates.push(choice);
  const cut = candidates.length > 0 ? Math.min(...candidates) : -1;
  let before = (cut >= 0 ? prompt.slice(0, cut) : prompt).trim();
  before = before.replace(/[.:;,]+$/, '').replace(/^\s*[-–—]\s*/, '').trim();
  return before.length >= 12 ? `${before}.` : 'შეუსაბამე ყოველი ელემენტი მის შესაბამის ვარიანტს.';
}

/** Extract left-column items for prompts where the answer is ordered by position. */
function extractPromptItems(prompt: string): string[] {
  const choice = prompt.search(CHOICES_MARKER);
  const listPart = choice >= 0 ? prompt.slice(0, choice) : prompt;
  if (/\s+-\s+/.test(listPart)) {
    const dash = listPart.search(/\s+-\s+/);
    return listPart
      .slice(dash)
      .split(/\s+-\s+/)
      .map((part) => part.trim().replace(/[.;]+$/, ''))
      .filter(Boolean);
  }
  const itemsMarker = listPart.search(ITEMS_MARKER);
  if (itemsMarker >= 0) {
    const text = listPart.slice(listPart.indexOf(':', itemsMarker) + 1).trim().replace(/[.;]+$/, '');
    const numbered = text.split(';').map((part) => part.trim().replace(/^\d+\s*[.)]\s*/, '')).filter(Boolean);
    if (numbered.length >= 2) return numbered;
    return text.split(/,\s*/).map((part) => part.trim()).filter(Boolean);
  }
  return [];
}

function splitAnswerValues(text: string): string[] {
  const trimmed = text.trim().replace(/[.;]+$/, '');
  const parts = (trimmed.includes(';') ? trimmed.split(';') : trimmed.split(/,\s*(?![^()]*\))/)).map((part) => part.trim()).filter(Boolean);
  return parts;
}

function parseMatching(prompt: string, rawAnswer: string): ParsedMatching | null {
  const cleanPrompt = cleanMatchingPrompt(prompt);

  // Most matching answers are explicit pairs: `left → right; left → right`.
  const pairParts = rawAnswer.split(';').map((part) => part.trim()).filter(Boolean);
  if (pairParts.length >= 2 && pairParts.every((part) => /(?:→|->|=>)/.test(part))) {
    const pairs = pairParts.map((part) => {
      const [left, ...rest] = part.split(/\s*(?:→|->|=>)\s*/);
      return { left: (left ?? '').trim(), right: rest.join(' ').trim() };
    });
    if (pairs.every((pair) => pair.left && pair.right)) {
      const items = pairs.map((pair) => pair.left);
      const choices: string[] = [];
      for (const pair of pairs) if (!choices.includes(pair.right)) choices.push(pair.right);
      if (items.length >= 2 && choices.length >= 2 && new Set(items).size === items.length) {
        const key = pairs.map((pair, index) => `${index}:${choices.indexOf(pair.right)}`).join('|');
        const explanation = `სწორი შესაბამისობა: ${items.map((item, index) => `${index + 1}) ${item} → ${choices[Number(key.split('|')[index]!.split(':')[1])]}`).join('; ')}.`;
        return { prompt: cleanPrompt, items, choices, key, explanation };
      }
    }
  }

  // Some matching answers list the right side in the prompt item order.
  const ordered = rawAnswer.match(/^(?:შესაბამისად|იმავე თანმიმდევრობით|თანმიმდევრობით)\s*:\s*(.+)$/);
  if (ordered) {
    const choices = splitAnswerValues(ordered[1]!);
    const items = extractPromptItems(prompt);
    if (items.length >= 2 && items.length === choices.length && new Set(items).size === items.length && new Set(choices).size === choices.length) {
      const key = items.map((_, index) => `${index}:${index}`).join('|');
      const explanation = `სწორი შესაბამისობა: ${items.map((item, index) => `${index + 1}) ${item} → ${choices[index]}`).join('; ')}.`;
      return { prompt: cleanPrompt, items, choices, key, explanation };
    }
  }
  return null;
}

function cleanChoicePrompt(prompt: string): string {
  return prompt.replace(/\bმოცემული\s*:.*$/s, '').trim() || prompt;
}

function siblingPool(subtopicId: string): string[] {
  const pool: string[] = [];
  for (const candidate of LEGACY) {
    if (candidate.subtopicId !== subtopicId) continue;
    if (!candidate.options) continue;
    for (const option of candidate.options(VARS) as string[]) {
      const text = String(option).trim();
      if (!text || OTHER_RE.test(text) || text.includes('→') || pool.includes(text)) continue;
      pool.push(text);
    }
  }
  return pool;
}

function numericNearMisses(answer: string): string[] {
  const value = parseNumber(answer);
  if (value === null) return [];
  const out: string[] = [];
  for (const offset of [1, -1, 2, -2, 10, -10]) {
    const candidate: number = value + offset;
    if (candidate !== value && !out.includes(String(candidate))) out.push(String(candidate));
    if (out.length === 3) break;
  }
  return out;
}

function distractorsFor(answer: string, pool: string[]): string[] {
  const wrong: string[] = [];
  for (const candidate of pool) {
    if (candidate === answer || wrong.includes(candidate)) continue;
    wrong.push(candidate);
    if (wrong.length === 3) break;
  }
  if (wrong.length < 3) {
    for (const candidate of numericNearMisses(answer)) {
      if (candidate !== answer && !wrong.includes(candidate)) wrong.push(candidate);
      if (wrong.length === 3) break;
    }
  }
  return wrong;
}

function hintFor(kind: string, skill: string): string {
  if (kind === 'matching') return 'დაადგინე ყველაზე ადვილი წყვილი, შემდეგ დანარჩენი ელემენტები ერთმანეთს შეადარე.';
  if (kind === 'entry') return 'გააკეთე გამოთვლა ეტაპობრივად და შეამოწმე ჩასმით.';
  if (kind === 'choice') return `გაიხსენე თემა „${skill}“ და გამორიცხე აშკარად არასწორი ვარიანტები.`;
  return `გაიხსენე თემა „${skill}“ და შეამოწმე თითოეული ნაბიჯი.`;
}

function explanationFor(kind: string, legacy: (typeof LEGACY)[number], answer: string, skill: string): string {
  const old = legacy.explanation({ vars: VARS, answer }).trim();
  if (old && old !== answer.trim() && old.length >= answer.trim().length + 8) return old;
  if (kind === 'entry') return `სწორი პასუხია ${answer}. ${hintFor(kind, skill)}`;
  return `სწორი პასუხია ${answer}. ${hintFor(kind, skill)}`;
}

function entryFormatFor(answer: string): NonNullable<QuestionTemplate['format']> {
  const text = answer.trim();
  if (/^[+-−]?\d+$/.test(text)) return { kind: 'integer', entry: true };
  if (/^[+-−]?\d+[.,]\d+$/.test(text)) return { kind: 'decimal', entry: true };
  return { kind: 'text', entry: true, symbolic: true };
}

/** Convert one legacy template to the structured, validated template shape. */
function convert(template: (typeof LEGACY)[number]): QuestionTemplate {
  const dest = destinationFor(template);
  const answerRaw = template.answer(VARS, {});
  const answer = String(answerRaw);
  const skill = dest.title;
  let prompt = PROMPT_FIXES[template.id] ?? template.prompt.trim();
  let options: string[] | undefined;
  let matchItems: string[] | undefined;
  let matchChoices: string[] | undefined;
  let answerMap = answer;
  let entryFormat: QuestionTemplate['format'] | undefined = template.format?.entry ? template.format : undefined;
  let mistakeTags: Record<string, string> | undefined;

  const wantsWrite = /ჩაწერე|შეიყვანე|დაწერე|___/.test(prompt);
  const wantsMatching = /შეუსაბამე|დააკავშირე|შეეთავსე/.test(prompt);
  const numericAnswer = /^[+-−]?\d+([.,]\d+)?$/.test(answer.trim());
  // Typed tasks work only when the answer has a reliable typed comparator
  // (a number or an equivalent-monomial expression). Sums/units stay choice
  // tasks with the prompt wording aligned to „აირჩიე“.
  const canType = numericAnswer || equivalentMonomials(answer, answer);
  let kind: 'matching' | 'entry' | 'choice';
  if (wantsMatching || template.questionType === 4) {
    const parsed = parseMatching(prompt, answer);
    if (parsed) {
      kind = 'matching';
      prompt = parsed.prompt;
      matchItems = parsed.items;
      matchChoices = parsed.choices;
      answerMap = parsed.key;
    } else {
      kind = (wantsWrite || template.format?.entry) && canType ? 'entry' : 'choice';
    }
  } else if ((wantsWrite || template.format?.entry) && canType) {
    kind = 'entry';
  } else {
    kind = 'choice';
  }

  let explanation = kind === 'matching' && matchItems && matchChoices
    ? `სწორი შესაბამისობა: ${matchItems.map((item, index) => `${index + 1}) ${item} → ${matchChoices![Number(answerMap.split('|')[index]!.split(':')[1])]}`).join('; ')}.`
    : explanationFor(kind, template, answer, skill);
  let hint = template.hint ?? hintFor(kind, skill);

  if (kind === 'choice') {
    prompt = cleanChoicePrompt(prompt);
    const rawOptions = (template.options?.(VARS) ?? []).map(String).filter((option) => !OTHER_RE.test(option.trim()));
    const unique = [...new Set(rawOptions)];
    if (unique.length >= 4 && unique.includes(answer)) {
      options = [answer, ...unique.filter((option) => option !== answer).slice(0, 3)];
    } else {
      const wrong = distractorsFor(answer, [
        ...unique.filter((option) => option !== answer),
        ...siblingPool(template.subtopicId),
      ]);
      if (wrong.length === 3) options = [answer, ...wrong];
    }
    if (options) {
      mistakeTags = Object.fromEntries(options.filter((option) => option !== answer).map((option) => [option, classifyMistake(answer, option)]));
    }
  } else if (kind === 'entry') {
    // The legacy bank sometimes asked for a typed expression but offered
    // "answer | სხვა" buttons. The wording is a typed task, so convert it to a
    // real typed question instead of hiding it.
    if (numericAnswer) answerMap = answer.replace(/−/g, '-').replace(',', '.');
    if (!entryFormat) entryFormat = entryFormatFor(answerMap);
    explanation = explanationFor('entry', template, answer, skill);
    hint = hintFor('entry', skill);
  } else {
    hint = hintFor('matching', skill);
  }

  const base = {
    id: template.id,
    grade: 9 as const,
    topicId: dest.topicId,
    unitId: dest.topicId,
    subtopicId: dest.subtopicId,
    unit: dest.unitCode,
    subtopic: skill,
    questionType: template.questionType,
    prompt,
    variables: { v: { kind: 'choice' as const, values: [0, 1] } },
    answer: () => answerMap,
    explanation: () => explanation,
    hint,
    difficulty: template.difficulty ?? 2,
    ...(kind === 'entry' && entryFormat ? { format: entryFormat } : {}),
    ...(mistakeTags && Object.keys(mistakeTags).length > 0 ? { mistakeTags } : {}),
  };

  if (kind === 'matching' && matchItems && matchChoices) {
    return defineTemplate({
      ...base,
      structuredType: 'matching',
      matchItems: () => matchItems!,
      matchChoices: () => matchChoices!,
    });
  }
  if (options) {
    return defineTemplate({ ...base, structuredType: 'single-choice' as const, options: () => [...options!], optionCount: 4 });
  }
  return defineTemplate({
    ...base,
    structuredType: answer.trim() !== '' && /^[+-−]?\d+([.,]\d+)?$/.test(answer.trim()) ? 'number' : 'expression',
  });
}

export const G9_STRUCTURED_TEMPLATES: QuestionTemplate[] = LEGACY.map(convert);
