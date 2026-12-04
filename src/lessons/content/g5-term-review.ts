import {lesson,welcome,explore} from './g1-foundation-helpers';
import {screen} from './g1-counting-helpers';
import {bank,c,n} from './g5-first-lessons';
import type {Lesson} from '../types';
const custom=(id:string,title:string,mode:'progress'|'guided'|'practice'|'unfinished'|'check'|'challenge'|'summary'|'personal')=>explore(id,title,'შევხედოთ შენს სავარჯიშოებს და ერთად ვცადოთ.',{tool:'g5-catchup',mode});
export const g5TermReview:Lesson[]=[
 {...lesson('g5-u20-l25','სემესტრის გავლილ თემებს თამაშით გავიმეორებთ.',[
 ...screen(1,welcome('სემესტრის გამეორება','მთავარია სწავლა და საკუთარი პროგრესი, არა სხვებთან შეჯიბრი.'),c('warm','explore','რამდენია 5 × 4?',['20','9','15'],'5 × 4 = 20.','g5U04_1')),
 ...screen(2,bank('g5U01_1','g5-u01-authored-01',9501,'check'),bank('g5U03_2','g5-u03-q08',9502,'check'),bank('g5U04_2','g5-u04-q07',9503,'check'),bank('g5U05_3','g5-u05-q11',9504,'check')),
 ...screen(3,bank('g5U02_1','g5-u02-q01',9511,'check'),bank('g5U02_2','g5-u02-q03',9512,'check'),bank('g5U02_7','g5-u02-q22',9513,'check'),n('missing','check','6 × □ = 30. რა აკლია?',5,'30 ÷ 6 = 5.','g5U02_2'),c('clue','check','რატომ იყოფა 126 სამზე?',['ციფრების ჯამი 9 იყოფა 3-ზე','ბოლო ციფრი 6 არის','ბოლო ციფრი 0-ია'],'1 + 2 + 6 = 9; 9 იყოფა 3-ზე.','g5U02_7')),
 ...screen(4,bank('g5U07_1','g5-u07-q01',9521,'check'),bank('g5U07_3','g5-u07-q13',9524,'check'),bank('g5U07_6','g5-u07-q25',9522,'check'),bank('g5U07_9','g5-u07-q37',9523,'check')),
 ...screen(5,c('operation','check','4 ყუთში თითო 6 ფანქარია, 5 გაიცეს. რა მოქმედებებია საჭირო?',['ჯერ გამრავლება, შემდეგ გამოკლება','მხოლოდ შეკრება','ჯერ გაყოფა, შემდეგ შეკრება'],'4 × 6 − 5 = 19.','g5U06_1'),n('word','check','4 ყუთში თითო 6 ფანქარია, 5 გაიცეს. რამდენი დარჩა?',19,'4 × 6 − 5 = 19.','g5U06_1'),bank('g5U06_1','g5-u06-q05',9532,'check'),bank('g5U06_4','g5-u06-q19',9531,'check')),
 ...screen(6,explore('remediation','გამოვასწოროთ შეცდომები','შეცდომა სწავლის ნაწილია: ჯერ მაგალითს დავაკვირდეთ, შემდეგ მსგავსი კითხვა ვცადოთ.',{tool:'g5-review',mode:'remediation'}),custom('personal','საკუთარი გამოწვევა','personal')),
 ...screen(7,explore('summary','რა გავიმეოროთ?','შედეგი მხოლოდ ამ ცდას აღწერს.',{tool:'g5-review',mode:'summary'}))],0,[]),screenCount:7,minutes:20,nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:'g5-u20-l26'}},
 {...lesson('g5-u20-l26','დაუსრულებელ და არასრულქულიან სავარჯიშოებს მივუბრუნდებით.',[
 ...screen(1,welcome('დამატებითი დრო','დაუსრულებელი საქმეები და რთული თემები მშვიდად გავიმეოროთ.'),custom('progress','სწავლის პროგრესი','progress')),
 ...screen(2,custom('guided','გავიხსენოთ მაგალითი','guided')),
 ...screen(3,custom('practice','ვისწავლოთ და ვცადოთ','practice')),
 ...screen(4,custom('unfinished','დაუსრულებელი სამუშაო','unfinished')),
 ...screen(5,custom('check','დამოუკიდებლად ვცადოთ','check')),
 ...screen(6,custom('challenge','დასკვნითი გამოწვევა','challenge')),
 ...screen(7,custom('summary','შემდეგი ნაბიჯები','summary'))],0,[]),screenCount:7,minutes:20,nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:'g5-u20-l27'}},
];
