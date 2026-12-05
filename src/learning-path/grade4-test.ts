/**
 * The fixed Grade 4 placement preview. Questions were supplied by the product
 * owner in English; the Georgian wording below is a translation, and the
 * options were reordered so no answer position dominates.
 *
 * Preview only. Account scoring must run in a trusted service; nothing here is
 * tamper-resistant and no result is hidden from a determined student.
 */
import { orderByAccuracy, scorePlacement } from './placement';

export type Section = 'numbers' | 'operations' | 'fractions' | 'geometry' | 'problems' | 'algebra' | 'reasoning';
export type Item = {
  id: number;
  section: Section;
  skill: string;
  prompt: string;
  options: readonly [string, string, string, string];
  answer: number;
};

export const GRADE4_ITEMS: readonly Item[] = [
  {id:1,section:'numbers',skill:'place-value',prompt:'რა არის ციფრი 6-ის მნიშვნელობა 463 825 რიცხვში?',options:['60 000','600','6 000','600 000'],answer:0},
  {id:2,section:'operations',skill:'addition',prompt:'გამოთვალე: 24 786 + 8 957 = ?',options:['33 643','33 743','32 743','34 743'],answer:1},
  {id:3,section:'operations',skill:'subtraction',prompt:'გამოთვალე: 50 000 − 18 675 = ?',options:['31 225','32 325','31 325','32 425'],answer:2},
  {id:4,section:'numbers',skill:'rounding',prompt:'რომელი რიცხვი მრგვალდება 48 000-მდე, როცა უახლოეს ათასეულამდე მრგვალდება?',options:['47 420','48 620','47 499','48 460'],answer:3},
  {id:5,section:'operations',skill:'missing-terms',prompt:'იპოვე გამოტოვებული რიცხვი: ___ − 12 785 = 23 416',options:['36 201','10 631','35 191','36 301'],answer:0},
  {id:6,section:'operations',skill:'multiplication',prompt:'გამოთვალე: 347 × 26 = ?',options:['8 922','9 022','9 122','9 222'],answer:1},
  {id:7,section:'operations',skill:'division',prompt:'გამოთვალე: 4 536 ÷ 8 = ?',options:['557','577','567','587'],answer:2},
  {id:8,section:'problems',skill:'multiplication-context',prompt:'ქარხანა ყოველდღე 245 სათამაშოს აწარმოებს. რამდენ სათამაშოს აწარმოებს 28 დღეში?',options:['6 760','6 860','7 060','6 960'],answer:1},
  {id:9,section:'problems',skill:'division-context',prompt:'სკოლაში 1 248 მოსწავლეა. ისინი თანაბრად დაიყვნენ 24 ჯგუფად. რამდენი მოსწავლეა თითოეულ ჯგუფში?',options:['48','42','52','58'],answer:2},
  {id:10,section:'operations',skill:'order-of-operations',prompt:'გამოთვალე მოქმედებათა რიგის დაცვით: 72 ÷ 8 × 6 + 17 = ?',options:['26','71','54','125'],answer:1},
  {id:11,section:'fractions',skill:'equivalent-fractions',prompt:'რომელი წილადი უდრის 3/4-ს?',options:['6/12','8/12','9/12','12/20'],answer:2},
  {id:12,section:'fractions',skill:'like-denominators',prompt:'გამოთვალე: 7/10 − 3/10 = ?',options:['4/20','10/10','3/10','4/10'],answer:3},
  {id:13,section:'fractions',skill:'fraction-to-decimal',prompt:'რომელი ათწილადი გამოხატავს 35/100-ს?',options:['0.35','3.5','0.035','35.0'],answer:0},
  {id:14,section:'fractions',skill:'fraction-of-amount',prompt:'ტორტი დაყოფილია 12 ტოლ ნაწილად. გიორგი ჭამს ტორტის 1/3-ს. რამდენ ნაწილს ჭამს?',options:['3','4','6','9'],answer:1},
  {id:15,section:'fractions',skill:'decimal-comparison',prompt:'რომელი შედარებაა სწორი?',options:['0.7 < 0.65','0.45 > 0.5','0.8 = 0.80','0.32 > 0.4'],answer:2},
  {id:16,section:'geometry',skill:'area',prompt:'მართკუთხედის სიგრძე 18 სმ-ია, სიგანე — 7 სმ. რა არის მისი ფართობი?',options:['25 სმ²','50 სმ²','252 სმ²','126 სმ²'],answer:3},
  {id:17,section:'geometry',skill:'perimeter-area',prompt:'კვადრატის პერიმეტრი 64 სმ-ია. რა არის მისი ფართობი?',options:['256 სმ²','16 სმ²','64 სმ²','128 სმ²'],answer:0},
  {id:18,section:'geometry',skill:'angles',prompt:'კუთხე 135°-ია. როგორი კუთხეა ის?',options:['მახვილი','ბლაგვი','მართი','გაშლილი'],answer:1},
  {id:19,section:'geometry',skill:'conversion',prompt:'გადააქციე 4 კმ 350 მ მეტრებად.',options:['435 მ','4 035 მ','4 350 მ','43 500 მ'],answer:2},
  {id:20,section:'geometry',skill:'perimeter',prompt:'მართკუთხა ბაღის სიგრძე 25 მ-ია, სიგანე — 16 მ. ეზო მთლიანად შემოიღობება. რამდენი მეტრი ღობეა საჭირო?',options:['41 მ','400 მ','800 მ','82 მ'],answer:3},
  {id:21,section:'problems',skill:'multi-step',prompt:'წიგნის მაღაზიაში შემოვიდა 36 ყუთი, თითოეულში 48 წიგნი. გაიყიდა 579 წიგნი. რამდენი წიგნი დარჩა?',options:['1 149','1 049','1 169','1 729'],answer:0},
  {id:22,section:'algebra',skill:'inverse-operations',prompt:'რიცხვი გამრავლდა 7-ზე, შემდეგ დაემატა 145. შედეგია 502. რა რიცხვი იყო?',options:['41','51','49','61'],answer:1},
  {id:23,section:'problems',skill:'rate',prompt:'მატარებელი საათში 65 კმ-ს გადის. რა მანძილს გაივლის 3 საათსა და 30 წუთში?',options:['195 კმ','215 კმ','227.5 კმ','260 კმ'],answer:2},
  {id:24,section:'reasoning',skill:'geometric-sequence',prompt:'იპოვე რიგის შემდეგი რიცხვი: 2, 6, 18, 54, ___',options:['108','126','216','162'],answer:3},
  {id:25,section:'problems',skill:'multi-step',prompt:'სკოლამ იყიდა 18 შეკვრა ფანქარი, თითოეულში 24 ფანქარი. ფანქრები თანაბრად განაწილდა 16 კლასში. რამდენი ფანქარი მიიღო თითოეულმა კლასმა?',options:['27','24','28','26'],answer:0},
];

/** Tentative instructional grouping only; not an official curriculum mapping. */
const SECTION_FOR_TOPIC: Record<string, Section> = {
  'g4-ricxvebi-sistemebi': 'numbers',
  'g4-shekreba-gamokleba': 'operations',
  'g4-gamravleba': 'operations',
  'g4-gayofa': 'operations',
  'g4-tsiladebi': 'fractions',
  'g4-atwiladebi': 'fractions',
  'g4-gazomva': 'geometry',
  'g4-geometria': 'geometry',
  'g4-mravalsapexuriani-amocanebi': 'problems',
  'g4-shedarebiti-amocanebi': 'problems',
  'g4-dro': 'problems',
  'g4-sichkare-mandzili': 'problems',
  'g4-algebra': 'algebra',
  'g4-kanonzomierebebi': 'reasoning',
  'g4-logika': 'reasoning',
};

/** Section accuracy per topic, 0..1. Topics with no items are omitted. */
export function grade4Ratios(answers: readonly number[]): Record<string, number> {
  scorePlacement(GRADE4_ITEMS, answers);
  const sections = [...new Set(GRADE4_ITEMS.map((item) => item.section))];
  const accuracy = new Map<string, number>();
  for (const section of sections) {
    const positions = GRADE4_ITEMS.flatMap((item, index) => (item.section === section ? [index] : []));
    accuracy.set(section, positions.filter((index) => answers[index] === GRADE4_ITEMS[index].answer).length / positions.length);
  }
  const ratios: Record<string, number> = {};
  for (const [topic, section] of Object.entries(SECTION_FOR_TOPIC)) ratios[topic] = accuracy.get(section) ?? 0;
  return ratios;
}

/** Preview ordering for Grade 4 topics; strong means every section item correct in its strand. */
export function orderGrade4Topics<T extends { id: string }>(topics: readonly T[], answers: readonly number[]): T[] {
  return orderByAccuracy(topics, grade4Ratios(answers), 1);
}
