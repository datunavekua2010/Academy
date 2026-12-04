/**
 * The fixed Grade 2 placement preview. Questions were supplied by the product
 * owner in English; the Georgian wording below is a translation, and the
 * options were reordered so no answer position dominates.
 *
 * Preview only. Account scoring must run in a trusted service; nothing here is
 * tamper-resistant and no result is hidden from a determined student.
 */
import { orderByAccuracy, scorePlacement } from './placement';

export type Section = 'numbers' | 'operations' | 'problems' | 'geometry' | 'reasoning';
export type Item = {
  id: number;
  section: Section;
  skill: string;
  prompt: string;
  options: readonly [string, string, string, string];
  answer: number;
};

export const GRADE2_ITEMS: readonly Item[] = [
  {id:1,section:'numbers',skill:'count-on',prompt:'რომელი რიცხვი მოდის 39-ის შემდეგ?',options:['49','38','30','40'],answer:3},
  {id:2,section:'numbers',skill:'place-value',prompt:'რომელ რიცხვს აქვს 5 ათეული და 8 ერთეული?',options:['85','503','58','508'],answer:2},
  {id:3,section:'numbers',skill:'ordering',prompt:'რომელი რიგია დალაგებული უმცირესიდან უდიდესამდე?',options:['24, 42, 39, 51','24, 39, 42, 51','42, 24, 39, 51','51, 42, 39, 24'],answer:1},
  {id:4,section:'numbers',skill:'skip-counting',prompt:'რომელი რიცხვი აკლია? 14, 18, 22, ___, 30',options:['26','25','28','24'],answer:0},
  {id:5,section:'numbers',skill:'rounding',prompt:'რომელი რიცხვია 50-თან ყველაზე ახლოს?',options:['38','57','63','46'],answer:3},
  {id:6,section:'operations',skill:'addition-to-20',prompt:'გამოთვალე: 7 + 6 = ?',options:['12','13','11','14'],answer:1},
  {id:7,section:'operations',skill:'two-digit-addition',prompt:'გამოთვალე: 28 + 15 = ?',options:['33','42','43','53'],answer:2},
  {id:8,section:'operations',skill:'tens-subtraction',prompt:'გამოთვალე: 54 − 20 = ?',options:['34','44','74','36'],answer:0},
  {id:9,section:'operations',skill:'missing-addend',prompt:'იპოვე გამოტოვებული რიცხვი: ___ + 17 = 40',options:['17','23','21','27'],answer:1},
  {id:10,section:'operations',skill:'inverse',prompt:'რომელი ტოლობა ამოწმებს, რომ 62 − 28 = 34 სწორია?',options:['34 − 28 = 62','62 + 34 = 28','62 − 34 = 38','34 + 28 = 62'],answer:3},
  {id:11,section:'problems',skill:'addition-context',prompt:'მაიას 16 სტიკერი აქვს. მეგობარმა კიდევ 9 აჩუქა. რამდენი სტიკერი აქვს ახლა მაიას?',options:['25','23','24','26'],answer:0},
  {id:12,section:'problems',skill:'subtraction-context',prompt:'სკოლის ღონისძიებაზე 35 ბავშვია. თუ 12 წავიდა, რამდენი დარჩა?',options:['27','33','23','47'],answer:2},
  {id:13,section:'problems',skill:'part-whole',prompt:'კალათაში 18 ვაშლი და 14 მსხალია. სულ რამდენი ხილია?',options:['30','32','22','34'],answer:1},
  {id:14,section:'problems',skill:'comparison',prompt:'გიორგის 42 ბურთულა აქვს. ნიკას 17-ით ნაკლები აქვს, ვიდრე გიორგის. რამდენი ბურთულა აქვს ნიკას?',options:['35','29','25','59'],answer:2},
  {id:15,section:'problems',skill:'multi-step',prompt:'მაღაზიაში 24 წითელი და 18 ლურჯი საჰაერო ბურთია. გაიყიდა 15 ბურთი. რამდენი დარჩა?',options:['27','17','33','57'],answer:0},
  {id:16,section:'geometry',skill:'patterns',prompt:'რომელი რიცხვი მოდის შემდეგ? 3, 6, 9, 12, ___',options:['13','14','16','15'],answer:3},
  {id:17,section:'geometry',skill:'shapes',prompt:'რომელ ფიგურას აქვს ზუსტად 3 გვერდი?',options:['მართკუთხედი','სამკუთხედი','წრე','კვადრატი'],answer:1},
  {id:18,section:'geometry',skill:'length',prompt:'ერთი ლენტი 35 სმ-ია, მეორე — 20 სმ. რამდენით გრძელია პირველი ლენტი?',options:['15 სმ','10 სმ','20 სმ','55 სმ'],answer:0},
  {id:19,section:'geometry',skill:'time',prompt:'საათი 4:00-ს აჩვენებს. რომელ დროს აჩვენებს 3 საათის შემდეგ?',options:['6:00','8:00','7:00','4:30'],answer:2},
  {id:20,section:'geometry',skill:'fractions',prompt:'ფიგურა დაყოფილია 4 ტოლ ნაწილად. ორი ნაწილი შეფერილია. ფიგურის რა ნაწილია შეფერილი?',options:['ერთი მეოთხედი','სამი მეოთხედი','მთელი','ნახევარი'],answer:3},
  {id:21,section:'reasoning',skill:'part-whole',prompt:'ორი რიცხვის ჯამი 30-ია. ერთი მათგანი 12-ია. რომელია მეორე რიცხვი?',options:['12','18','16','22'],answer:1},
  {id:22,section:'reasoning',skill:'pattern-rule',prompt:'რომელი რიცხვი არ ერგება კანონზომიერებას? 10, 20, 30, 45, 50',options:['10','30','45','50'],answer:2},
  {id:23,section:'reasoning',skill:'multi-step',prompt:'ანას 27 მძივი აქვს. 8 მძივი სამაჯურზე გამოიყენა, შემდეგ კიდევ 12 იყიდა. რამდენი მძივი აქვს ახლა?',options:['19','35','47','31'],answer:3},
  {id:24,section:'reasoning',skill:'missing-addend',prompt:'შეავსე გამოტოვებული რიცხვი: 36 + ___ = 52',options:['16','14','18','26'],answer:0},
  {id:25,section:'reasoning',skill:'equal-groups',prompt:'სამ ბავშვს ერთად 24 ფანქარი აქვს. თითოეულს ერთნაირი რაოდენობა აქვს. რამდენი ფანქარი აქვს თითოეულს?',options:['6','8','7','9'],answer:1},
];

/** Tentative instructional grouping only; not an official curriculum mapping. */
const SECTION_FOR_TOPIC: Record<string, Section> = {
  'g2-ricxvebi100': 'numbers',
  'g2-datvla-mimdevroba': 'numbers',
  'g2-shedareba-dalageba': 'numbers',
  'g2-damrgvaleba': 'numbers',
  'g2-ertnishna-moqmedebebi': 'operations',
  'g2-ornishna-sekreba': 'operations',
  'g2-ornishna-gamokleba': 'operations',
  'g2-raodenobis-modelebi': 'operations',
  'g2-mravalnabijiani-amocanebi': 'problems',
  'g2-gazomva-geometria': 'geometry',
  'g2-dro': 'geometry',
  'g2-wiladebi': 'geometry',
  'g2-kanonzomiereba-logika': 'reasoning',
};

/** Section accuracy per topic, 0..1. Topics with no items are omitted. */
export function grade2Ratios(answers: readonly number[]): Record<string, number> {
  scorePlacement(GRADE2_ITEMS, answers);
  const sections = [...new Set(GRADE2_ITEMS.map((item) => item.section))];
  const accuracy = new Map<string, number>();
  for (const section of sections) {
    const positions = GRADE2_ITEMS.flatMap((item, index) => (item.section === section ? [index] : []));
    accuracy.set(section, positions.filter((index) => answers[index] === GRADE2_ITEMS[index].answer).length / positions.length);
  }
  const ratios: Record<string, number> = {};
  for (const [topic, section] of Object.entries(SECTION_FOR_TOPIC)) ratios[topic] = accuracy.get(section) ?? 0;
  return ratios;
}

/** Preview ordering for Grade 2 topics; strong means every section item correct in its strand. */
export function orderGrade2Topics<T extends { id: string }>(topics: readonly T[], answers: readonly number[]): T[] {
  return orderByAccuracy(topics, grade2Ratios(answers), 1);
}
