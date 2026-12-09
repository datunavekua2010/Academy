import { defineLesson } from './types';

export const grade3FractionsLesson = defineLesson({
  id: 'g3-frac-01',
  grade: 3,
  topicId: 'g3-t09',
  position: 1,
  title: 'ნახევარი და მეოთხედი',
  goal: 'მოსწავლე იცნობს მთელს, ნახევარსა და მეოთხედს და იპოვის მათ ნახაზზე.',
  sections: [
    {
      kind: 'visual',
      caption: 'ერთი მთელი ტოლ ნაწილებადაა გაყოფილი.',
      model: 'fraction',
      value: { whole: 1, parts: 4, shaded: 2 },
    },
    {
      kind: 'worked',
      steps: [
        'წარმოიდგინე ერთი პური.',
        'გაყავი ის ორ ტოლ ნაწილად — თითოეული ნახევარია.',
        'გაყავი ის ოთხ ტოლ ნაწილად — თითოეული მეოთხედია.',
      ],
    },
    {
      kind: 'worked',
      steps: [
        'თუ 2 ნაწილი 4-დან არის შეღებილი, ეს ნახევარია.',
        'თუ 1 ნაწილი 4-დან არის შეღებილი, ეს მეოთხედია.',
      ],
    },
    {
      kind: 'quiz',
      question: 'რამდენი ნაწილია მთელში ნახევარი?',
      choices: ['1', '2', '4'],
      answer: 1,
    },
    {
      kind: 'quiz',
      question: 'რამდენი ნაწილია მთელში მეოთხედი?',
      choices: ['2', '3', '4'],
      answer: 2,
    },
    {
      kind: 'input',
      question: 'დაწერე რამდენი ნაწილია მთელში მესამედი?',
      answer: '3',
      hint: 'მესამედი = 3 ტოლი ნაწილი',
    },
  ],
  summary: 'მთელი იყოფა ტოლ ნაწილებად: ნახევარი 2-ია, მეოთხედი 4-ია.',
  homework: {
    title: 'საშინაო დავალება',
    instructions: 'ამოხსენი დავალებები და შეამოწმე პასუხები.',
    items: [
      { kind: 'quiz', question: 'რამდენი ნაწილია მთელში ნახევარი?', choices: ['1', '2', '4'], answer: 1 },
      { kind: 'quiz', question: 'რამდენი ნაწილია მთელში მეოთხედი?', choices: ['2', '3', '4'], answer: 2 },
      { kind: 'quiz', question: 'რამდენი ნაწილია მთელში მესამედი?', choices: ['2', '3', '4'], answer: 2 },
      { kind: 'input', question: 'დაწერე რამდენი ნაწილია მთელში ნახევარი?', answer: '2' },
      { kind: 'input', question: 'დაწერე რამდენი ნაწილია მთელში მეოთხედი?', answer: '4' },
    ],
  },
});