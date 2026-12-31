import { describe, expect, it } from 'vitest';
import { G9_STRUCTURED_TEMPLATES } from '../src/practice/templates/g9-structured';
import { generateFromTemplate } from '../src/practice/templates/generate';
import { validateGeneratedQuestion, validateStructuredQuestion } from '../src/practice/structured/validate';
import type { StructuredQuestion } from '../src/practice/structured/types';
import { normalizeCodeAnswer, matchingKeysEqual } from '../src/practice/structured/answer';
import { getSubtopic } from '../src/practice/curriculum';

describe('Phase 2 structured question model', () => {
  it('validates a complete single-choice question with mistake-tagged wrong choices', () => {
    const question: StructuredQuestion = {
      id: 'demo-1',
      type: 'single-choice',
      grade: 9,
      topicId: 'g9-real-numbers-and-number-systems',
      subtopicId: 'u01-01',
      skill: getSubtopic(9, 'g9-real-numbers-and-number-systems', 'u01-01')!.title,
      prompt: 'რომელი რიცხვია ირაციონალური?',
      choices: [
        { id: 'a', text: '√2' },
        { id: 'b', text: '1/2', mistake: 'wrong-category' },
        { id: 'c', text: '0.25', mistake: 'wrong-category' },
        { id: 'd', text: '-3', mistake: 'wrong-category' },
      ],
      correctAnswer: '√2',
      hint: 'ირაციონალური რიცხვი ათწილადად უსასრულოდ არ მეორდება.',
      explanation: '√2 ვერ ჩაიწერება ორი მთელი რიცხვის ფარდობით, ამიტომ ირაციონალურია.',
    };
    expect(validateStructuredQuestion(question).valid).toBe(true);
  });

  it('rejects filler choices, missing mistake tags, and prompt/answer mismatches', () => {
    const bad: StructuredQuestion = {
      id: 'demo-2',
      type: 'single-choice',
      grade: 9,
      topicId: 'g9-real-numbers-and-number-systems',
      subtopicId: 'u01-01',
      skill: 'wrong skill title',
      prompt: 'ჩაწერე პასუხი. მოცემული: 1. 2; 2. 3',
      choices: [
        { id: 'a', text: 'x+4' },
        { id: 'b', text: 'x+3' },
        { id: 'c', text: 'სხვა' },
      ],
      correctAnswer: 'x+4',
      hint: '',
      explanation: 'x+4',
    };
    const codes = validateStructuredQuestion(bad).errors.map((error) => error.code);
    expect(codes).toContain('other_filler');
    expect(codes).toContain('single_choice_key');
    expect(codes).toContain('skill_mismatch');
    expect(codes).toContain('missing_hint');
    expect(codes).toContain('answer_as_explanation');
    expect(codes).toContain('crammed_prompt');
  });

  it('accepts code questions and checks normalised SQL/Python answers', () => {
    const reasoning: StructuredQuestion = {
      id: 'demo-code',
      type: 'code',
      grade: 9,
      topicId: 'g9-functions-and-coordinate-geometry',
      subtopicId: 'u08-01',
      skill: getSubtopic(9, 'g9-functions-and-coordinate-geometry', 'u08-01')!.title,
      prompt: 'დაწერე SQL მოთხოვნა, რომელიც აირჩევს ყველა მოსწავლეს.',
      correctAnswer: 'SELECT * FROM students;',
      hint: 'გამოიყენე SELECT.',
      explanation: 'SELECT * FROM students; აბრუნებს ცხრილის ყველა სტრიქონს.',
      code: {
        language: 'sql',
        solution: 'SELECT * FROM students;',
        tests: [{ input: 'students', expected: 'all rows' }],
      },
    };
    expect(validateStructuredQuestion(reasoning).valid).toBe(true);
    expect(normalizeCodeAnswer('select * from students', 'sql')).toBe(normalizeCodeAnswer('SELECT * FROM students;', 'sql'));
    expect(normalizeCodeAnswer('print(1)', 'python')).toBe(normalizeCodeAnswer('  print(1) ', 'python'));
    expect(matchingKeysEqual('0:1|1:0', '1:0|0:1')).toBe(true);
    expect(matchingKeysEqual('0:0|1:1', '0:1|1:0')).toBe(false);
  });

  it('converts the Grade 9 bank and hides only templates that fail validation', () => {
    const reasons: Record<string, number> = {};
    let valid = 0;
    let matching = 0;
    let choices = 0;
    let entry = 0;
    let filler = 0;
    for (const template of G9_STRUCTURED_TEMPLATES) {
      const generated = generateFromTemplate(template, { seed: 1, optionCount: 4 });
      const result = validateGeneratedQuestion(generated, template);
      if (generated.options.includes('სხვა')) filler += 1;
      if (result.valid) {
        valid += 1;
        if (generated.answerMode === 'matching') matching += 1;
        else if (generated.answerMode === 'choice') choices += 1;
        else entry += 1;
      } else {
        for (const error of result.errors) reasons[error.code] = (reasons[error.code] ?? 0) + 1;
      }
    }
    console.log('G9 converted stats', { total: G9_STRUCTURED_TEMPLATES.length, valid, matching, choices, entry, filler, reasons });
    expect(G9_STRUCTURED_TEMPLATES.length).toBe(900);
    expect(filler).toBe(0);
    expect(valid).toBeGreaterThan(800);
    expect(matching).toBeGreaterThan(100);
  });

  it('generates a matching question with items, choices and a valid key', () => {
    const template = G9_STRUCTURED_TEMPLATES.find((item) => item.questionType === 4 && item.matchItems && item.matchChoices);
    expect(template).toBeTruthy();
    const generated = generateFromTemplate(template!, { seed: 7, optionCount: 4 });
    expect(generated.answerMode).toBe('matching');
    expect(generated.matchItems!.length).toBeGreaterThanOrEqual(2);
    expect(generated.matchChoices!.length).toBeGreaterThanOrEqual(2);
    expect(validateGeneratedQuestion(generated, template).valid).toBe(true);
  });
});
