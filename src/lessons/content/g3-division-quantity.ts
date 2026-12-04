import {explore,lesson,welcome} from './g1-foundation-helpers';
import {screen} from './g1-counting-helpers';
import {bank,c,control,n,type Stage} from './g3-helpers';
import type {Grade3Skill} from '../grade3Foundations';
import type {Activity,ExploreTool,Lesson,QuestionActivity} from '../types';
const lab=(id:string,title:string,tool:ExploreTool)=>explore(id,title,'შეეხე ღილაკებს და დააკვირდი.',tool);
const share=(total:number,groups:number):ExploreTool=>({tool:'share-groups-lab',total,groups,glyph:'apple'});
const table=(id:string,stage:Stage,rows:string[][],answer:string,options:string[],skill:Grade3Skill):QuestionActivity=>control(id,stage,'აირჩიე პასუხი და შეეხე ცარიელ უჯრას.',{type:'table-pick',rows,options:options.map((text,i)=>({id:String(i),text})),answer:String(options.indexOf(answer))},`სწორი პასუხია ${answer}.`,skill);
type Spec={id:string;objective:string;warm:Activity;parts:[Activity[],Activity[],Activity[],Activity[]];checks:QuestionActivity[];next?:string};
const make=({id,objective,warm,parts,checks,next}:Spec):Lesson=>({...lesson(id,objective,[...screen(1,welcome('გამარჯობა!','ვიფიქროთ, ვცადოთ და შევამოწმოთ.'),warm),...parts.flatMap((p,i)=>screen(i+2,...p)),...screen(6,...checks)],Math.ceil(checks.length*.6),[]),screenCount:7,minutes:20,...(next?{nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}}:{})});
export const g3DivisionQuantityLessons:Lesson[]=[
 make({id:'g3-u05-l1',objective:'თანაბარი განაწილებით ვიგებ გაყოფას და ვპოულობ განაყოფს.',warm:lab('warm','გაანაწილე საგნები',share(8,2)),parts:[
  [lab('sharing','თანაბარი განაწილება',share(12,3)),n('each','practice','12 ვაშლი 3 ბავშვს თანაბრად გაუნაწილეს. რამდენი შეხვდა თითოეულს?',4,'12 ÷ 3 = 4.','g3Div15')],
  [n('fact','practice','20 ÷ 5 = ?',4,'20 ÷ 5 = 4.','g3Div15'),n('six','practice','42 ÷ 7 = ?',6,'7 × 6 = 42.','g3Div610')],
  [lab('family','მონათესავე მოქმედებები',{tool:'family-lab',a:3,b:4}),c('related','practice','რომელი გამრავლება ამოწმებს 12 ÷ 3 = 4-ს?',['3 × 4 = 12','3 × 12 = 4','12 × 4 = 3'],0,'3 ჯგუფი ოთხ-ოთხით 12-ია.','g3Div10')],
  [lab('small','ათი საგნის განაწილება',share(10,2)),n('within','practice','8 ÷ 2 = ?',4,'რვა საგანი ორ ჯგუფში: თითოეულში ოთხია.','g3Div10')],
 ],checks:[bank('c1','g3Div15','g3-u05-01',510,'check'),bank('c2','g3Div610','g3-u05-07',511,'check'),bank('c3','g3Div10','g3-u05-13',512,'check'),n('c4','check','9 ÷ 3 = ?',3,'3 × 3 = 9.','g3Div10')],next:'g3-u05-l2'}),
 make({id:'g3-u05-l2',objective:'ვყოფ მრგვალ რიცხვებს და ვპოულობ უცნობ გასაყოფსა და გამყოფს.',warm:c('warm','explore','□ ÷ 4 = 5. რომელი წევრია უცნობი?',['გასაყოფი','გამყოფი','განაყოფი'],0,'გამოტოვებულია რიცხვი, რომელსაც ვყოფთ.','g3UnknownDiv'),parts:[
  [lab('round','ათეულების განაწილება',{tool:'ten-groups-lab',start:0,groups:8,step:10}),n('round-q','practice','60 ÷ 3 = ?',20,'6 ათეული გავყოთ 3-ზე: 2 ათეული ანუ 20.','g3RoundDiv')],
  [n('dividend','practice','□ ÷ 4 = 6. იპოვე გასაყოფი.',24,'4 × 6 = 24; 24 ÷ 4 = 6.','g3UnknownDiv')],
  [n('divisor','practice','24 ÷ □ = 6. იპოვე გამყოფი.',4,'24 ÷ 4 = 6, რადგან 4 × 6 = 24.','g3UnknownDiv')],
  [lab('verify','შეამოწმე გამრავლებით',{tool:'family-lab',a:4,b:6}),c('verify-q','practice','რომელი გამრავლება ამოწმებს 24 ÷ 4 = 6-ს?',['4 × 6 = 24','24 × 4 = 6','6 × 24 = 4'],0,'გამყოფის და განაყოფის ნამრავლი გასაყოფია.','g3UnknownDiv')],
 ],checks:[bank('c1','g3RoundDiv','g3-u05-19',510,'check'),bank('c2','g3RoundDiv','g3-u05-20',511,'check'),bank('c3','g3UnknownDiv','g3-u05-25',512,'check'),bank('c4','g3UnknownDiv','g3-u05-26',513,'check')],next:'g3-u05-l3'}),
 make({id:'g3-u05-l3',objective:'ვკითხულობ გაყოფის ცხრილს და ვხსნი თანაბარი განაწილების ამოცანებს.',warm:table('warm','explore',[['÷','2'],['8','❓']],'4',['3','4','6'],'g3DivTable'),parts:[
  [lab('table','შეავსე გაყოფის ცხრილი',{tool:'g3-schedule-lab',mode:'division-table'}),table('cell','practice',[['÷','2','3'],['12','6','❓']],'4',['3','4','5'],'g3DivTable')],
  [c('related','practice','რომელი პასუხი შეესაბამება 18 ÷ 3-ს?',['6','5','9'],0,'3 × 6 = 18.','g3DivTable')],
  [c('known','practice','12 ვაშლი 3 ბავშვს თანაბრად გაუნაწილეს. რომელი რაოდენობებია მოცემული?',['12 ვაშლი და 3 ბავშვი','მხოლოდ 12 ბავშვი','მხოლოდ პასუხი'],0,'სულ 12 ვაშლია და 3 ბავშვია.','g3DivStories')],
  [lab('model','ვაშლების განაწილება',share(12,3)),n('story','practice','12 ვაშლი 3 ბავშვს თანაბრად გაუნაწილეს. რამდენი შეხვდა თითოეულს?',4,'12 ÷ 3 = 4 ვაშლი.','g3DivStories')],
 ],checks:[bank('c1','g3DivTable','g3-u05-31',510,'check'),bank('c2','g3DivTable','g3-u05-33',511,'check'),bank('c3','g3DivStories','g3-u05-37',512,'check'),bank('c4','g3DivStories','g3-u05-38',513,'check')],next:'g3-u06-l1'}),
 make({id:'g3-u06-l1',objective:'ვკითხულობ ციფრის თანრიგს და ვპოულობ რიცხვებს მოცემული ნიმუშით.',warm:control('warm','explore','შეეხე ასეულების ციფრს რიცხვში 374.',{type:'digit-tap',value:374,target:'hundreds'},'3 ასეულია, რომლის ღირებულებაა 300.','g3Place'),parts:[
  [lab('place','თანრიგების ცხრილი',{tool:'digit-lab',numbers:[374,526]}),n('place-q','practice','რა ღირს 374-ში 7?',70,'7 ათეული 70-ს უდრის.','g3Place')],
  [c('correspond','practice','ნიმუში: 2 → 6, 3 → 9, 4 → 12. რა შეესაბამება 5-ს?',['15','10','8'],0,'თითოეული რიცხვი სამზე მრავლდება: 5 × 3 = 15.','g3Correspond')],
  [c('sample-rule','practice','ნიმუში: 2 → 6, 3 → 9. რა წესია?',['გამრავლება 3-ზე','მიმატება 3-ის','გამოკლება 3-ის'],0,'2 × 3 = 6 და 3 × 3 = 9.','g3Correspond')],
  [n('apply','practice','ნიმუში: 2 → 6, 3 → 9, 4 → 12. რას მივიღებთ 6-ისთვის?',18,'6 × 3 = 18.','g3Correspond')],
 ],checks:[bank('c1','g3Place','g3-u06-01',510,'check'),bank('c2','g3Place','g3-u06-03',511,'check'),bank('c3','g3Correspond','g3-u06-07',512,'check'),bank('c4','g3Correspond','g3-u06-09',513,'check')],next:'g3-u06-l2'}),
 make({id:'g3-u06-l2',objective:'ვამრავლებ ნიმუშით და ჯამებს სტრუქტურით ვადარებ.',warm:c('warm','explore','გამოთვლის გარეშე: 30 + 4 და 30 + 7 — რომელი მეტია?',['30 + 4','30 + 7','ტოლია'],1,'30 ორივეგან ერთია; 7 მეტია 4-ზე.','g3Structural'),parts:[
  [c('sample-rule','practice','ნიმუში: 3 × 12 = 3 × 10 + 3 × 2. როგორ დაიშალა 12?',['10 + 2','10 − 2','2 + 2'],0,'12 = 10 + 2.','g3SampleMul')],
  [n('apply','practice','ნიმუში: 3 × 12 = 3 × 10 + 3 × 2. გამოთვალე 2 × 13 = 2 × 10 + 2 × 3.',26,'20 + 6 = 26.','g3SampleMul')],
  [c('compare','practice','შეკრების გარეშე შეადარე 40 + 6 და 40 + 9.',['<','>','='],0,'საერთო შესაკრები 40-ია; 6 < 9.','g3Structural')],
  [c('reason','practice','რატომ არის 28 + 16 მეტი 25 + 13-ზე შეკრების გარეშე?',['ორივე შესაკრები შესაბამისად მეტია','ორივე ნაკლებია','შესაკრებები ტოლია'],0,'28 > 25 და 16 > 13.','g3Structural')],
 ],checks:[bank('c1','g3SampleMul','g3-u06-13',510,'check'),bank('c2','g3SampleMul','g3-u06-15',511,'check'),bank('c3','g3Structural','g3-u06-19',512,'check'),bank('c4','g3Structural','g3-u06-24',513,'check')],next:'g3-u06-l3'}),
 make({id:'g3-u06-l3',objective:'ვადარებ და ვათანაბრებ რაოდენობებს და ვაანალიზებ საგნებს.',warm:c('warm','explore','პირველ ჯგუფში 6 საგანია, მეორეში — 4. სად არის მეტი?',['პირველში','მეორეში','ტოლია'],0,'6 მეტია 4-ზე.','g3Equalize'),parts:[
  [lab('compare','შეადარე რაოდენობები',{tool:'equal-groups-lab',start:{a:6,b:4},max:12}),n('difference','practice','პირველში 6 საგანია, მეორეში 4. რამდენით მეტია პირველში?',2,'6 − 4 = 2.','g3Equalize')],
  [lab('equalize','გაათანაბრე გადატანით',{tool:'g3-schedule-lab',mode:'transfer-equal'}),n('transfer','practice','პირველ ყუთში 8 ფანქარია, მეორეში 4. რამდენი გადავიტანოთ პირველიდან მეორეში, რომ გათანაბრდეს?',2,'სხვაობაა 4; ყოველი გადატანით სხვაობა 2-ით მცირდება, ამიტომ გადავიტანთ 2-ს.','g3Equalize'),n('add','practice','პირველ თაროზე 4 წიგნია, მეორეზე 6. რამდენი უნდა დავამატოთ პირველს?',2,'6 − 4 = 2; 4 + 2 = 6.','g3Equalize')],
  [c('quantity','practice','ორი ბავშვის ბურთები ერთად 14-ია. პირველს მეორეზე 2-ით მეტი აქვს. თუ ამ ზედმეტ 2-ს მოვაცილებთ, რამდენი ბურთი დარჩება ორ ტოლ ნაწილად?', ['12','16','7'],0,'14 − 2 = 12; დარჩენილი ბურთები ორ ტოლ ნაწილს შეადგენს.','g3Quantity'),n('quantity-parts','practice','14 ბურთიდან ზედმეტი 2 მოვაცილეთ და დარჩენილი 12 ორად გავყავით. რამდენი ბურთი ჰქონდა ნაკლების მქონე ბავშვს?',6,'(14 − 2) ÷ 2 = 6.','g3Quantity')],
  [n('colors','practice','ყუთში სულ 15 ბურთულაა: 4 წითელი, 5 ლურჯი და დანარჩენი მწვანე. რამდენია მწვანე?',6,'ჯერ ცნობილებს ვაერთიანებთ: 4 + 5 = 9; შემდეგ 15 − 9 = 6.','g3Quantity'),c('relationship','practice','რომელი მოქმედებით ვიპოვით, რამდენი უნდა დავამატოთ 4-ს 6-მდე?',['6 − 4','6 + 4','4 − 6'],0,'საჭირო სხვაობაა 6 − 4 = 2.','g3Equalize')],
 ],checks:[bank('c1','g3Equalize','g3-u06-25',510,'check'),bank('c2','g3Equalize','g3-u06-26',511,'check'),bank('c3','g3Quantity','g3-u06-31',512,'check'),bank('c4','g3Quantity','g3-u06-35',513,'check')],next:'g3-u07-l1'}),
];
