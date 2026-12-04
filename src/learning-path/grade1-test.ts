import { orderByAccuracy, scorePlacement } from './placement';

/** The fixed Grade 1 *preview* diagnostic. Account scoring must run in a trusted service. */
export type Strand = 'numbers' | 'operations' | 'problems' | 'geometry' | 'reasoning';
export type Item = { id:number; strand:Strand; skill:string; prompt:string; options:readonly [string,string,string,string]; answer:number };
export const GRADE1_ITEMS: readonly Item[] = [
 {id:1,strand:'numbers',skill:'place-value',prompt:'რომელ რიცხვს აქვს 4 ათეული და 7 ერთეული?',options:['74','47','407','40'],answer:1},
 {id:2,strand:'numbers',skill:'skip-counting',prompt:'შეავსე გამოტოვებული რიცხვი: 26, 28, 30, ___, 34',options:['31','32','33','36'],answer:1},
 {id:3,strand:'numbers',skill:'comparison',prompt:'რომელი წინადადებაა სწორი?',options:['58 ნაკლებია 49-ზე','63 მეტია 69-ზე','42 მეტია 39-ზე','71 ნაკლებია 17-ზე'],answer:2},
 {id:4,strand:'numbers',skill:'number-constraints',prompt:'რიცხვს აქვს 6 ათეული. ის 60-ზე მეტია და 70-ზე ნაკლები. ერთეულების ციფრი კენტია, 5-ზე მეტია და 9-ზე ნაკლები. რომელი რიცხვია?',options:['65','66','67','69'],answer:2},
 {id:5,strand:'numbers',skill:'ordering',prompt:'დაალაგე რიცხვები 35, 53, 39, 30 უმცირესიდან უდიდესამდე.',options:['30, 35, 39, 53','30, 39, 35, 53','53, 39, 35, 30','35, 30, 39, 53'],answer:0},
 {id:6,strand:'operations',skill:'addition',prompt:'გამოთვალე: 28 + 7 = ?',options:['34','35','36','25'],answer:1},
 {id:7,strand:'operations',skill:'operations',prompt:'რომელი გამოსახულების მნიშვნელობაა 42?',options:['37 + 4','50 − 7','47 − 5','36 + 5'],answer:2},
 {id:8,strand:'operations',skill:'inverse',prompt:'მოსწავლემ გამოთვალა 16 + 8 = 24. რომელი გამოკლებით შეამოწმებს პასუხს?',options:['24 − 8 = 16','24 − 6 = 16','16 − 8 = 8','24 + 8 = 16'],answer:0},
 {id:9,strand:'operations',skill:'missing-addend',prompt:'იპოვე გამოტოვებული რიცხვი: ___ + 9 = 25',options:['14','15','16','17'],answer:2},
 {id:10,strand:'operations',skill:'subtraction-context',prompt:'ნინოს 32 სტიკერი ჰქონდა. რამდენიმე გააჩუქა და 19 დარჩა. რამდენი სტიკერი გააჩუქა?',options:['11','12','13','14'],answer:2},
 {id:11,strand:'problems',skill:'difference',prompt:'არის 8 წითელი და 6 ლურჯი ბურთი. რამდენით მეტია წითელი ბურთი?',options:['2','14','6','4'],answer:0},
 {id:12,strand:'problems',skill:'two-step',prompt:'ავტობუსში 17 ბავშვია. გაჩერებაზე 5 ჩამოვიდა და 3 ავიდა. რამდენი ბავშვია ახლა ავტობუსში?',options:['9','15','20','25'],answer:1},
 {id:13,strand:'problems',skill:'comparison-addition',prompt:'ლუკას 12 სათამაშო მანქანა აქვს. მარის ლუკაზე 5-ით მეტი აქვს. სულ რამდენი მანქანა აქვთ?',options:['17','22','29','24'],answer:2},
 {id:14,strand:'problems',skill:'equal-groups',prompt:'სამ ყუთში თითოეულში 4 ფანქარია. რომელი გამოსახულება აჩვენებს ფანქრების საერთო რაოდენობას?',options:['4 + 3','4 + 4 + 4','4 − 3','3 + 3 + 3'],answer:1},
 {id:15,strand:'problems',skill:'number-properties',prompt:'რიცხვი მეტია 20-ზე და ნაკლებია 30-ზე. ის ლუწია და მისი ციფრების ჯამია 8. რომელი რიცხვია?',options:['24','26','28','22'],answer:1},
 {id:16,strand:'geometry',skill:'patterns',prompt:'რა რიცხვი მოდის შემდეგ? 2, 5, 8, 11, ___',options:['12','13','14','15'],answer:2},
 {id:17,strand:'geometry',skill:'shapes',prompt:'ფიგურას აქვს 4 ტოლი გვერდი და 4 კუთხე. რომელი ფიგურა შეიძლება იყოს?',options:['სამკუთხედი','წრე','კვადრატი','ოვალი'],answer:2},
 {id:18,strand:'geometry',skill:'length',prompt:'ფანქარი საშლელზე გრძელია. საშლელი კი ქაღალდის სამაგრზე გრძელია. რომელია ყველაზე მოკლე?',options:['ფანქარი','საშლელი','ქაღალდის სამაგრი','ვერ განვსაზღვრავთ'],answer:2},
 {id:19,strand:'geometry',skill:'time',prompt:'საათი 3:00-ს აჩვენებს. რომელ საათს აჩვენებს 2 საათის შემდეგ?',options:['4:00','5:00','6:00','3:30'],answer:1},
 {id:20,strand:'geometry',skill:'fractions',prompt:'მთელი პიცა 4 ტოლ ნაწილად გაიჭრა. ერთი ნაწილი შეჭამეს. პიცის რა ნაწილი დარჩა?',options:['ერთი მეოთხედი','ერთი ნახევარი','სამი მეოთხედი','მთელი პიცა'],answer:2},
 {id:21,strand:'reasoning',skill:'reverse',prompt:'ჩავიფიქრე რიცხვი. თუ მას 6-ს დავუმატებ, მივიღებ 21-ს. რომელი რიცხვი ჩავიფიქრე?',options:['13','14','15','16'],answer:2},
 {id:22,strand:'reasoning',skill:'parity',prompt:'რომელი რიცხვი არ ეკუთვნის ჯგუფს?',options:['12','20','23','28'],answer:2},
 {id:23,strand:'reasoning',skill:'multi-step',prompt:'ღობეზე 3 ჩიტი იჯდა. კიდევ რამდენიმე მოფრინდა და სულ 10 გახდა. შემდეგ 4 გაფრინდა. რამდენი ჩიტი დარჩა?',options:['3','6','7','9'],answer:1},
 {id:24,strand:'reasoning',skill:'equality',prompt:'შეავსე გამოტოვებული რიცხვი: 7 + ___ = 14',options:['5','6','7','8'],answer:2},
 {id:25,strand:'reasoning',skill:'part-whole',prompt:'ანას გიორგიზე 2-ით მეტი კანფეტი აქვს. ერთად მათ 14 კანფეტი აქვთ. რამდენი კანფეტი აქვს გიორგის?',options:['5','6','7','8'],answer:1},
];
const strandForTopic:Record<string,Strand> = {
 ricxvebi20:'numbers',datvla:'numbers',ricxvebi100:'numbers',Sedareba:'numbers','ateulebi-orcifra':'numbers',
 Sekreba:'operations',Gamokleba:'operations','Sereuli-amocanebi':'problems','raodenobis-modeli':'problems',
 kanonzomiereba:'geometry',geometria:'geometry',dro:'geometry','toli-nawilebi':'geometry','logikuri-azrovneba':'reasoning',
};
/** Preview-only evidence; never rendered as a result and never saved in browser storage. */
export function evaluateGrade1(answers:readonly number[]) {
 const strands:Record<Strand,number>={numbers:0,operations:0,problems:0,geometry:0,reasoning:0};
 const skills: Record<string,{correct:number;total:number}> = {};
 GRADE1_ITEMS.forEach((item,i)=>{
  const correct=answers[i]===item.answer;
  if(correct) strands[item.strand]++;
  const skill=skills[item.skill] ?? {correct:0,total:0};
  skill.total++; if(correct) skill.correct++; skills[item.skill]=skill;
 });
 const { points } = scorePlacement(GRADE1_ITEMS, answers);
 return {points,strands,skills};
}
/** Section scores are tentative signals, not a diagnosis of mastery. Unknown topics stay in curriculum order between developing and strong groups. */
export function orderGrade1Topics<T extends {id:string}>(topics:readonly T[], answers:readonly number[]): T[] {
 const counts=evaluateGrade1(answers).strands;
 const ratios:Record<string,number>={};
 for(const topic of topics){
  const strand=strandForTopic[topic.id];
  if(strand!==undefined) ratios[topic.id]=counts[strand]/GRADE1_ITEMS.filter(item=>item.strand===strand).length;
 }
 return orderByAccuracy(topics,ratios,0.8);
}
