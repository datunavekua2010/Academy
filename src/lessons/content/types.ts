export type Section =
  | { kind: 'visual'; caption: string; model: 'bars' | 'numberline' | 'blocks' | 'fraction' | 'shape'; value: unknown }
  | { kind: 'worked'; steps: string[] }
  | { kind: 'quiz'; question: string; choices: string[]; answer: number }
  | { kind: 'input'; question: string; answer: string; hint?: string }
  | { kind: 'text'; body: string };

export type HomeworkItem =
  | { kind: 'quiz'; question: string; choices: string[]; answer: number }
  | { kind: 'input'; question: string; answer: string };

export type Homework = {
  title: string;
  instructions: string;
  items: HomeworkItem[];
};

export type SectionLesson = {
  id: string;
  grade: number;
  topicId: string;
  position: number;
  title: string;
  goal: string;
  sections: Section[];
  summary: string;
  homework: Homework;
};

export function defineLesson(l: SectionLesson): SectionLesson {
  return l;
}