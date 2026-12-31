import type { Lesson, QuestionActivity, ResponseSpec } from './types';
import { looksCrammed, looksWrongType } from '../practice/structured/validate';

export interface LessonValidationIssue {
  code: string;
  message: string;
}

const OTHER_RE = /^(სხვა|სხვა პასუხი|სხვა ვარიანტი|სხვა\.?|other)$/i;
const GENERIC_ANSWER = /^(კი|არა|დიახ|ჭეშმარიტია|მცდარია|სწორია|არასწორია|შესაძლებელია|შეუძლებელია|ჰყოფნის|არ ჰყოფნის|ნაკლებია|მეტია|კენტი|ლუწი|შედგენილი|მარტივი|დახურული|ღია)$/;

function kindOf(response: ResponseSpec): string {
  switch (response.type) {
    case 'choice':
    case 'table-pick':
      return 'choice';
    case 'numeric':
      return 'number';
    case 'expression':
      return 'expression';
    case 'order':
      return 'order';
    default:
      return response.type;
  }
}

/**
 * Lesson question gate: validate an authored question before a student sees it.
 * Returns an empty list when the question is valid.
 */
export function validateLessonActivity(activity: QuestionActivity, lesson?: Pick<Lesson, 'objective'>): LessonValidationIssue[] {
  const issues: LessonValidationIssue[] = [];
  const response = activity.response;
  const kind = kindOf(response);
  const prompt = activity.prompt;

  if (!prompt.trim()) issues.push({ code: 'empty_prompt', message: 'Prompt is empty.' });
  if (looksCrammed(prompt)) issues.push({ code: 'crammed_prompt', message: 'Prompt packs items or options into one string.' });
  if (looksWrongType(prompt, kind)) issues.push({ code: 'wrong_type', message: `Wording does not fit ${kind}.` });

  let options: string[] = [];
  let answerText = '';
  if (response.type === 'choice' || response.type === 'table-pick') {
    options = response.options.map((option) => option.text);
    if (options.some((option) => OTHER_RE.test(option.trim()))) issues.push({ code: 'other_filler', message: '"სხვა" is used as a filler choice.' });
    if (new Set(options).size !== options.length) issues.push({ code: 'duplicate_options', message: 'Options repeat.' });
    if (kind === 'choice' && options.length <= 1) issues.push({ code: 'only_one_real_choice', message: 'Only one real choice.' });
    if (!response.options.some((option) => option.id === response.answer)) issues.push({ code: 'missing_answer', message: 'Answer id is not among the options.' });
    answerText = response.options.find((option) => option.id === response.answer)?.text ?? '';
  } else if (response.type === 'numeric') {
    answerText = String(response.answer);
  } else if (response.type === 'expression') {
    answerText = response.answer;
  } else if (response.type === 'order') {
    answerText = response.items.join(', ');
  }

  if ((kind === 'choice' || kind === 'multi') && answerText) {
    const binaryChoice = options.length === 2;
    const answerHasDigit = /\d/.test(answerText);
    const generic = GENERIC_ANSWER.test(answerText.trim());
    const escaped = answerText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const answerInPrompt = new RegExp(`(^|[\\s.,;:!?()«»"'])${escaped}($|[\\s.,;:!?()«»"'])`).test(prompt);
    const symbolic = /[⁰¹²³⁴⁵⁶⁷⁸⁹{}]|[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(answerText);
    if (!binaryChoice && !answerHasDigit && !generic && !symbolic && answerText.length >= 2 && answerInPrompt && !prompt.includes('?') && !/რომელ|რომელი|ყველაზე|რა დღეს|შეადარე|აირჩიე/.test(prompt)) {
      issues.push({ code: 'answer_in_prompt', message: `Answer "${answerText}" appears in the prompt.` });
    }
  }

  void lesson;
  return issues;
}
