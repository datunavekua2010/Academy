/**
 * The fixed Grade 3 placement preview. Questions were supplied by the product
 * owner in English; the Georgian wording below is a translation, and the
 * options were reordered so no answer position dominates.
 *
 * Preview only. Account scoring must run in a trusted service; nothing here is
 * tamper-resistant and no result is hidden from a determined student.
 */
import { orderByAccuracy, scorePlacement } from './placement';

export type Section = 'numbers' | 'operations' | 'problems' | 'fractions' | 'geometry' | 'reasoning';
export type Item = {
  id: number;
  section: Section;
  skill: string;
  prompt: string;
  options: readonly [string, string, string, string];
  answer: number;
};

export const GRADE3_ITEMS: readonly Item[] = [
  {id:1,section:'numbers',skill:'place-value',prompt:'რა არის ციფრი 7-ის მნიშვნელობა 4 732 რიცხვში?',options:['7','70','700','7 000'],answer:2},
  {id:2,section:'numbers',skill:'rounding',prompt:'რომელი რიცხვია 5 000-თან ყველაზე ახლოს?',options:['4 849','5 162','4 921','5 108'],answer:2},
  {id:3,section:'numbers',skill:'skip-counting',prompt:'რომელი რიცხვი მოდის შემდეგ? 125, 150, 175, 200, ___',options:['215','225','230','250'],answer:1},
  {id:4,section:'numbers',skill:'place-value',prompt:'ოთხნიშნა რიცხვს აქვს 6 ათასეული, 3 ასეული, 0 ათეული და 8 ერთეული. რა რიცხვია?',options:['6 038','6 308','6 380','6 830'],answer:1},
  {id:5,section:'numbers',skill:'comparison',prompt:'რომელი დებულებაა სწორი?',options:['3 507 > 3 570','4 099 > 4 100','2 850 < 2 805','6 408 < 6 480'],answer:3},
  {id:6,section:'operations',skill:'addition',prompt:'გამოთვალე: 2 786 + 1 958 = ?',options:['4 744','4 634','4 754','4 844'],answer:0},
  {id:7,section:'operations',skill:'subtraction',prompt:'გამოთვალე: 5 003 − 2 768 = ?',options:['2 235','2 335','2 345','2 245'],answer:0},
  {id:8,section:'operations',skill:'missing-addend',prompt:'იპოვე გამოტოვებული რიცხვი: ___ + 2 475 = 6 000',options:['3 425','3 625','3 525','3 725'],answer:2},
  {id:9,section:'problems',skill:'multi-step',prompt:'ბიბლიოთეკაში 3 250 წიგნი იყო. მიიღეს 875 ახალი წიგნი და შემდეგ 468 წიგნი გადასცეს. რამდენი წიგნი აქვს ახლა?',options:['3 657','3 557','3 757','4 593'],answer:0},
  {id:10,section:'operations',skill:'difference',prompt:'ორი რიცხვის სხვაობა 1 275-ია. უმცირესი რიცხვი 2 468-ია. რომელია უდიდესი რიცხვი?',options:['3 633','3 743','3 733','3 843'],answer:1},
  {id:11,section:'operations',skill:'order-of-operations',prompt:'გამოთვალე: 8 × 7 + 24 ÷ 6 = ?',options:['28','56','84','60'],answer:3},
  {id:12,section:'problems',skill:'multi-step',prompt:'9 ყუთში თითოეულში 24 ფანქარია. ფანქრები თანაბრად გადანაწილდა 8 კლასში. რამდენი ფანქარი მიიღო თითოეულმა კლასმა?',options:['24','28','32','27'],answer:3},
  {id:13,section:'operations',skill:'expression-value',prompt:'რომელი გამოსახულების მნიშვნელობაა 72?',options:['8 × 9','6 × 11','100 ÷ 2 + 12','7 × 8 + 15'],answer:0},
  {id:14,section:'problems',skill:'multi-step',prompt:'რიცხვი გამრავლდა 6-ზე და მიიღეს 54. შემდეგ ამ 54-ს დაუმატეს 17. რა არის საბოლოო შედეგი?',options:['26','71','81','91'],answer:1},
  {id:15,section:'problems',skill:'multi-step',prompt:'95 მოსწავლე ექსკურსიაზე მიდის. თითოეულ მიკროავტობუსში 8 მოსწავლე ეტევა. რამდენი მიკროავტობუსია მინიმუმ საჭირო?',options:['10','11','13','12'],answer:3},
  {id:16,section:'fractions',skill:'fractions',prompt:'ტორტი დაყოფილია 8 ტოლ ნაწილად. სამი ნაწილი შეჭამეს. ტორტის რა ნაწილი დარჩა?',options:['3/8','5/8','5/3','8/5'],answer:1},
  {id:17,section:'fractions',skill:'equivalent-fractions',prompt:'რომელი წილადი უდრის 2/4-ს?',options:['1/2','1/4','2/3','3/4'],answer:0},
  {id:18,section:'geometry',skill:'perimeter',prompt:'მართკუთხედის სიგრძე 12 სმ-ია, სიგანე — 7 სმ. რა არის მისი პერიმეტრი?',options:['19 სმ','42 სმ','84 სმ','38 სმ'],answer:3},
  {id:19,section:'geometry',skill:'time',prompt:'ფილმი იწყება 14:35-ზე და გრძელდება 1 საათი 45 წუთი. რომელ საათზე დასრულდება?',options:['15:50','16:10','16:20','16:30'],answer:2},
  {id:20,section:'geometry',skill:'length',prompt:'ერთი ლენტი 3 მ 45 სმ-ია, მეორე — 275 სმ. რა არის მათი საერთო სიგრძე სანტიმეტრებში?',options:['320 სმ','545 სმ','620 სმ','720 სმ'],answer:2},
  {id:21,section:'problems',skill:'multi-step',prompt:'ფერმერი ორშაბათს 248 კვერცხს აგროვებს, სამშაბათს — ორჯერ მეტს. ოთხშაბათს ის აგროვებს სამშაბათზე 75-ით ნაკლებს. სამ დღეში სულ რამდენ კვერცხს აგროვებს?',options:['993','1 165','1 413','1 489'],answer:1},
  {id:22,section:'reasoning',skill:'digit-constraints',prompt:'სამნიშნა რიცხვის ასეულების ციფრი ათეულების ციფრზე ორჯერ მეტია. ერთეულების ციფრი ათეულებზე 4-ით მეტია. ციფრების ჯამი 12-ია. რა რიცხვია?',options:['426','435','462','624'],answer:0},
  {id:23,section:'problems',skill:'money',prompt:'მაღაზიაში რვეული 4 ლარი ღირს, კალამი — 3 ლარი. მარმა იყიდა 5 რვეული და რამდენიმე კალამი. სულ დახარჯა 29 ლარი. რამდენი კალამი იყიდა?',options:['3','4','5','6'],answer:0},
  {id:24,section:'reasoning',skill:'geometric-sequence',prompt:'იპოვე გამოტოვებული რიცხვი: 4, 12, 36, 108, ___',options:['216','432','648','324'],answer:3},
  {id:25,section:'problems',skill:'multi-step',prompt:'სკოლაში 4 კლასია, თითოეულში 28 მოსწავლე. ამ დღეს 13 მოსწავლე არ იყო. დარჩენილი მოსწავლეები თანაბრად დაიყვნენ 3 ჯგუფად. რამდენი მოსწავლეა თითოეულ ჯგუფში?',options:['31','32','33','34'],answer:2},
];

/** Tentative instructional grouping only; not an official curriculum mapping. */
const SECTION_FOR_TOPIC: Record<string, Section> = {
  'g3-ricxvebi100': 'numbers',
  'g3-tvla-mimdevrobebi': 'numbers',
  'g3-damrgvaleba': 'numbers',
  'g3-raodenobis-shedareba': 'numbers',
  'g3-ertnishna-moqmedebebi': 'operations',
  'g3-gamravleba': 'operations',
  'g3-gayofa': 'operations',
  'g3-mravalmoqmedebiani': 'problems',
  'g3-gantolebebi': 'problems',
  'g3-wiladebi-shesavali': 'fractions',
  'g3-gazomva-geometria': 'geometry',
  'g3-dro-kalendari': 'geometry',
  'g3-kanonzomiereba-logika': 'reasoning',
};

/** Section accuracy per topic, 0..1. Topics with no items are omitted. */
export function grade3Ratios(answers: readonly number[]): Record<string, number> {
  scorePlacement(GRADE3_ITEMS, answers);
  const sections = [...new Set(GRADE3_ITEMS.map((item) => item.section))];
  const accuracy = new Map<string, number>();
  for (const section of sections) {
    const positions = GRADE3_ITEMS.flatMap((item, index) => (item.section === section ? [index] : []));
    accuracy.set(section, positions.filter((index) => answers[index] === GRADE3_ITEMS[index].answer).length / positions.length);
  }
  const ratios: Record<string, number> = {};
  for (const [topic, section] of Object.entries(SECTION_FOR_TOPIC)) ratios[topic] = accuracy.get(section) ?? 0;
  return ratios;
}

/** Preview ordering for Grade 3 topics; strong means every section item correct in its strand. */
export function orderGrade3Topics<T extends { id: string }>(topics: readonly T[], answers: readonly number[]): T[] {
  return orderByAccuracy(topics, grade3Ratios(answers), 1);
}
