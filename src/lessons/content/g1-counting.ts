import { choice, explore, lesson, numeric, objects } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';

export const g1CountingLessons = [
  { ...lesson('g1-u11-l1', 'ვითვლი საგნებს ერთხელ და ვაგრძელებ რიცხვების რიგს წინ და უკან.', [
    ...screen(1, choice('mystery', 'explore', 'შენი აზრით, რამდენი ვარსკვლავია? შეგიძლია დათვალო.', ['6', '8', '7'], 2, 'შვიდი ვარსკვლავია. თითოეულს ერთხელ შევეხოთ.', ['დათვალე ერთი საგანი მეორის შემდეგ.'], 'objectsU03', objects(7, 'star', 4))),
    ...screen(2, explore('count', 'დავითვალოთ თითოეული', 'შეეხე საგნებს სათითაოდ. დათვლილ საგანს ნომერი დაედება.', { tool: 'count-objects', glyph: 'apple', counts: [6, 9], layouts: [{ layout: 'scatter', seed: 41 }, { layout: 'rows' }] })),
    ...screen(3, explore('forward', 'წინ თვლა', 'აირჩიე შემდეგი რიცხვი.', { tool: 'count-path', direction: 'forward', start: 5, steps: 4 })),
    ...screen(4, explore('backward', 'უკან თვლა', 'აირჩიე წინა რიცხვი და დაბრუნდი ერთი ნაბიჯით.', { tool: 'count-path', direction: 'backward', start: 12, steps: 4 })),
    ...screen(5, numeric('guided-count', 'practice', 'რამდენი ბურთია?', 8, 'სულ 8 ბურთია.', ['თითოეულ ბურთს ერთხელ შეეხე.'], 'objectsU03', objects(8, 'ball', 9)),
    numeric('guided-next', 'practice', 'გააგრძელე: 6, 7, 8, □', 9, '8-ის შემდეგ 9 მოდის.', ['თვლისას ერთი ნაბიჯით წინ გადადი.'], 'forwardBackU03'),
    numeric('guided-back', 'practice', 'გააგრძელე: 14, 13, 12, □', 11, '12-ის წინ 11 დგას.', ['თვლისას ერთი ნაბიჯით უკან გადადი.'], 'forwardBackU03')),
    ...screen(6, numeric('check-count1', 'check', 'რამდენი თევზია?', 6, 'თევზი ექვსია.', [], 'objectsU03', objects(6, 'fish', 27)),
    numeric('check-count2', 'check', 'რამდენი ვაშლია?', 9, 'ვაშლი ცხრაა.', [], 'objectsU03', objects(9, 'apple', 7)),
    numeric('check-forward', 'check', 'გააგრძელე: 10, 11, 12, □', 13, '12-ის შემდეგ 13 მოდის.', [], 'forwardBackU03'),
    numeric('check-back', 'check', 'გააგრძელე: 19, 18, 17, □', 16, '17-ის წინ 16 დგას.', [], 'forwardBackU03'),
    bank('bank-gap', 'forwardBackU03', 'g1-u03-2-fill-one', 411)),
  ], 4, ['საგნების დათვლა', 'წინ და უკან თვლა']), minutes: 18, screenCount: 7 },
];
