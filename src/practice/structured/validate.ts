import { getSubtopic } from '../curriculum';
import type { Question } from '../types';
import type { QuestionTemplate } from '../templates/types';
import type { MistakeTag, StructuredQuestion, ValidationIssue, ValidationResult } from './types';
import { MISTAKE_TAGS } from './types';

const OTHER_RE = /^(სხვა|სხვა პასუხი|სხვა ვარიანტი|სხვა\.?|other)$/i;
const MATCH_RE = /შეუსაბამე|დააკავშირე|შეუთავსე/;
const ORDER_RE = /დაალაგე|დაალაგეთ|^დალაგე|ზრდადობით დაალაგე|კლებადობით დაალაგე/;
const MULTI_RE = /მონიშნე ყველა(?!ზ)|აირჩიე ყველა(?!ზ)|ყველა სწორი|ყველა, რომელი/;
const TYPE_IN_RE = /ჩაწერე|შეიყვანე|დაწერე პასუხი/;
const DRAW_RE = /დახატე|მონიშნე წერტილი|მონიშნე უჯრა/;
const CHOOSE_RE = /აირჩიე|შეუსაბამე|დაალაგე/;
const GENERIC_ANSWER = /^(კი|არა|დიახ|ჭეშმარიტია|მცდარია|სწორია|არასწორია|შესაძლებელია|შეუძლებელია|ჰყოფნის|არ ჰყოფნის|ნაკლებია|მეტია|კენტი|ლუწი|შედგენილი|მარტივი|დახურული|ღია)$/;

export function looksCrammed(prompt: string): boolean {
  if (/ვარიანტები\s*[:：]/i.test(prompt)) return true;
  if (/მოცემული(ა)?\s*[:：].*\b1[.)].*\b2[.)]/s.test(prompt)) return true;
  if (/\bA[.)]\s*.*\bB[.)]\s*.*\bC[.)]/s.test(prompt)) return true;
  if (/\b1[.)]\s+.*\b2[.)]\s+.*\b3[.)]/s.test(prompt)) return true;
  if (prompt.length > 220 && (prompt.match(/;/g) ?? []).length >= 3) return true;
  return false;
}

export function looksWrongType(prompt: string, kind: string): boolean {
  if (kind === 'choice' || kind === 'single-choice') {
    const asksChoice = /რომელია|რომელი ვარიანტი|აირჩიე/.test(prompt);
    if (MATCH_RE.test(prompt) && !asksChoice) return true;
    if (ORDER_RE.test(prompt) && !asksChoice) return true;
    if (MULTI_RE.test(prompt) && !asksChoice) return true;
    if (TYPE_IN_RE.test(prompt) && !/აირჩიე/.test(prompt)) return true;
    if (DRAW_RE.test(prompt)) return true;
  }
  if (kind === 'multi' || kind === 'multi-select') {
    if (MATCH_RE.test(prompt) || ORDER_RE.test(prompt)) return true;
  }
  if (['number', 'expression', 'symbolic', 'polynomial', 'factored', 'inequality', 'ratio', 'scientific'].includes(kind)) {
    if (CHOOSE_RE.test(prompt) || MULTI_RE.test(prompt) || DRAW_RE.test(prompt)) return true;
  }
  if ((kind === 'order' || kind === 'ordering') && (MATCH_RE.test(prompt) || MULTI_RE.test(prompt))) return true;
  // Interactive (tap-on-diagram / graph / builder) questions often say „mark all“
  // or „match“ and are still valid interactive tasks.
  return false;
}

function numberValue(text: string): number | null {
  const cleaned = text.trim().replace(/−/g, '-').replace(',', '.').replace(/\s/g, '');
  if (/^[+-]?\d+(\.\d+)?$/.test(cleaned)) return Number(cleaned);
  return null;
}

/** Evaluates an unambiguous `a op b` expression from the prompt, excluding rounding/powers/remainders. */
export function arithmeticFromPrompt(prompt: string): { result: number; expr: string } | null {
  if (/დაამრგვალე|შეაფასე|მიახლოებით|დაახლოებით|დაახლოებითი|ნაშთი|ბოლოვდება|ციფრ|წევრ|აბსოლუტურ|მოდულ|a[ₙn]\b|a[ₙn]\s*=|წევრ|წევრის|\||[⁰¹²³⁴⁵⁶⁷⁸⁹^]/.test(prompt)) return null;
  const text = prompt.replace(/−/g, '-').replace(/\s+/g, ' ');
  const re = /(-?\d+(?:[.,]\d+)?)\s*([+\-*×/÷])\s*(-?\d+(?:[.,]\d+)?)/;
  const m = re.exec(text);
  if (!m) return null;
  if (m[2] === '-' && !/\s-\s/.test(m[0])) return null;
  if ((m[2] === '/' || m[2] === '*') && !/\S\s[/*]\s\S/.test(m[0])) return null;
  const numbers = text.match(/-?\d+(?:[.,]\d+)?/g) ?? [];
  if (numbers.length !== 2) return null;
  const ops = (text.match(/[+×÷]|\s-\s|\*|\//g) ?? []).length;
  if (ops !== 1) return null;
  const a = Number(m[1]!.replace(',', '.'));
  const b = Number(m[3]!.replace(',', '.'));
  let result: number;
  if (m[2] === '+') result = a + b;
  else if (m[2] === '-') result = a - b;
  else if (m[2] === '*' || m[2] === '×') result = a * b;
  else {
    if (b === 0) return null;
    result = a / b;
  }
  if (!Number.isFinite(result)) return null;
  return { result, expr: m[0] };
}

function addError(errors: ValidationIssue[], code: string, message: string): void {
  errors.push({ code, message });
}

/** Default hint used when a legacy template does not declare one. */
export function defaultHint(kind: string, skill: string): string {
  if (kind === 'matching') return 'დაადგინე ყველაზე ადვილი წყვილი და დანარჩენი ეტაპობრივად შეავსე.';
  if (kind === 'ordering') return 'ჯერ იპოვე უმცირესი ან უდიდესი ელემენტი და შემდეგ განაგრძე.';
  if (kind === 'number' || kind === 'expression') return 'გააკეთე გამოთვლა ეტაპობრივად და შეამოწმე პასუხი.';
  return `გაიხსენე თემა: ${skill || 'წესი'} და გამორიცხე აშკარად არასწორი ვარიანტები.`;
}

interface CommonInput {
  prompt: string;
  kind: string;
  options: string[];
  answer: string;
  answerText?: string;
  explanation?: string;
  hint?: string;
  skill?: string;
  templateSkill?: string;
  grade?: number;
  topicId?: string;
  subtopicId?: string;
  orderItems?: string[];
  matchItems?: string[];
  matchChoices?: string[];
  interaction?: unknown;
  code?: { language?: string; solution?: string; tests?: unknown[] };
}

function validateCommon(input: CommonInput): ValidationIssue[] {
  const errors: ValidationIssue[] = [];
  const { prompt, kind, options, answer, answerText = answer, explanation = '', hint = '' } = input;
  const logicalOptions = options.filter((option) => !OTHER_RE.test(option.trim()));

  if (!prompt.trim()) addError(errors, 'empty_prompt', 'Prompt is empty.');
  if (/\{\w+\}/.test(prompt)) addError(errors, 'unresolved_placeholder', `Prompt still contains a placeholder: ${prompt.slice(0, 80)}`);
  if (!hint.trim()) addError(errors, 'missing_hint', 'Hint is missing.');
  if (!explanation.trim()) addError(errors, 'missing_explanation', 'Explanation is missing.');
  if (explanation.trim() && answerText.trim() && explanation.trim() === answerText.trim()) {
    addError(errors, 'answer_as_explanation', 'Explanation only repeats the answer; it does not explain why.');
  }
  if (looksCrammed(prompt)) addError(errors, 'crammed_prompt', 'Items or options are packed into the prompt text.');

  if (options.some((option) => OTHER_RE.test(option.trim()))) {
    addError(errors, 'other_filler', '"სხვა" is used as a filler choice.');
  }

  const isChoice = kind === 'choice' || kind === 'single-choice';
  const isMulti = kind === 'multi' || kind === 'multi-select';
  if (isChoice || isMulti) {
    if (new Set(options).size !== options.length) addError(errors, 'duplicate_options', 'Options contain duplicates.');
    if (isChoice && logicalOptions.length <= 1) addError(errors, 'only_one_real_choice', 'The question has only one real choice.');
    if (isMulti) {
      const parts = answerText.split(',').map((part) => part.trim()).filter(Boolean);
      if (parts.length === 0 || parts.length >= options.length) addError(errors, 'invalid_multi_set', 'Multi-select must have at least one correct and one wrong option.');
      if (parts.some((part) => !options.includes(part))) addError(errors, 'missing_answer', 'A correct option is missing from the choices.');
    } else if (!options.includes(answerText)) {
      addError(errors, 'missing_answer', 'The correct answer is not among the options.');
    }
    const binary = options.length === 2;
    const answerHasDigit = /\d/.test(answerText);
    const generic = GENERIC_ANSWER.test(answerText.trim());
    const arithmetic = arithmeticFromPrompt(prompt);
    if (isChoice && !binary && !answerHasDigit && !arithmetic && !generic && answerText.length >= 2 && !prompt.includes('?') && !/რომელ|რომელი|ყველაზე|რა დღეს|შეადარე|აირჩიე/.test(prompt)) {
      const escaped = answerText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(^|[\\s.,;:!?()«»"'])${escaped}($|[\\s.,;:!?()«»"'])`).test(prompt)) {
        addError(errors, 'answer_in_prompt', 'The answer text is written inside the prompt.');
      }
    }
    const arith = arithmetic;
    if (arith && isChoice) {
      const matching = options.filter((option) => {
        const value = numberValue(option);
        return value !== null && Math.abs(value - arith.result) < 1e-9;
      });
      if (matching.length > 1) addError(errors, 'multiple_correct', `Several options equal the correct numeric value (${arith.expr} = ${arith.result}).`);
    }
    if (arith && isChoice) {
      const key = numberValue(answerText);
      if (key !== null && Math.abs(key - arith.result) > 1e-9 && !/შეფას|დამრგვალ|მიახლ/.test(prompt)) {
        addError(errors, 'answer_key_mismatch', `Arithmetic key mismatch: ${arith.expr} = ${arith.result}, key is ${answerText}.`);
      }
    }
  }

  if (kind === 'matching') {
    const items = input.matchItems ?? [];
    const choices = input.matchChoices ?? [];
    if (items.length < 2 || choices.length < 2) addError(errors, 'matching_too_small', 'Matching needs at least two items and two choices.');
    if (new Set(items).size !== items.length) addError(errors, 'matching_duplicate_items', 'Matching items repeat.');
    if (new Set(choices).size !== choices.length) addError(errors, 'matching_duplicate_choices', 'Matching choices repeat.');
    const pairs = answer.split('|').filter(Boolean).map((pair) => pair.split(':').map(Number));
    if (pairs.length !== items.length || pairs.some(([item, choice]) => !Number.isInteger(item) || !Number.isInteger(choice) || item! < 0 || item! >= items.length || choice! < 0 || choice! >= choices.length)) {
      addError(errors, 'matching_bad_key', 'Matching answer map does not cover every item with a valid choice.');
    }
  }

  if (kind === 'order' || kind === 'ordering') {
    const items = input.orderItems ?? [];
    if (items.length < 2) addError(errors, 'ordering_too_small', 'Ordering needs at least two items.');
    const indices = answer.split(',').map((part) => Number(part.trim()));
    if (indices.length !== items.length || new Set(indices).size !== items.length || indices.some((index) => !Number.isInteger(index) || index < 1 || index > items.length)) {
      addError(errors, 'ordering_bad_key', 'Ordering answer is not a permutation of the items.');
    }
  }

  if ((kind === 'number' || kind === 'expression' || kind === 'symbolic') && !answer.trim()) {
    addError(errors, 'empty_answer', 'Answer is empty.');
  }
  if (kind === 'number' && numberValue(answerText) === null && !answer.trim()) {
    addError(errors, 'bad_numeric_answer', 'Numeric answer is not a number.');
  }

  if (kind === 'code') {
    if (!input.code?.language || !['python', 'sql'].includes(input.code.language)) addError(errors, 'code_language', 'Code question needs language python or sql.');
    if (!input.code?.solution?.trim()) addError(errors, 'code_solution', 'Code question needs a solution.');
    if (!Array.isArray(input.code?.tests) || input.code.tests.length < 1) addError(errors, 'code_tests', 'Code question needs at least one test.');
  }

  if (input.templateSkill && input.grade && input.topicId && input.subtopicId) {
    const curriculum = getSubtopic(input.grade as never, input.topicId, input.subtopicId);
    const placeholderLabel = /^U\d+\.\d+$/.test(input.templateSkill);
    if (curriculum && !placeholderLabel && input.templateSkill !== curriculum.title) {
      addError(errors, 'skill_mismatch', `Template skill "${input.templateSkill}" does not match curriculum skill "${curriculum.title}".`);
    }
  }

  if (looksWrongType(prompt, kind)) addError(errors, 'wrong_type', `The wording asks for another answer type than ${kind}.`);
  return errors;
}

/** Validate a generated practice question before a student sees it. */
export function validateGeneratedQuestion(question: Question, template?: Pick<QuestionTemplate, 'subtopic' | 'structuredType'>): ValidationResult {
  const kind = question.answerMode ?? 'choice';
  const errors = validateCommon({
    prompt: question.prompt,
    kind,
    options: question.options ?? [],
    answer: String(question.answer),
    answerText: kind === 'choice' || kind === 'multi' ? String(question.answer) : String(question.answerDisplay ?? question.answer),
    explanation: question.explanation,
    hint: question.hint,
    templateSkill: template?.subtopic,
    grade: question.grade,
    topicId: question.topicId,
    subtopicId: question.subtopicId,
    orderItems: question.orderItems,
    matchItems: question.matchItems,
    matchChoices: question.matchChoices,
    interaction: question.interaction,
    code: question.codeLanguage || question.answerMode === 'code' ? { language: question.codeLanguage, solution: question.codeSolution ?? String(question.answer), tests: question.codeTests } : undefined,
  });
  if ((kind === 'choice') && question.mistakeTags) {
    for (const tag of Object.values(question.mistakeTags)) {
      if (!MISTAKE_TAGS.includes(tag as MistakeTag)) errors.push({ code: 'bad_mistake_tag', message: `Unknown mistake tag "${tag}".` });
    }
  }
  return { valid: errors.length === 0, errors, warnings: [] };
}

/** Validate a canonical structured question (new question model). */
export function validateStructuredQuestion(question: StructuredQuestion): ValidationResult {
  const errors: ValidationIssue[] = [];
  const type = question.type;
  if (!question.id.trim()) errors.push({ code: 'empty_id', message: 'Question id is empty.' });
  if (!question.grade || question.grade < 1 || question.grade > 9) errors.push({ code: 'bad_grade', message: 'Grade must be 1 to 9.' });
  if (!question.topicId || !question.subtopicId) errors.push({ code: 'missing_skill_ref', message: 'Topic and subtopic are required.' });
  if (!question.skill.trim()) errors.push({ code: 'missing_skill', message: 'Skill title is required.' });
  if (question.grade && question.topicId && question.subtopicId) {
    const curriculum = getSubtopic(question.grade, question.topicId, question.subtopicId);
    if (!curriculum) errors.push({ code: 'unknown_skill', message: 'Skill does not exist in the curriculum.' });
    else if (curriculum.title !== question.skill) errors.push({ code: 'skill_mismatch', message: `Skill "${question.skill}" does not match curriculum "${curriculum.title}".` });
  }

  let options: string[] = [];
  let answer = '';
  let answerText = '';
  let kind: string = type;
  if (type === 'single-choice') {
    const choices = question.choices ?? [];
    options = choices.map((c) => c.text);
    const correct = choices.filter((c) => !c.mistake);
    if (correct.length !== 1) errors.push({ code: 'single_choice_key', message: 'Single choice must have exactly one correct choice (no mistake tag).' });
    answerText = correct[0]?.text ?? '';
    answer = answerText;
    const wrong = choices.filter((c) => !correct.includes(c));
    if (wrong.some((c) => c.mistake && !MISTAKE_TAGS.includes(c.mistake))) errors.push({ code: 'bad_mistake_tag', message: 'A wrong choice has an unknown mistake tag.' });
    if (wrong.some((c) => !c.mistake)) errors.push({ code: 'missing_mistake_tag', message: 'Every wrong choice needs a mistake tag.' });
  } else if (type === 'multi-select') {
    const choices = question.choices ?? [];
    options = choices.map((c) => c.text);
    const correctIds = Array.isArray(question.correctAnswer) ? question.correctAnswer : [String(question.correctAnswer)];
    const correct = choices.filter((c) => correctIds.includes(c.id) || correctIds.includes(c.text));
    answerText = correct.map((c) => c.text).join(', ');
    answer = answerText;
    if (correct.length === 0 || correct.length === choices.length) errors.push({ code: 'multi_choice_key', message: 'Multi-select needs at least one correct and one wrong choice.' });
    if (choices.some((c) => c.mistake && !MISTAKE_TAGS.includes(c.mistake))) errors.push({ code: 'bad_mistake_tag', message: 'A wrong choice has an unknown mistake tag.' });
    if (choices.some((c) => !correct.includes(c) && !c.mistake)) errors.push({ code: 'missing_mistake_tag', message: 'Every wrong choice needs a mistake tag.' });
  } else if (type === 'matching') {
    if (!question.items || !question.matchChoices) errors.push({ code: 'matching_missing', message: 'Matching needs items and matchChoices.' });
    kind = 'matching';
    answer = typeof question.correctAnswer === 'string' ? question.correctAnswer : '';
  } else if (type === 'ordering') {
    kind = 'order';
    answer = Array.isArray(question.correctAnswer) ? question.correctAnswer.map((text) => String((question.items ?? []).indexOf(text) + 1)).join(',') : '';
  } else if (type === 'number') {
    kind = 'number';
    answer = Array.isArray(question.correctAnswer) ? question.correctAnswer[0] ?? '' : String(question.correctAnswer);
    answerText = answer;
  } else if (type === 'expression') {
    kind = 'expression';
    answer = Array.isArray(question.correctAnswer) ? question.correctAnswer[0] ?? '' : String(question.correctAnswer);
    answerText = answer;
  } else if (type === 'tap-diagram') {
    kind = 'interactive';
    answer = typeof question.correctAnswer === 'string' ? question.correctAnswer : '';
    if (!question.interaction) errors.push({ code: 'missing_interaction', message: 'Tap-on-diagram question needs an interaction spec.' });
  } else if (type === 'code') {
    kind = 'code';
    answer = question.code?.solution ?? '';
    if (!question.code) errors.push({ code: 'missing_code', message: 'Code question needs code spec.' });
  } else {
    errors.push({ code: 'unknown_type', message: `Unknown question type "${type}".` });
  }

  errors.push(...validateCommon({
    prompt: question.prompt,
    kind,
    options,
    answer,
    answerText,
    explanation: question.explanation,
    hint: question.hint,
    skill: question.skill,
    orderItems: question.items,
    matchItems: question.items,
    matchChoices: question.matchChoices,
    interaction: question.interaction,
    code: question.code,
  }));
  return { valid: errors.length === 0, errors, warnings: [] };
}
