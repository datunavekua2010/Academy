import {lesson,welcome,explore} from './g1-foundation-helpers';
import {screen} from './g1-counting-helpers';
import {bank,c,n,q} from './g5-first-lessons';
import type {Grade5Skill} from '../grade5Foundations';
import type {Activity,Lesson} from '../types';
/** At least one observation per subtopic keeps these broad quizzes manageable.
 * The number of observations varies. A miss is a prompt to practise, never a mastery diagnosis. */
const sections7:[Grade5Skill,string][][]=[
 [['g5U01_1','g5-u01-authored-01'],['g5U01_2','g5-u01-authored-04'],['g5U01_3','g5-u01-authored-07'],['g5U01_4','g5-u01-q01'],['g5U01_5','g5-u01-q07'],['g5U01_6','g5-u01-q13'],['g5U01_7','g5-u01-q19'],['g5U01_8','g5-u01-q25'],['g5U01_9','g5-u01-q31']],
 [['g5U02_1','g5-u02-q01'],['g5U02_2','g5-u02-q03'],['g5U02_3','g5-u02-q09']],
 [['g5U02_4','g5-u02-q12'],['g5U02_5','g5-u02-q15']],
 [['g5U02_6','g5-u02-q18'],['g5U02_7','g5-u02-q22'],['g5U02_8','g5-u02-q25'],['g5U02_9','g5-u02-q29']],
];
const sections13:[Grade5Skill,string][][]=[
 [['g5U03_1','g5-u03-q01'],['g5U03_2','g5-u03-q08'],['g5U03_3','g5-u03-q11'],['g5U03_4','g5-u03-q15'],['g5U03_5','g5-u03-q20'],['g5U03_6','g5-u03-q24']],
 [['g5U04_1','g5-u04-q01'],['g5U04_2','g5-u04-q07'],['g5U04_3','g5-u04-q11']],
 [['g5U04_4','g5-u04-q14'],['g5U04_5','g5-u04-q17'],['g5U04_6','g5-u04-q20'],['g5U04_7','g5-u04-q23'],['g5U04_8','g5-u04-q25']],
 [['g5U04_9','g5-u04-q27']],
];
const sections19:[Grade5Skill,string][][]=[
 [['g5U05_1','g5-u05-q02'],['g5U05_2','g5-u05-q08'],['g5U05_3','g5-u05-q11'],['g5U05_4','g5-u05-q13'],['g5U05_5','g5-u05-q17'],['g5U05_6','g5-u05-q20'],['g5U05_7','g5-u05-q23'],['g5U05_8','g5-u05-q25']],
 [['g5U06_1','g5-u06-q05'],['g5U06_2','g5-u06-q08']],
 [['g5U06_3','g5-u06-q14'],['g5U06_4','g5-u06-q19']],
 [['g5U06_5','g5-u06-q25'],['g5U06_6','g5-u06-q31']],
];
const sections24:[Grade5Skill,string][][]=[
 [['g5U07_1','g5-u07-q01'],['g5U07_2','g5-u07-q07'],['g5U07_3','g5-u07-q13'],['g5U07_7','g5-u07-q28']],
 [['g5U07_4','g5-u07-q19'],['g5U07_5','g5-u07-q22'],['g5U07_6','g5-u07-q25']],
 [['g5U07_8','g5-u07-q34'],['g5U07_9','g5-u07-q37']],
 [['g5U07_10','g5-u07-q41'],['g5U07_11','g5-u07-q43'],['g5U07_12','g5-u07-q50']],
];
const sections30:[Grade5Skill,string][][]=[
 [['g5U08_1','g5-u08-q01'],['g5U08_2','g5-u08-q07'],['g5U08_3','g5-u08-q11']],
 [['g5U08_4','g5-u08-q15'],['g5U08_5','g5-u08-q19']],
 [['g5U08_6','g5-u08-q26'],['g5U08_7','g5-u08-q27']],
 [['g5U08_8','g5-u08-q31'],['g5U08_9','g5-u08-q35']],
];
const sections36:[Grade5Skill,string][][]=[
 [['g5U09_1','g5-u09-q01'],['g5U09_2','g5-u09-q04']],
 [['g5U09_3','g5-u09-q07'],['g5U09_4','g5-u09-q10'],['g5U09_5','g5-u09-q12'],['g5U09_6','g5-u09-q15'],['g5U09_7','g5-u09-q17']],
 [['g5U10_1','g5-u10-q01'],['g5U10_2','g5-u10-q04'],['g5U10_3','g5-u10-q06'],['g5U10_4','g5-u10-q09']],
 [['g5U09_8','g5-u09-q19'],['g5U10_5','g5-u10-q12']],
];
function makeReview(id:string,sections:[Grade5Skill,string][][],next?:string):Lesson {
 const warm=id.endsWith('l30')?c('warm','explore','1/5 + 2/5 = ?',['3/5','3/10','2/5'],'ტოლი მნიშვნელისას მრიცხველებს ვკრებთ: 3/5.','g5U08_2'):id.endsWith('l36')?c('warm','explore','2 × 1/3 = ?',['2/3','1/6','2/6'],'ორი მესამედია 2/3.','g5U09_1'):id.endsWith('l24')?c('warm','explore','4 ტოლი ნაწილიდან ერთი შეღებილია. რა ნაწილია შეღებილი?',['1/4','4/1','1/3'],'ერთი ნაწილი ოთხიდან არის 1/4.','g5U07_1'):id.endsWith('l19')?n('warm','explore','24 ÷ 6 რამდენია?',4,'24 ÷ 6 = 4; 4 × 6 = 24.','g5U05_3'):id.endsWith('l7')?c('warm','explore','რომელია მეტი?',['12','9'],'12 მეტია 9-ზე.','g5U01_1'):c('warm','explore','რამდენია 6 × 4?',['24','20','10'],'6 × 4 = 24.','g5U04_1');
 const warmSecond=id.endsWith('l30')?c('warm-two','explore','1/2 = რამდენ მეოთხედს?',['2/4','1/4','3/4'],'1/2 = 2/4.','g5U08_1'):id.endsWith('l36')?c('warm-two','explore','რა არის 1/2-ის შებრუნებული?',['2','1/2','0'],'1/2 × 2 = 1.','g5U10_2'):id.endsWith('l24')?c('warm-two','explore','რომელი წილადი უდრის 1/2-ს?',['2/4','1/4','2/3'],'1/2 = 2/4.','g5U07_6'):id.endsWith('l19')?c('warm-two','explore','17 ÷ 5-ის ნაშთი რამდენია?',['2','3','5'],'17 = 5 × 3 + 2.','g5U05_4'):id.endsWith('l7')?c('warm-two','explore','რომელია 12-ის გამყოფი?',['3','5','7'],'12 ÷ 3 = 4.','g5U02_2'):c('warm-two','explore','რამდენია 40 − 10?',['30','50','10'],'40 − 10 = 30.','g5U03_2');
 const quiz=sections.flatMap((section,i)=>{
  const items:Activity[]=section.map(([skill,template],j)=>bank(skill,template,7100+i*100+j+(id.endsWith('l13')?500:0),'check'));
  if(id.endsWith('l7')&&i===0)items.push(bank('g5U01_9','g5-u01-q33',9,'check'),q('negative-line','check','მონიშნე −2 რიცხვით ღერძზე.',{type:'line',min:-6,max:4,answer:-2,arrows:true},'−2 ნულიდან ორი ნაბიჯით მარცხნივაა.','g5U01_7'));
  if(id.endsWith('l7')&&i===1)items.push(c('factor-list','check','რომელია 12-ის ყველა დადებითი გამყოფი?',['1, 2, 3, 4, 6, 12','1, 2, 3, 6','2, 4, 6, 12'],'12-ის გამყოფებია 1, 2, 3, 4, 6 და 12.','g5U02_2'));
  if(id.endsWith('l7')&&i===2)items.push(c('gcd-method','check','12 და 18 ნივთი უდიდეს ტოლ ჯგუფებად უნდა დაიყოს. რომელი ცნებაა საჭირო?',['უსგ','უსჯ'],'უნაშთოდ დაყოფის უდიდეს საერთო ზომას უსგ გვიჩვენებს.','g5U02_4'));
  if(id.endsWith('l7')&&i===3)items.push(bank('g5U02_6','g5-u02-q19',7181,'check'),bank('g5U02_7','g5-u02-q21',7182,'check'),bank('g5U02_8','g5-u02-q26',7183,'check'));
  if(id.endsWith('l13')&&i===0)items.push(bank('g5U03_2','g5-u03-q07',7680,'check'));
  if(id.endsWith('l13')&&i===3)items.push(c('operation','check','6 ყუთში თითო 8 ნივთია და კიდევ 5 ნივთია ცალკე. რომელი მოქმედებებია საჭირო?',['გამრავლება და შეკრება','მხოლოდ გაყოფა','მხოლოდ გამოკლება'],'ჯერ 6 × 8, შემდეგ მივუმატოთ 5.','g5U04_9'),n('word-multi','check','6 ყუთში თითო 8 ნივთია და კიდევ 5 ნივთია ცალკე. სულ რამდენია?',53,'6 × 8 + 5 = 53.','g5U04_9'),c('estimate','check','დაახლოებით რამდენია 19 × 21, თუ ათეულებამდე დავამრგვალებთ?',['400','40','4 000'],'20 × 20 = 400.','g5U04_6'));
  if(id.endsWith('l19')&&i===0)items.push(n('missing','check','□ ÷ 6 = 8. რა რიცხვია გამოტოვებული?',48,'6 × 8 = 48.','g5U05_7'));
  if(id.endsWith('l19')&&i===1)items.push(c('interpret','check','36 წიგნი 6 თაროზე თანაბრად განალაგეს და თითოეულზე 2 წიგნი დაამატეს. რომელი გამოსახულებაა სწორი?',['36 ÷ 6 + 2','36 + 6 ÷ 2','36 × 6 + 2'],'ჯერ 36 ÷ 6, შემდეგ დავუმატოთ 2.','g5U06_1'));
  if(id.endsWith('l19')&&i===2)items.push(n('stages','check','პირველ საათში 30 კმ გაიარა, შემდეგ 2 საათში საათში 40 კმ. სულ რამდენი კილომეტრი გაიარა?',110,'30 + 2 × 40 = 110 კმ.','g5U06_4'));
  if(id.endsWith('l19')&&i===3)items.push(n('minutes','check','60 კმ/სთ მუდმივი სიჩქარით 30 კილომეტრს რამდენ წუთში გაივლის?',30,'30 ÷ 60 = 1/2 საათი = 30 წუთი.','g5U06_5'));
  if(id.endsWith('l30')&&i===3)items.push(c('word-multistep','check','ტორტის 1/4 შეჭამეს, შემდეგ 1/2. რა ნაწილი დარჩა?',['1/4','3/4','1/2'],'1 − (1/4 + 1/2) = 1/4.','g5U08_9'));
  if(id.endsWith('l36')&&i===3)items.push(c('word-multistep','check','ორი 1/2-ლიტრიანი ბოთლიდან წვენი 1/4-ლიტრიან ჭიქებში ჩაასხეს. რამდენი ჭიქა გაივსება?',['4','2','1'],'2 × 1/2 = 1 ლ; 1 ÷ 1/4 = 4 ჭიქა.','g5U10_5'));
  return screen(i+2,...items);
 });
 const tools:Activity[]=[...screen(6,explore('review-mistakes','შეცდომებს ერთად გადავხედოთ','თუ რომელიმე მიმართულებაში დამატებითი დახმარება დაგჭირდა, ნახე მაგალითი და სცადე მსგავსი კითხვა.',{tool:'g5-review',mode:'remediation'})),...screen(7,explore('review-summary','შედეგები და სავარჯიშოები','შედეგი ერთი ცდის მაგალითია და არა ათვისების დადასტურება.',{tool:'g5-review',mode:'summary'}))];
 return {...lesson(id,'შემოწმებით ვნახავთ, რომელი მიმართულება საჭიროებს დამატებით პრაქტიკას.',[...screen(1,welcome('შემოწმება','გამარჯობა! ეს მცირე შემოწმება დაგვეხმარება სავარჯიშოების შერჩევაში.'),warm,warmSecond),...quiz,...tools],0,[]),screenCount:7,minutes:20,mascot:{complete:'ეს შედეგი მხოლოდ ამ ცდის შესახებ გვიყვება. შერჩეული სავარჯიშოები გამეორებაში დაგეხმარება.',retry:'შეცდომა სწავლის ნაწილია.'},...(next?{nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}}:{})};
}
export const g5Reviews=[makeReview('g5-u20-l7',sections7,'g5-u20-l8'),makeReview('g5-u20-l13',sections13,'g5-u20-l14'),makeReview('g5-u20-l19',sections19,'g5-u20-l20'),makeReview('g5-u20-l24',sections24,'g5-u20-l25'),makeReview('g5-u20-l30',sections30,'g5-u20-l31'),makeReview('g5-u20-l36',sections36,'g5-u20-l37')];
