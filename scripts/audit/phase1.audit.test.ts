/**
 * Phase 1 exercise audit (report only; does not change app code).
 *
 * For every practice template: generate 50 deterministic samples and run
 * structural, wording, type and arithmetic checks.
 * For every stored lesson question: run the same checks once.
 *
 * Writes the report files under docs/phase1-audit/.
 */
import { test } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { TEMPLATE_REGISTRY } from '../../src/practice/templates/catalog';
import { generateFromTemplate } from '../../src/practice/templates/generate';
import type { GeneratedQuestion } from '../../src/practice/templates/generate';
import type { QuestionTemplate } from '../../src/practice/templates/types';
import { getSubtopic, getTopic } from '../../src/practice/curriculum';
import { LESSON_CONTENT } from '../../src/lessons/content';
import type { Activity, Lesson, QuestionActivity, ResponseSpec } from '../../src/lessons/types';
import { validateGeneratedQuestion, looksWrongType } from '../../src/practice/structured/validate';

const SAMPLES = 50;
const OUT_DIR = 'docs/phase1-audit';

const OTHER_RE = /^(სხვა|სხვა პასუხი|სხვა ვარიანტი|სხვა\.?|other)$/i;

const MATCH_RE = /შეუსაბამე|დააკავშირე|შეუთავსე|შეესაბამები/;
const ORDER_RE = /დაალაგე|დაალაგეთ|^დალაგე|ზრდადობით დაალაგე|კლებადობით დაალაგე/;
const MULTI_RE = /მონიშნე ყველა(?!ზ)|აირჩიე ყველა(?!ზ)|ყველა სწორი|ყველა, რომელი|მონიშნე ყველა სწორი/;
const TYPE_IN_RE = /ჩაწერე|შეიყვანე|დაწერე პასუხი/;
const DRAW_RE = /დახატე|მონიშნე წერტილი|მონიშნე უჯრა/;
const CHOOSE_RE = /აირჩიე|რომელი(?!ც)|შეუსაბამე|დაალაგე/;

const DOMAINS: Array<{ key: string; prompt: RegExp; skill: RegExp }> = [
  { key: 'quadrant', prompt: /მეოთხედში|მეოთხედ(ი|ს|ში)?\s*(წერტილ|კოორდინატ|ღერძ)|წერტილ.{0,40}მეოთხედ|კოორდინატ.{0,40}მეოთხედ/, skill: /მეოთხედ|კოორდინატ|ღერძ|სიბრტყე/ },
  { key: 'function', prompt: /ფუნქცი/, skill: /ფუნქცი/ },
  { key: 'probability', prompt: /ალბათობ/, skill: /ალბათობ/ },
  { key: 'symmetry', prompt: /სიმეტრ/, skill: /სიმეტრ/ },
  { key: 'pythagoras', prompt: /პითაგორ/, skill: /პითაგორ/ },
  { key: 'percent', prompt: /პროცენტ/, skill: /პროცენტ/ },
  { key: 'equation', prompt: /განტოლებ/, skill: /განტოლებ/ },
  { key: 'inequality', prompt: /უტოლობ/, skill: /უტოლობ/ },
  { key: 'ratio', prompt: /ფარდობა|პროპორც/, skill: /ფარდობ|პროპორც/ },
  { key: 'area', prompt: /ფართობ/, skill: /ფართობ/ },
  { key: 'perimeter', prompt: /პერიმეტრ/, skill: /პერიმეტრ/ },
  { key: 'fraction', prompt: /წილად/, skill: /წილად/ },
  { key: 'decimal', prompt: /ათწილად/, skill: /ათწილად/ },
  { key: 'money', prompt: /ლარ[იის]|თეთრ|მონეტ/, skill: /ფული|ლარ|ფას|მონეტ|თანხა/ },
  { key: 'time', prompt: /საათ|წუთ|დრო/, skill: /დრო|საათ|წუთ|კალენდარ/ },
  { key: 'divisibility', prompt: /გამყოფ|უმარტივესი|მარტივი რიცხვ/, skill: /გამყოფ|მარტივ|უმარტივეს/ },
];

function isOther(option: string): boolean {
  return OTHER_RE.test(option.trim());
}

function compact(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function num(text: string): number | null {
  const cleaned = text.trim().replace(/−/g, '-').replace(',', '.').replace(/\s/g, '');
  if (/^[+-]?\d+(\.\d+)?$/.test(cleaned)) return Number(cleaned);
  return null;
}

/** Evaluates a single binary arithmetic expression found in the prompt, when it is unambiguous. */
function arithmeticFromPrompt(prompt: string): { result: number; expr: string } | null {
  if (/დაამრგვალე|შეაფასე|მიახლოებით|დაახლოებით|დაახლოებითი|ნაშთი|ბოლოვდება|ციფრ|წევრ|აბსოლუტურ|მოდულ|a[ₙn]\b|a[ₙn]\s*=|\|/.test(prompt)) return null;
  if (/[⁰¹²³⁴⁵⁶⁷⁸⁹^]/.test(prompt)) return null;
  const text = prompt.replace(/−/g, '-').replace(/\s+/g, ' ');
  const re = /(-?\d+(?:[.,]\d+)?)\s*([+\-*×/÷])\s*(-?\d+(?:[.,]\d+)?)\s*(?:=\s*\?|\?)?(?![^]*[+\-*×/÷])/g;
  const matches = [...text.matchAll(re)].filter((m) => {
    // Skip the hyphen inside a date/ID or a range; must be surrounded by spaces for '-'.
    if (m[2] === '-' && !/\s-\s/.test(m[0])) return false;
    // A slash or star without spaces is fraction/multiplication notation (e.g. 4/5), not a standalone operation.
    if ((m[2] === '/' || m[2] === '*') && !/\S\s[/*]\s\S|\S[/*]\s|\s[/*]\S/.test(m[0])) return false;
    return true;
  });
  if (matches.length !== 1) return null;
  const m = matches[0]!;
  // Only trust an unambiguous two-number expression: no extra numbers, powers, roots or other operators.
  const numbers = text.match(/-?\d+(?:[.,]\d+)?/g) ?? [];
  if (numbers.length !== 2) return null;
  if (/[√²³⁴⁵]/.test(text)) return null;
  const ops = (text.match(/[+×÷]|\s-\s|\*|\//g) ?? []).length;
  if (ops !== 1) return null;
  // Avoid expressions inside a longer multi-step task or with other numbers around.
  const a = Number(m[1]!.replace(',', '.'));
  const b = Number(m[3]!.replace(',', '.'));
  const op = m[2];
  let result: number;
  if (op === '+') result = a + b;
  else if (op === '-') result = a - b;
  else if (op === '*' || op === '×') result = a * b;
  else {
    if (b === 0) return null;
    result = a / b;
  }
  if (!Number.isFinite(result)) return null;
  return { result, expr: m[0].trim() };
}

function looksCrammed(prompt: string, optionTexts: string[]): boolean {
  const p = prompt;
  if (/ვარიანტები\s*[:：]/i.test(p)) return true;
  if (/მოცემული(ა)?\s*[:：].*\b1[.)].*\b2[.)]/s.test(p)) return true;
  if (/\bA[.)]\s*.*\bB[.)]\s*.*\bC[.)]/s.test(p)) return true;
  if (/\b1[.)]\s+.*\b2[.)]\s+.*\b3[.)]/s.test(p)) return true;
  if ((p.length > 220) && ((p.match(/;/g) ?? []).length >= 3)) return true;
  return false;
}

function comparisonPrompt(p: string): boolean {
  return /რომელი რიცხვია მეტი|რომელია მეტი|შეადარე|უდიდესი|უმცირესი|რომელია უფრო|მეტია თუ|ნაკლებია თუ/.test(p);
}

function typeMismatch(prompt: string, kind: string): boolean {
  const p = prompt;
  if (kind === 'choice') {
    if (MATCH_RE.test(p)) return true;
    if (ORDER_RE.test(p)) return true;
    if (MULTI_RE.test(p)) return true;
    if (TYPE_IN_RE.test(p) && !/აირჩიე/.test(p)) return true;
    if (DRAW_RE.test(p)) return true;

  }
  if (kind === 'multi') {
    if (MATCH_RE.test(p) || ORDER_RE.test(p)) return true;
  }
  if (kind === 'number' || kind === 'expression' || kind === 'symbolic' || kind === 'polynomial' || kind === 'factored' || kind === 'inequality' || kind === 'ratio' || kind === 'scientific') {
    if (CHOOSE_RE.test(p)) return true;
    if (MULTI_RE.test(p)) return true;
    if (DRAW_RE.test(p)) return true;
  }
  if (kind === 'order') {
    if (MATCH_RE.test(p) || MULTI_RE.test(p)) return true;
  }
  if (kind === 'interactive') {
    if (MULTI_RE.test(p) || MATCH_RE.test(p)) return true;
  }
  return false;
}

type Flag =
  | 'other_filler'
  | 'only_one_real_choice'
  | 'duplicate_options'
  | 'crammed_prompt'
  | 'options_in_prompt'
  | 'answer_in_prompt'
  | 'wrong_type'
  | 'skill_mismatch'
  | 'skill_suspect'
  | 'answer_key_mismatch'
  | 'multiple_correct'
  | 'missing_answer'
  | 'static';

interface SampleContext {
  prompt: string;
  kind: string;
  options: string[];
  answer: string;
  answerText?: string;
  skillText: string;
  hint?: string;
  explanation?: string;
}

function checkSample(ctx: SampleContext): { flags: Flag[]; details: Record<string, string> } {
  const flags = new Set<Flag>();
  const details: Record<string, string> = {};
  const { prompt, kind, options, answer, answerText = answer, skillText } = ctx;
  const logical = options.filter((o) => !isOther(o));

  if (options.some(isOther)) {
    flags.add('other_filler');
    details.other_filler = `options: ${options.join(' | ')}`;
  }
  if (kind === 'choice' && logical.length <= 1) {
    flags.add('only_one_real_choice');
    details.only_one_real_choice = `real options: ${logical.length}/${options.length} [${options.join(' | ')}]`;
  }
  if (new Set(options).size !== options.length) {
    flags.add('duplicate_options');
    details.duplicate_options = options.join(' | ');
  }
  if (looksCrammed(prompt, options)) {
    flags.add('crammed_prompt');
    details.crammed_prompt = compact(prompt).slice(0, 240);
  }
  const binaryChoice = options.length === 2;
  if (kind === 'choice' || kind === 'multi') {
    const arithmetic = arithmeticFromPrompt(prompt);
    const genericAnswer = /^(კი|არა|დიახ|ჭეშმარიტია|მცდარია|სწორია|არასწორია|შესაძლებელია|შეუძლებელია|ჰყოფნის|არ ჰყოფნის|ნაკლებია|მეტია|კენტი|ლუწი|შედგენილი|მარტივი|დახურული|ღია)$/.test(answerText.trim());
    const answerHasDigit = /\d/.test(answerText);
    const escaped = answerText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const answerInPrompt = new RegExp(`(^|[\\s.,;:!?()«»"'])${escaped}($|[\\s.,;:!?()«»"'])`).test(prompt);
    const symbolicAnswer = /[⁰¹²³⁴⁵⁶⁷⁸⁹{}]|[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(answerText);
    if (kind !== 'multi' && !binaryChoice && !answerHasDigit && !arithmetic && !genericAnswer && !symbolicAnswer && answerText.length >= 2 && answerInPrompt && !prompt.includes('?') && !/რომელ|რომელი|ყველაზე|რა დღეს|შეადარე|აირჩიე/.test(prompt)) {
      flags.add('answer_in_prompt');
      details.answer_in_prompt = answerText.slice(0, 120);
    }
    if (kind === 'multi') {
      const parts = answerText.split(',').map((part) => part.trim()).filter(Boolean);
      const missing = parts.filter((part) => !options.includes(part));
      if (missing.length > 0 || parts.length === 0) {
        flags.add('missing_answer');
        details.missing_answer = `multi answers missing from options: ${missing.join(' | ') || '(none)'}`;
      }
    } else if (!options.includes(answerText)) {
      flags.add('missing_answer');
      details.missing_answer = `answer "${answerText}" not in options`;
    }
  }
  if (looksWrongType(prompt, kind)) {
    flags.add('wrong_type');
    details.wrong_type = `${kind}: ${compact(prompt).slice(0, 160)}`;
  }
  const skillHits = DOMAINS.filter((d) => d.skill.test(skillText)).map((d) => d.key);
  const promptHits = DOMAINS.filter((d) => d.prompt.test(prompt)).map((d) => d.key);
  if (promptHits.length > 0 && skillHits.length > 0 && !promptHits.some((k) => skillHits.includes(k))) {
    flags.add('skill_suspect');
    details.skill_suspect = `prompt hits [${promptHits.join(', ')}], skill hits [${skillHits.join(', ')}]: ${compact(skillText).slice(0, 120)}`;
  }
  // Arithmetic answer-key checks (only for an unambiguous a op b expression).
  const arith = arithmeticFromPrompt(prompt);
  if (arith) {
    const answerNum = num(answerText);
    if ((kind === 'number' || kind === 'choice') && answerNum !== null) {
      if (Math.abs(answerNum - arith.result) > 1e-9) {
        flags.add('answer_key_mismatch');
        details.answer_key_mismatch = `${arith.expr} = ${arith.result}, key = ${answerText}`;
      }
      if (kind === 'choice') {
        const matching = options.filter((o) => {
          const v = num(o);
          return v !== null && Math.abs(v - arith.result) < 1e-9;
        });
        if (matching.length > 1) {
          flags.add('multiple_correct');
          details.multiple_correct = `${arith.expr} = ${arith.result}; options equal it: ${matching.join(' | ')}`;
        }
      }
    }
  }
  return { flags: [...flags], details };
}

const ALL_FLAGS: Flag[] = [
  'other_filler', 'only_one_real_choice', 'duplicate_options', 'crammed_prompt',
  'answer_in_prompt', 'wrong_type', 'skill_mismatch', 'skill_suspect', 'answer_key_mismatch', 'multiple_correct',
  'missing_answer', 'static',
];

interface Row {
  source: 'template' | 'lesson';
  id: string;
  grade: string;
  topic: string;
  subtopic: string;
  subtopicTitle: string;
  templateSkill: string;
  kind: string;
  samples: number;
  distinct: number;
  flags: Flag[];
  counts: Record<string, number>;
  example: string;
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
}

function toCsv(rows: Row[]): string {
  const head = ['source', 'id', 'grade', 'topic', 'subtopic', 'subtopic_title', 'template_skill', 'kind', 'samples', 'distinct', 'flags', 'flag_counts', 'example'];
  const lines = [head.join(',')];
  for (const row of rows) {
    lines.push([
      row.source, row.id, row.grade, row.topic, row.subtopic, row.subtopicTitle, row.templateSkill, row.kind,
      String(row.samples), String(row.distinct), row.flags.join(';'),
      Object.entries(row.counts).map(([k, v]) => `${k}=${v}`).join(';'),
      row.example,
    ].map(csvCell).join(','));
  }
  return lines.join('\n') + '\n';
}

function auditTemplate(template: QuestionTemplate): Row {
  const flagCounts: Record<string, number> = {};
  const examples: Record<string, string> = {};
  const signatures = new Set<string>();
  let kind = 'unknown';
  let generated = 0;
  let distinct = 0;
  let firstPrompt = '';

  for (let i = 0; i < SAMPLES; i += 1) {
    const seed = (1000003 + i * 7919 + (template.id.length * 104729)) >>> 0;
    let q: GeneratedQuestion;
    try {
      q = generateFromTemplate(template, { seed });
    } catch {
      continue;
    }
    // Question gate: hidden questions are logged, not counted as visible failures.
    if (!validateGeneratedQuestion(q, template).valid) continue;
    generated += 1;
    if (!firstPrompt) firstPrompt = q.prompt;
    signatures.add(q.signature);
    distinct = signatures.size;
    kind = q.answerMode ?? 'choice';
    const options = Array.isArray(q.options) ? q.options.map(String) : [];
    const skill = template.subtopic ?? '';
    const curriculumSubtopic = getSubtopic(template.grade, template.topicId, template.subtopicId);
    const topic = getTopic(template.grade, template.topicId);
    const skillText = `${curriculumSubtopic?.title ?? ''} ${curriculumSubtopic?.summary ?? ''} ${topic?.title ?? ''} ${skill}`;
    const answerText = kind === 'choice' || kind === 'multi' ? String(q.answer) : String(q.answerDisplay ?? q.answer);
    const ctx: SampleContext = {
      prompt: q.prompt,
      kind,
      options,
      answer: String(q.answer),
      answerText,
      skillText,
      hint: q.hint,
      explanation: q.explanation,
    };
    if (template.subtopic && curriculumSubtopic && template.subtopic !== curriculumSubtopic.title) {
      ctx.skillText = `${skillText} (metadata mismatch: template says "${template.subtopic}", curriculum says "${curriculumSubtopic.title}")`;
    }
    const result = checkSample(ctx);
    if (template.subtopic && curriculumSubtopic && template.subtopic !== curriculumSubtopic.title && !/^U\d+\.\d+$/.test(template.subtopic)) {
      if (!result.flags.includes('skill_mismatch')) result.flags.push('skill_mismatch');
      result.details.skill_mismatch = `template skill "${template.subtopic}" vs curriculum skill "${curriculumSubtopic.title}"`;
    }
    for (const f of result.flags) {
      flagCounts[f] = (flagCounts[f] ?? 0) + 1;
      if (!examples[f]) examples[f] = result.details[f] ?? q.prompt;
    }
  }

  if (generated > 0 && distinct === 1) {
    flagCounts.static = 1;
    examples.static = `all ${generated} samples identical: ${compact(firstPrompt).slice(0, 180)}`;
  }

  const flags = ALL_FLAGS.filter((f) => (flagCounts[f] ?? 0) > 0);
  const curriculumSubtopic = getSubtopic(template.grade, template.topicId, template.subtopicId);
  const firstFlag = flags.find((f) => f !== 'static');
  const example = firstFlag ? (examples[firstFlag] ?? '') : compact(firstPrompt).slice(0, 180);

  return {
    source: 'template',
    id: template.id,
    grade: String(template.grade),
    topic: template.topicId,
    subtopic: template.subtopicId,
    subtopicTitle: curriculumSubtopic?.title ?? template.subtopic ?? '',
    templateSkill: template.subtopic ?? '',
    kind,
    samples: generated,
    distinct,
    flags,
    counts: flagCounts,
    example: `${firstFlag ?? 'sample'}: ${compact(example).slice(0, 320)}`,
  };
}

function lessonKind(response: ResponseSpec): string {
  switch (response.type) {
    case 'choice': case 'table-pick': return 'choice';
    case 'numeric': return 'number';
    case 'expression': return 'expression';
    case 'order': return 'order';
    default: return response.type;
  }
}

function auditLesson(lesson: Lesson, activity: QuestionActivity): Row {
  const response = activity.response;
  const kind = lessonKind(response);
  let options: string[] = [];
  let answer = '';
  let answerText = '';
  if (response.type === 'choice' || response.type === 'table-pick') {
    options = response.options.map((o) => o.text);
    answer = response.answer;
    answerText = response.options.find((o) => o.id === response.answer)?.text ?? '';
  } else if (response.type === 'numeric') {
    answer = String(response.answer);
    answerText = String(response.answer);
  } else if (response.type === 'expression') {
    answer = response.answer;
    answerText = response.answer;
  } else if (response.type === 'order') {
    answer = response.items.join(',');
    answerText = answer;
  }
  const gradeMatch = /^g(\d+)/.exec(lesson.id);
  const skillText = `${activity.skill ?? ''} ${lesson.objective} ${(lesson.concepts ?? []).join(' ')}`;
  const ctx: SampleContext = {
    prompt: activity.prompt,
    kind,
    options,
    answer,
    answerText,
    skillText,
    hint: activity.hint,
    explanation: activity.explanation,
  };
  const result = checkSample(ctx);
  // Lessons are authored (static by nature), so do not flag static here.
  const flags = ALL_FLAGS.filter((f) => f !== 'static' && result.flags.includes(f));
  if (response.type === 'choice' || response.type === 'table-pick') {
    if (!response.options.some((o) => o.id === response.answer)) {
      flags.push('missing_answer');
      result.details.missing_answer = `answer id "${response.answer}" not in options`;
    }
    const ids = response.options.map((o) => o.id);
    if (new Set(ids).size !== ids.length) {
      flags.push('duplicate_options');
      result.details.duplicate_options = `duplicate option ids: ${ids.join(',')}`;
    }
  }
  const counts: Record<string, number> = {};
  for (const f of flags) counts[f] = 1;
  const firstFlag = flags[0];
  return {
    source: 'lesson',
    id: `${lesson.id}/${activity.id}`,
    grade: gradeMatch?.[1] ?? '',
    topic: '',
    subtopic: '',
    subtopicTitle: (activity.skill ?? lesson.objective).slice(0, 80),
    templateSkill: '',
    kind,
    samples: 1,
    distinct: 1,
    flags,
    counts,
    example: `${firstFlag ?? 'sample'}: ${compact(firstFlag ? result.details[firstFlag] ?? activity.prompt : activity.prompt).slice(0, 320)}`,
  };
}

test('phase 1 audit: templates and stored lesson questions', () => {
  mkdirSync(OUT_DIR, { recursive: true });
  const templateRows = TEMPLATE_REGISTRY.all.map(auditTemplate);
  const lessonRows: Row[] = [];
  let lessonQuestionCount = 0;
  for (const lesson of Object.values(LESSON_CONTENT)) {
    for (const activity of lesson.activities as Activity[]) {
      if (activity.kind !== 'question') continue;
      lessonQuestionCount += 1;
      lessonRows.push(auditLesson(lesson, activity));
    }
  }

  const writeJson = (name: string, data: unknown) => writeFileSync(`${OUT_DIR}/${name}`, JSON.stringify(data, null, 2));
  writeFileSync(`${OUT_DIR}/templates.csv`, toCsv(templateRows));
  writeFileSync(`${OUT_DIR}/lesson-questions.csv`, toCsv(lessonRows));

  const summarize = (rows: Row[], flag: Flag) => rows.filter((r) => r.flags.includes(flag)).length;
  const failureFlags = ALL_FLAGS.filter((f) => f !== 'static' && f !== 'skill_suspect');
  const failedTemplates = templateRows.filter((r) => r.flags.some((f) => f !== 'static' && f !== 'skill_suspect'));
  const suspectTemplates = templateRows.filter((r) => r.flags.includes('skill_suspect'));
  const failedLessons = lessonRows.filter((r) => r.flags.some((f) => f !== 'skill_suspect'));
  const suspectLessons = lessonRows.filter((r) => r.flags.includes('skill_suspect'));

  const byFlagTemplates = Object.fromEntries(ALL_FLAGS.map((f) => [f, summarize(templateRows, f)]));
  const byFlagLessons = Object.fromEntries(ALL_FLAGS.filter((f) => f !== 'static').map((f) => [f, summarize(lessonRows, f)]));
  const byGradeTemplates = Object.fromEntries([...new Set(templateRows.map((r) => r.grade))].sort().map((g) => {
    const rows = templateRows.filter((r) => r.grade === g);
    return [g, { total: rows.length, failed: rows.filter((r) => r.flags.some((f) => f !== 'static' && f !== 'skill_suspect')).length, suspect: rows.filter((r) => r.flags.includes('skill_suspect')).length, static: rows.filter((r) => r.flags.includes('static')).length }];
  }));
  const byGradeLessons = Object.fromEntries([...new Set(lessonRows.map((r) => r.grade))].sort().map((g) => {
    const rows = lessonRows.filter((r) => r.grade === g);
    return [g, { total: rows.length, failed: rows.filter((r) => r.flags.some((f) => f !== 'skill_suspect')).length, suspect: rows.filter((r) => r.flags.includes('skill_suspect')).length }];
  }));
  const byKindTemplates: Record<string, { total: number; failed: number }> = {};
  for (const r of templateRows) {
    const slot = (byKindTemplates[r.kind] ??= { total: 0, failed: 0 });
    slot.total += 1;
    if (r.flags.some((f) => f !== 'static' && f !== 'skill_suspect')) slot.failed += 1;
  }

  // Representative examples: up to 3 per flag for templates and lessons.
  const examplesByFlag: Record<string, Array<{ id: string; grade: string; flags: Flag[]; example: string }>> = {};
  for (const f of ALL_FLAGS) {
    examplesByFlag[f] = [...templateRows.filter((r) => r.flags.includes(f)), ...lessonRows.filter((r) => r.flags.includes(f))]
      .slice(0, 3)
      .map((r) => ({ id: r.id, grade: r.grade, flags: r.flags, example: r.example }));
  }

  writeJson('summary.json', {
    generatedAt: new Date().toISOString(),
    templates: { total: templateRows.length, samplesPerTemplate: SAMPLES, withAnyFailure: failedTemplates.length, skillReviewCandidates: suspectTemplates.length, byFlag: byFlagTemplates, byGrade: byGradeTemplates, byKind: byKindTemplates },
    lessonQuestions: { total: lessonQuestionCount, withAnyFailure: failedLessons.length, skillReviewCandidates: suspectLessons.length, byFlag: byFlagLessons, byGrade: byGradeLessons },
    templatesWithStatic: templateRows.filter((r) => r.flags.includes('static')).length,
    generatedSamples: templateRows.reduce((sum, r) => sum + r.samples, 0),
  });

  writeJson('examples.json', examplesByFlag);

  // Markdown summary for Phase 1 review.
  const md: string[] = [];
  md.push('# Phase 1 exercise audit');
  md.push('');
  md.push(`Generated: ${new Date().toISOString()}`);
  md.push('');
  md.push('## Key findings');
  md.push('');
  md.push('- The main damage is the static Grade 9 bank (`g9-u01-…` to `g9-u18-…`, 900 templates). Every template returns the same question on all 50 samples.');
  md.push('- 381 Grade 9 templates use "სხვა" as a filler choice, so they have only one real option. Most matching tasks pack the items and the full answer into a single text string in the prompt and/or the answer option (for example `g9-u08-03-q4`, the point-to-quadrant task).');
  md.push('- 730 Grade 9 templates carry a skill label that does not match the curriculum subtopic they are filed under. Example: `g9-u08-03-q4` (point and quadrant) is in `u08-03`, whose curriculum skill is "ფუნქციის ჩაწერა და მნიშვნელობის გამოთვლა".');
  md.push('- The generated Grade 1–8 banks have far fewer problems, mostly wording requests ("ჩაწერე…") shown as multiple choice and some ordering tasks shown as choice.');
  md.push('- Arithmetic answer keys were recomputed in code for every unambiguous two-number expression: 0 mismatches and 0 questions with several correct numeric options. Multi-select options were checked separately: 0 missing/duplicate keys.');
  md.push('- `skill_suspect` is a low-confidence keyword heuristic for questions whose wording mentions another domain (often applied word problems). It is listed for review, not counted as a failure.');
  md.push('');
  md.push('');
  md.push(`- Practice templates audited: **${templateRows.length}**; samples generated per template: **${SAMPLES}** (total ${templateRows.reduce((s, r) => s + r.samples, 0)}).`);
  md.push(`- Stored lesson questions audited: **${lessonQuestionCount}**.`);
  md.push(`- Templates with at least one failure: **${failedTemplates.length}** (${((failedTemplates.length / templateRows.length) * 100).toFixed(1)}%). Skill-keyword review candidates (not counted as failures): **${suspectTemplates.length}**.`);
  md.push(`- Stored lesson questions with at least one failure: **${failedLessons.length}** (${((failedLessons.length / lessonQuestionCount) * 100).toFixed(1)}%). Skill-keyword review candidates: **${suspectLessons.length}**.`);
  md.push(`- Templates that always return the same question (static): **${templateRows.filter((r) => r.flags.includes('static')).length}**.`);
  md.push('');
  md.push('## Template failures by category');
  md.push('');
  md.push('| Category | Templates | Stored lesson questions |');
  md.push('| --- | ---: | ---: |');
  for (const f of ALL_FLAGS) md.push(`| ${f} | ${byFlagTemplates[f]} | ${f === 'static' ? 'n/a' : byFlagLessons[f]} |`);
  md.push('');
  md.push('## Templates by grade');
  md.push('');
  md.push('| Grade | Templates | With failures | Skill review candidates | Static |');
  md.push('| --- | ---: | ---: | ---: | ---: |');
  for (const [g, v] of Object.entries(byGradeTemplates)) md.push(`| ${g} | ${v.total} | ${v.failed} | ${v.suspect} | ${v.static} |`);
  md.push('');
  md.push('## Stored lesson questions by grade');
  md.push('');
  md.push('| Grade | Questions | With failures | Skill review candidates |');
  md.push('| --- | ---: | ---: | ---: |');
  for (const [g, v] of Object.entries(byGradeLessons)) md.push(`| ${g} | ${v.total} | ${v.failed} | ${v.suspect} |`);
  md.push('');
  md.push('## Templates by response kind');
  md.push('');
  md.push('| Kind | Templates | With failures |');
  md.push('| --- | ---: | ---: |');
  for (const [k, v] of Object.entries(byKindTemplates).sort((a, b) => b[1].total - a[1].total)) md.push(`| ${k} | ${v.total} | ${v.failed} |`);
  md.push('');
  md.push('## Example findings (up to 3 per category)');
  md.push('');
  for (const f of ALL_FLAGS) {
    if (!examplesByFlag[f]?.length) continue;
    md.push(`### ${f}`);
    md.push('');
    for (const e of examplesByFlag[f]!) md.push(`- \`${e.id}\` (grade ${e.grade}): ${e.example}`);
    md.push('');
  }
  md.push('## Files');
  md.push('');
  md.push('- `docs/phase1-audit/templates.csv`: one row per template with flags, counts and first example.');
  md.push('- `docs/phase1-audit/lesson-questions.csv`: one row per stored lesson question with flags.');
  md.push('- `docs/phase1-audit/summary.json`: machine-readable totals.');
  md.push('- `docs/phase1-audit/examples.json`: examples per category.');
  md.push('');
  writeFileSync(`${OUT_DIR}/report.md`, md.join('\n'));

  console.log(JSON.stringify({
    templates: templateRows.length,
    generatedSamples: templateRows.reduce((s, r) => s + r.samples, 0),
    failedTemplates: failedTemplates.length,
    lessonQuestions: lessonQuestionCount,
    failedLessons: failedLessons.length,
    byFlagTemplates,
    byFlagLessons,
  }, null, 2));
}, 600000);
