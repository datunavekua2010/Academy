import {explore,lesson,welcome} from './g1-foundation-helpers';
import {screen} from './g1-counting-helpers';
import {bank,c,control,n,type Stage} from './g3-helpers';
import type {Grade3Skill} from '../grade3Foundations';
import type {Activity,ExploreTool,Lesson,QuestionActivity} from '../types';
const lab=(id:string,title:string,tool:ExploreTool)=>explore(id,title,'შეეხე ღილაკებს და დააკვირდი.',tool);
const grid:ExploreTool={tool:'times-grid-lab',tables:[1,2,3,4,5,6,7,8,9,10],factors:[1,2,3,4,5,6,7,8,9,10]};
const groups=(groups:number,each:number):ExploreTool=>({tool:'multiply-lab',start:{groups,each},maxGroups:10,maxEach:10});
const table=(id:string,stage:Stage,rows:string[][],answer:string,options:string[],skill:Grade3Skill):QuestionActivity=>control(id,stage,'აირჩიე პასუხი და შეეხე ცარიელ უჯრას.',{type:'table-pick',rows,options:options.map((text,i)=>({id:String(i),text})),answer:String(options.indexOf(answer))},`სწორი პასუხია ${answer}.`,skill);
type Spec={id:string;objective:string;warm:Activity;parts:[Activity[],Activity[],Activity[],Activity[]];checks:QuestionActivity[];next?:string};
const make=({id,objective,warm,parts,checks,next}:Spec):Lesson=>({...lesson(id,objective,[...screen(1,welcome('გამარჯობა!','იფიქრე, სცადე და გადაამოწმე.'),warm),...parts.flatMap((p,i)=>screen(i+2,...p)),...screen(6,...checks)],Math.ceil(checks.length*.6),[]),screenCount:7,minutes:20,...(next?{nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}}:{})});
export const g3MultiplicationLessons:Lesson[]=[
 make({id:'g3-u04-l1',objective:'თანაბარი ჯგუფებით ვსწავლობ გამრავლებას 0-დან 5-მდე.',warm:lab('tap-groups','დაითვალე ჯგუფები',{tool:'g3-schedule-lab',mode:'group-tap'}),parts:[
  [lab('equal-groups','თანაბარი ჯგუფები',groups(3,4)),c('expression','practice','სამი ჯგუფია, თითოეულში 4 საგანია. რომელი გამოსახულება შეესაბამება?',['3 × 4','3 + 4','4 − 3'],0,'3 × 4 ნიშნავს ოთხს სამჯერ: 4 + 4 + 4.','g3Mul05')],
  [c('zero','practice','როგორ ფიქრობ, რამდენია 4 × 0?',['0','1','4'],0,'ოთხ ცარიელ ჯგუფში არც ერთი საგანი არ არის.','g3Mul05'),c('one','practice','რამდენია 4 × 1?',['1','4','0'],1,'ოთხ ჯგუფში თითო საგანია: სულ ოთხი.','g3Mul05'),lab('zero-one','შეამოწმე ნული და ერთი',{tool:'g3-schedule-lab',mode:'zero-one'})],
  [lab('facts','ორი, სამი, ოთხი და ხუთი',groups(4,3)),n('fact','practice','4 × 3 = ?',12,'სამი ოთხჯერ არის 12.','g3Mul05')],
  [lab('table','შეავსე გამრავლების ცხრილი',{tool:'g3-schedule-lab',mode:'multiply-table'}),table('cell','practice',[['×','2','3'],['4','8','❓']],'12',['7','12','14'],'g3Mul05')],
 ],checks:[bank('c1','g3Mul05','g3-u04-01',510,'check'),bank('c2','g3Mul05','g3-u04-02',511,'check'),bank('c3','g3Mul05','g3-u04-03',512,'check'),n('c4','check','5 × 4 = ?',20,'ოთხი ხუთჯერ არის 20.','g3Mul05'),n('c5','check','3 × 0 = ?',0,'სამ ცარიელ ჯგუფში სულ 0 საგანია.','g3Mul05')],next:'g3-u04-l2'}),
 make({id:'g3-u04-l2',objective:'ვიყენებ გამრავლების ფაქტებს 6-დან 10-მდე და სრულ ცხრილს.',warm:c('warm','explore','აირჩიე პასუხი: 4 × 5 = ?',['9','20','25'],1,'ოთხი ჯგუფი ხუთ-ხუთით 20-ია.','g3Mul05'),parts:[
  [lab('groups','ექვსი ტოლი ჯგუფი',groups(6,3)),n('six','practice','6 × 3 = ?',18,'6 ჯგუფში სამ-სამი საგანი სულ 18-ია.','g3Mul610')],
  [lab('table','გამრავლების ცხრილი',grid),table('cell','practice',[['×','7','8'],['3','21','❓']],'24',['21','24','27'],'g3MulFull')],
  [c('related','practice','თუ 7 × 3 = 21, რამდენია 3 × 7?',['21','10','24'],0,'მამრავლების გადანაცვლებისას ნამრავლი უცვლელია.','g3MulFull')],
  [n('mixed','practice','9 × 4 = ?',36,'9 × 4 = 36.','g3Mul610'),n('mixed2','practice','7 × 8 = ?',56,'7 × 8 = 56.','g3MulFull')],
 ],checks:[bank('c1','g3Mul610','g3-u04-07',510,'check'),bank('c2','g3MulFull','g3-u04-13',511,'check'),table('c3','check',[['×','6','9'],['4','24','❓']],'36',['32','36','40'],'g3MulFull'),n('c4','check','8 × 7 = ?',56,'8 × 7 = 56.','g3Mul610')],next:'g3-u04-l3'}),
 make({id:'g3-u04-l3',objective:'ვპოულობ უცნობ მამრავლს და ვამრავლებ მრგვალ რიცხვებზე.',warm:c('warm','explore','5 × □ = 20. რომელი რიცხვი აკლია?',['3','4','5'],1,'5 × 4 = 20.','g3Factor'),parts:[
  [lab('factor-groups','იპოვე მამრავლი',groups(4,5)),n('factor','practice','4 × □ = 28. იპოვე უცნობი მამრავლი.',7,'4 × 7 = 28.','g3Factor')],
  [c('verify','practice','როგორ შევამოწმოთ, რომ 4 × □ = 28-ის პასუხი 7-ია?',['4 × 7 = 28','4 + 7 = 28','28 × 7 = 4'],0,'ჩასმისას მივიღეთ 4 × 7 = 28.','g3Factor')],
  [lab('tens','ათეულების ჯგუფები',{tool:'ten-groups-lab',start:0,groups:6,step:10}),n('round','practice','3 × 20 = ?',60,'3 × 2 ათეული = 6 ათეული = 60.','g3RoundMul')],
  [lab('hundreds','ასეულების ჯგუფები',{tool:'hundred-lab',start:0,groups:5}),c('efficient','practice','როგორ გამოვთვალოთ 4 × 300?',['4 × 3 ასეული = 12 ასეული','4 + 3 ასეული','4 × 3 ერთეული'],0,'12 ასეული არის 1200.','g3RoundMul')],
 ],checks:[bank('c1','g3Factor','g3-u04-19',510,'check'),bank('c2','g3Factor','g3-u04-20',511,'check'),bank('c3','g3RoundMul','g3-u04-25',512,'check'),bank('c4','g3RoundMul','g3-u04-27',513,'check')],next:'g3-u04-l4'}),
 make({id:'g3-u04-l4',objective:'ვკითხულობ და ვაწყობ მართკუთხა ბადეს და ვპოულობ ნამრავლს.',warm:c('warm','explore','● ● ● ●\n● ● ● ●\n● ● ● ●\nრამდენი რიგია?',['3','4','12'],0,'სურათზე სამი ჰორიზონტალური რიგია.','g3Array'),parts:[
  [lab('read-array','რიგები და სვეტები',{tool:'array-lab',start:{rows:3,cols:4},max:6}),control('read','practice','დათვალე რიგები და თითო რიგში საგნები.',{type:'array-read',rows:3,cols:4},'3 რიგი და თითო რიგში 4 საგანია.','g3Array')],
  [lab('show-array','შეადარე გამოსახულებას',{tool:'array-lab',start:{rows:3,cols:4},max:6}),c('connect','practice','სამ რიგში ოთხ-ოთხი საგანია. რომელი გამოსახულებაა შესაფერისი?',['3 × 4','3 + 4','4 − 3'],0,'3 რიგი × 4 საგანი = 12.','g3Array')],
  [n('product','practice','6 × 4 = ?',24,'6 × 4 = 24.','g3Product')],
  [lab('build-array','ააწყვე ბადე',{tool:'array-lab',start:{rows:2,cols:3},max:6}),c('build-q','practice','3 × 4-ის მოდელს რამდენი რიგი და რამდენი საგანი თითო რიგში აქვს?',['3 რიგი, თითოეულში 4','4 რიგი, თითოეულში 4','3 რიგი, თითოეულში 3'],0,'3 × 4 არის სამი რიგი, თითოეულში ოთხი.','g3Array')],
 ],checks:[control('c1','check','წაიკითხე ბადე: რამდენი რიგია და რამდენია თითო რიგში?',{type:'array-read',rows:2,cols:5},'2 რიგია და თითო რიგში 5 საგანი.','g3Array'),control('c2','check','ააწყვე მართკუთხედი 12 საგნით.',{type:'array-build',total:12},'სწორია ნებისმიერი მართკუთხედი 12 საგნით, მაგალითად 3 × 4.','g3Array'),bank('c3','g3Array','g3-u04-37',510,'check'),n('c4','check','7 × 3 = ?',21,'7 × 3 = 21.','g3Product')],next:'g3-u04-l5'}),
 make({id:'g3-u04-l5',objective:'ვაკავშირებ განმეორებით შეკრებასა და გამრავლებას და ვპოულობ ტოლი მამრავლების ნამრავლს.',warm:c('warm','explore','4 + 4 + 4 რომელი გამრავლებაა?',['3 × 4','4 × 4','3 + 4'],0,'ოთხი სამჯერ არის 3 × 4.','g3Repeated'),parts:[
  [lab('repeat','ტოლი ჯგუფების შეკრება',{tool:'repeat-lab',each:4,maxGroups:5}),c('repeated','practice','5 + 5 + 5 + 5 = ?',['4 × 5','5 × 5','4 + 5'],0,'ხუთი მეორდება ოთხჯერ.','g3Repeated')],
  [lab('compare','ერთი და იგივე ჯამი',groups(3,4)),c('equivalent','practice','ტოლია 3 + 3 + 3 + 3 და 4 × 3?',['კი','არა'],0,'ორივე ოთხ სამიანს ნიშნავს.','g3Repeated')],
  [lab('square','ტოლი მამრავლები',{tool:'array-lab',start:{rows:4,cols:4},max:6}),n('square-q','practice','4 × 4 = ?',16,'ორივე მამრავლი 4-ია; ნამრავლია 16.','g3EqualFactors')],
  [c('complete','practice','3 × 5 = 5 + 5 + □',['5','3','1'],0,'სამჯერ ხუთია: 5 + 5 + 5.','g3Repeated')],
 ],checks:[bank('c1','g3Repeated','g3-u04-43',510,'check'),bank('c2','g3Repeated','g3-u04-45',511,'check'),bank('c3','g3EqualFactors','g3-u04-49',512,'check'),n('c4','check','5 × 5 = ?',25,'5 × 5 = 25.','g3EqualFactors')],next:'g3-u04-l6'}),
 make({id:'g3-u04-l6',objective:'ვამრავლებ ათეულებსა და ასეულებზე და ვავსებ გამრავლების ცხრილს.',warm:c('warm','explore','დაახლოებით ან ზუსტად: 3 × 100 = ?',['30','300','3000'],1,'სამი ასეული 300-ია.','g3HundredMul'),parts:[
  [lab('tens','ათეულების ბლოკები',{tool:'ten-groups-lab',start:0,groups:8,step:10}),n('tens-q','practice','4 × 20 = ?',80,'4 × 2 ათეული = 8 ათეული = 80.','g3HundredMul')],
  [lab('hundreds','ასეულების ბლოკები',{tool:'hundred-lab',start:0,groups:9}),n('hundreds-q','practice','3 × 200 = ?',600,'3 × 2 ასეული = 6 ასეული = 600.','g3HundredMul')],
  [lab('table','გამრავლების ცხრილი',{tool:'g3-schedule-lab',mode:'multiply-table'}),table('table-q','practice',[['×','4','5'],['6','24','❓']],'30',['25','30','35'],'g3MulTable')],
  [lab('detect','შეამოწმე ცხრილი',{tool:'g3-schedule-lab',mode:'table-error'}),c('check-table','practice','რომელი უჯრაა არასწორი: 3 × 4 = 12, 3 × 5 = 20, 3 × 6 = 18?',['3 × 4 = 12','3 × 5 = 20','3 × 6 = 18'],1,'3 × 5 = 15; 20 არასწორია.','g3MulTable')],
 ],checks:[bank('c1','g3HundredMul','g3-u04-55',510,'check'),bank('c2','g3HundredMul','g3-u04-56',511,'check'),table('c3','check',[['×','7','8'],['5','35','❓']],'40',['35','40','45'],'g3MulTable'),table('c4','check',[['×','4','6'],['9','❓','54']],'36',['32','36','40'],'g3MulTable')],next:'g3-u05-l1'}),
];
