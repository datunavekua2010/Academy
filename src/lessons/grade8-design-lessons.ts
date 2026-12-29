import type { ExplainActivity, ExplainBlock, Lesson, QuestionActivity } from './types';
import { FIRST_G8_PAGES } from './grade8-first-design';
import { GRADE8_DESIGNS } from './grade8-design-data';
import { grade8DetailedExplanation } from './grade8-detailed-explanations';
import { G8_RECAP, g8GeneratedQuestions, genericOptions } from './grade8-grade9-layout';
import type { GeneratedQuestion } from '../practice/generator';

/**
 * Grade 8 lessons in the Grade 9 layout:
 * screens 1–8 keep the eight authored teaching pages and their questions,
 * screen 9 adds a new recap explanation with a fresh practice question, and
 * screen 10 holds three check questions (the original diagnostic plus two
 * fresh questions from the Grade 8 templates). Every lesson has 10 screens.
 */

/** Place the correct option at `shift`, keep the other options in order. */
function placeAnswer(options: string[], correct: string, shift: number): { options: string[]; answer: number } {
  const rest = options.filter((o) => o !== correct);
  const ordered = [...rest];
  const at = ((shift % (rest.length + 1)) + (rest.length + 1)) % (rest.length + 1);
  ordered.splice(at, 0, correct);
  return { options: ordered, answer: at };
}

function generatedQuestion(
  q: GeneratedQuestion,
  id: string,
  stage: 'practice' | 'check',
  screen: number,
  title: string,
  shift: number,
): QuestionActivity {
  const base = {
    id,
    kind: 'question' as const,
    stage,
    screen,
    title,
    prompt: q.prompt,
    hints: stage === 'check' ? [] : ['გაიხსენე ამ გაკვეთილის წესი და ყურადღებით წაიკითხე პირობა.'],
    explanation: q.explanation,
    fallbackFeedback: 'ჯერ არ არის სწორი. წაიკითხე ახსნა და სცადე ხელახლა.',
  };
  if ((q.answerMode ?? 'choice') === 'number') {
    return {
      ...base,
      response: { type: 'numeric', answer: Number(q.answer) },
      misconceptions: [],
    };
  }
  const options = genericOptions(q) ?? [];
  const { options: ordered, answer } = placeAnswer(options, options[0]!, shift);
  return {
    ...base,
    response: {
      type: 'choice',
      options: ordered.map((text, i) => ({ id: String(i), text })),
      answer: String(answer),
    },
    misconceptions: [],
  };
}

function pageQuestion(base: Lesson, page: { hint: string; check: { prompt: string; options: string[]; answer: number; explanation: string } }, index: number): QuestionActivity {
  const { prompt, options, answer, explanation } = page.check;
  const correct = options[answer]!;
  const { options: ordered, answer: at } = placeAnswer(options, correct, index * 3 + base.id.length);
  return {
    id: `practice-${index + 1}`,
    kind: 'question',
    stage: 'practice',
    screen: index + 1,
    title: 'შეამოწმე თავი',
    prompt,
    response: {
      type: 'choice',
      options: ordered.map((text, i) => ({ id: String(i), text })),
      answer: String(at),
    },
    hints: page.hint ? [page.hint] : [],
    explanation,
    fallbackFeedback: 'ჯერ არ არის სწორი. წაიკითხე ახსნა და სცადე ხელახლა.',
    misconceptions: [],
  };
}

export function withGrade8Design(base: Lesson): Lesson {
  const other = GRADE8_DESIGNS[base.id];
  if (!other && base.id !== 'g8-u01-l1') return base;
  const pages = other?.pages ?? FIRST_G8_PAGES;
  const diagnostic = other?.diagnostic ?? {
    prompt: 'რომელი რიცხვი ვერ ჩაიწერება ორი მთელი რიცხვის წილადად?',
    options: ['0,75', '−4', '√2', '0,333…'],
    answer: 2,
    feedback: ['0,75 = 3/4, ამიტომ რაციონალურია.', '−4 = −4/1, ამიტომ რაციონალურია.', '√2 ირაციონალურია.', '0,333… = 1/3, ამიტომ რაციონალურია.'],
  };
  const recap = G8_RECAP[base.id];
  if (!recap) throw new Error(`Missing Grade 8 recap for ${base.id}`);
  const generated = g8GeneratedQuestions(base.id);
  if (generated.length < 3) throw new Error(`Missing Grade 8 generated questions for ${base.id}`);

  const activities: Array<ExplainActivity | QuestionActivity> = [];
  pages.forEach((page, index) => {
    const detail = grade8DetailedExplanation(base.id, index) ?? [];
    const example = page.example.replace(/^მაგალითი:\s*/, '');
    const blocks: ExplainBlock[] = [];
    if (index === 0) {
      blocks.push({
        type: 'demo',
        src: `/lessons/g8/${base.id}.svg`,
        alt: `${page.title} — ანიმაციური დემონსტრაცია`,
        caption: 'ანიმაციური დემონსტრაცია',
      });
    }
    blocks.push({ type: 'equation', lines: [example], caption: 'მაგალითი' });
    activities.push({
      id: `explain-${index + 1}`,
      kind: 'explain',
      stage: 'understand',
      screen: index + 1,
      title: page.title,
      prompt: [page.text, ...detail].join(' '),
      blocks,
    });
    activities.push(pageQuestion(base, { hint: page.hint, check: page.check }, index));
  });

  activities.push({
    id: 'explain-9',
    kind: 'explain',
    stage: 'understand',
    screen: 9,
    title: recap.title,
    prompt: recap.text,
    blocks: [{ type: 'equation', lines: [recap.example], caption: 'მაგალითი' }],
  });
  activities.push(generatedQuestion(generated[0]!, 'practice-9', 'practice', 9, 'შეამოწმე თავი', base.id.length + 9));

  const checkExplanation = diagnostic.feedback[diagnostic.answer] ?? '';
  activities.push({
    id: 'check-1',
    kind: 'question',
    stage: 'check',
    screen: 10,
    title: 'ცოდნის შემოწმება 1',
    prompt: diagnostic.prompt,
    response: {
      type: 'choice',
      options: diagnostic.options.map((text, i) => ({ id: String(i), text })),
      answer: String(diagnostic.answer),
    },
    hints: [],
    explanation: checkExplanation,
    fallbackFeedback: 'ჯერ არ არის სწორი. გაიხსენე გაკვეთილის წესები და სცადე ხელახლა.',
    misconceptions: [],
  });
  activities.push(generatedQuestion(generated[1]!, 'check-2', 'check', 10, 'ცოდნის შემოწმება 2', base.id.length + 11));
  activities.push(generatedQuestion(generated[2]!, 'check-3', 'check', 10, 'ცოდნის შემოწმება 3', base.id.length + 13));

  return {
    ...base,
    status: 'published',
    screenCount: 10,
    completion: { minCheckCorrect: 2 },
    activities,
    mascot: {
      complete: 'შესანიშნავია! გაკვეთილი დასრულებულია — გადადი შემდეგ გაკვეთილზე.',
      retry: 'ჯერ არ დასრულებულა. გაიმეორე მაგალითები და კიდევ სცადე შემოწმება.',
    },
  };
}
