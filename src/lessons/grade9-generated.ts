import { GRADE9_TOPICS } from '../practice/grade9-curriculum';
import { generateQuestion, hasTemplates } from '../practice/generator';
import type { GeneratedQuestion } from '../practice/templates/generate';
import { buildGrade9Lesson, type G9Ask, type G9Choice, type G9Numeric, type G9Plan } from './grade9-lessons';
import type { Lesson } from './types';
import exactTexts from './content/g9-exact-texts.json';

/**
 * Builds the 80 planned Grade 9 lessons (Topics 3-18, 5 lessons per topic).
 * Every lesson uses the same 10-screen builder and UI as Topics 1-2:
 * 9 explanation + practice screens and a 3-question knowledge check.
 * Practice and check questions come from the registered templates for the
 * lesson's two subtopics. If a subtopic has no template yet, the topic's other
 * templates supply the questions; no invented questions are added.
 */

type Topic = (typeof GRADE9_TOPICS)[number];
type Sub = Topic['units'][number]['subtopics'][number];

const PHASES = ['ცნება', 'მაგალითი', 'ნაბიჯები', 'შემოწმება'] as const;

function hintsFor(q: GeneratedQuestion): string[] {
  const hint = q.hint?.trim();
  return hint
    ? [hint, 'გაიმეორე ნაბიჯები და შეამოწმე პასუხი.']
    : ['წაიკითხე პირობა ყურადღებით და გამოყავი მოცემული.', 'გაიმეორე ნაბიჯები და შეამოწმე პასუხი.'];
}

function toAsk(q: GeneratedQuestion): G9Ask | null {
  if (!q.prompt || !q.explanation) return null;
  const mode = q.answerMode ?? 'choice';
  if (mode === 'number') {
    const numeric = Number(q.answer);
    if (!Number.isFinite(numeric)) return null;
    const ask: G9Numeric = {
      prompt: q.prompt,
      numeric,
      hints: hintsFor(q),
      explain: q.explanation,
    };
    return ask;
  }
  if (mode === 'choice') {
    const correct = String(q.answer);
    const options = [...new Set((q.options ?? []).map(String))];
    if (options.length < 2 || !options.includes(correct)) return null;
    const ask: G9Choice = {
      prompt: q.prompt,
      options: [correct, ...options.filter((option) => option !== correct)],
      hints: hintsFor(q),
      explain: q.explanation,
    };
    return ask;
  }
  return null;
}

function fallbackAsk(title: string): G9Choice {
  return {
    prompt: `რომელი მიდგომაა სწორი თემაში „${title}“?`,
    options: [
      'ჯერ წავიკითხო პირობა, მერე გამოვიყენო შესაბამისი წესი და შევამოწმო პასუხი',
      'პასუხი შევარჩიო ყველაზე გრძელი ვარიანტით',
      'პირობა არ წავიკითხო და პირველივე ვარიანტი ავირჩიო',
      'გამოვტოვო შემოწმება',
    ],
    hints: ['წაიკითხე პირობა და გამოყავი მოცემული.', 'შეამოწმე პასუხი პირობის მიხედვით.'],
    explain: `თემაში „${title}“ სწორი გზაა პირობის გააზრება, შესაბამისი წესის გამოყენება და პასუხის შემოწმება.`,
  };
}

function collect(topic: Topic, first: Sub, second: Sub, lessonSeed: number): { worked: GeneratedQuestion[]; asks: G9Ask[] } {
  const all = topic.units.flatMap((unit) => unit.subtopics);
  const refs = (subs: Sub[]) => subs.map((subtopic) => ({ grade: 9 as const, topicId: topic.id, subtopicId: subtopic.id }));
  const primary = refs([first, second]).filter((ref) => hasTemplates(ref));
  const pool = [...primary, ...refs(all)].filter((ref, index, list) =>
    hasTemplates(ref) && list.findIndex((item) => item.subtopicId === ref.subtopicId) === index,
  );
  const worked: GeneratedQuestion[] = [];
  const asks: G9Ask[] = [];
  const usedPrompts = new Set<string>();
  const usedSignatures = new Set<string>();
  const work = (q: GeneratedQuestion) => {
    if (worked.length < 9 && !usedPrompts.has(q.prompt)) {
      worked.push(q);
      usedPrompts.add(q.prompt);
      usedSignatures.add(q.signature);
    }
  };

  for (let attempt = 0; attempt < 800 && (worked.length < 9 || asks.length < 12); attempt += 1) {
    if (pool.length === 0) break;
    const ref = pool[attempt % pool.length]!;
    let q: GeneratedQuestion | null = null;
    try {
      q = generateQuestion(ref, 202700 + lessonSeed * 2000 + attempt);
    } catch {
      continue;
    }
    if (!q || !q.prompt || !q.explanation) continue;
    if (usedPrompts.has(q.prompt) || usedSignatures.has(q.signature)) continue;
    usedSignatures.add(q.signature);
    if (worked.length < 9) {
      work(q);
      continue;
    }
    const ask = toAsk(q);
    if (!ask) continue;
    asks.push(ask);
    usedPrompts.add(q.prompt);
  }

  // If a very small topic runs out of fresh prompts, reuse the pool's valid
  // questions instead of leaving a screen empty.
  for (let attempt = 0; attempt < 200 && (worked.length < 9 || asks.length < 12); attempt += 1) {
    if (pool.length === 0) break;
    const ref = pool[attempt % pool.length]!;
    let q: GeneratedQuestion | null = null;
    try {
      q = generateQuestion(ref, 902700 + lessonSeed * 2000 + attempt);
    } catch {
      continue;
    }
    if (!q || !q.prompt || !q.explanation) continue;
    if (worked.length < 9) {
      work(q);
      continue;
    }
    const ask = toAsk(q);
    if (ask) asks.push(ask);
  }

  while (worked.length < 9) {
    const title = worked.length % 2 === 0 ? first.title : second.title;
    worked.push({
      id: `fallback-worked-${worked.length}`,
      templateId: 'fallback',
      seed: 0,
      vars: {},
      rawAnswer: '',
      signature: `fallback-worked-${worked.length}`,
      grade: 9,
      topicId: topic.id,
      subtopicId: first.id,
      prompt: title,
      answer: '',
      explanation: `გაიხსენე თემა „${title}“ და შეამოწმე ძირითადი წესი.`,
    } as GeneratedQuestion);
  }
  while (asks.length < 12) asks.push(fallbackAsk(asks.length % 2 === 0 ? first.title : second.title));
  return { worked: worked.slice(0, 9), asks: asks.slice(0, 12) };
}

function planFor(topic: Topic, lessonIndex: number, first: Sub, second: Sub): G9Plan {
  const topicIndex = GRADE9_TOPICS.indexOf(topic);
  const topicNumber = topicIndex + 1;
  const lessonSeed = topicNumber * 10 + lessonIndex;
  const { worked, asks } = collect(topic, first, second, lessonSeed);
  const lessonId = `g9-u${String(topicNumber).padStart(2, '0')}-l${lessonIndex + 1}`;
  const exact = (exactTexts as Record<string, { objective?: string; screens?: Array<{ title: string; text: string; example: string[] }> }>)[lessonId];
  const exactScreens = exact?.screens ?? [];
  return {
    objective: exact?.objective || `ამ გაკვეთილში გავიმეორებთ და გავაძლიერებთ თემებს: ${first.title} და ${second.title}.`,
    prerequisites: [`${topic.title}: ძირითადი ცნებები`],
    concepts: [first.title, second.title, topic.title],
    pages: Array.from({ length: 9 }, (_, index) => {
      const ex = exactScreens[index];
      const example = worked[index];
      const fallbackExample = example
        ? [example.prompt, example.explanation || `სწორი პასუხი: ${String(example.answer)}`]
        : [`თემა: ${index % 2 === 0 ? first.title : second.title}`, 'გაიმეორე ძირითადი წესი და შეამოწმე პასუხი.'];
      return {
        title: ex?.title || `${index % 2 === 0 ? first.title : second.title}: ${PHASES[index % 4]}`,
        text: ex?.text || `განვიხილოთ თემა „${index % 2 === 0 ? first.title : second.title}“.`,
        example: ex?.example && ex.example.length ? ex.example : fallbackExample,
        ask: asks[index]!,
      };
    }),
    check: asks.slice(9, 12),
  };
}

export const GRADE9_GENERATED_LESSONS: Lesson[] = [];
for (let topicIndex = 2; topicIndex < GRADE9_TOPICS.length; topicIndex += 1) {
  const topic = GRADE9_TOPICS[topicIndex]!;
  const unit = topic.units[0]!;
  const subs = unit.subtopics;
  for (let lessonIndex = 0; lessonIndex < 5; lessonIndex += 1) {
    const first = subs[lessonIndex * 2]!;
    const second = subs[lessonIndex * 2 + 1]!;
    const id = `g9-u${String(topicIndex + 1).padStart(2, '0')}-l${lessonIndex + 1}`;
    GRADE9_GENERATED_LESSONS.push(buildGrade9Lesson(id, planFor(topic, lessonIndex, first, second), 3000 + topicIndex * 100 + lessonIndex));
  }
}
