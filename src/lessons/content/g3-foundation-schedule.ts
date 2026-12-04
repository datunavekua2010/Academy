import {explore,lesson,welcome} from './g1-foundation-helpers';
import {screen} from './g1-counting-helpers';
import {bank,c,control,n,type Stage} from './g3-helpers';
import type {Grade3Skill} from '../grade3Foundations';
import type {Activity,ExploreTool,Lesson,QuestionActivity} from '../types';

const sort=(id:string,stage:Stage):QuestionActivity=>control(id,stage,'დაახარისხე ბარათები. შეეხე ბარათს და შემდეგ ჯგუფს, ან გადაათრიე.',{type:'number-bins',items:['124','337','680','915'],bins:['ლუწი','კენტი'],answers:[0,1,0,1]},'124 და 680 ლუწია; 337 და 915 კენტია.', 'g3SortParity');
const order=(id:string,stage:Stage,items:number[]):QuestionActivity=>control(id,stage,'დაალაგე რიცხვები ზრდადობით: შეეხე ორ ბარათს ან გადაათრიე.',{type:'order',items,direction:'asc'},`${[...items].sort((a,b)=>a-b).join(' < ')}.`, 'g3Order');
const table=(id:string,stage:Stage,rows:string[][],answer:string,options:string[],skill:Grade3Skill):QuestionActivity=>control(id,stage,'შეავსე ცარიელი უჯრა: აირჩიე რიცხვი და შეეხე უჯრას.',{type:'table-pick',rows,options:options.map((text,i)=>({id:String(i),text})),answer:String(options.indexOf(answer))},`გამოტოვებული რიცხვია ${answer}.`,skill);
const digit=(id:string,stage:Stage):QuestionActivity=>control(id,stage,'შეეხე ასეულების ციფრს რიცხვში 374.',{type:'digit-tap',value:374,target:'hundreds'},'374-ში ასეულების ციფრია 3; მისი ღირებულებაა 300.','g3Place');
const build=(id:string,stage:Stage):QuestionActivity=>control(id,stage,'ააწყე 374 თანრიგების ბარათებით.',{type:'expanded-build',value:374,cards:[70,4,300]},'300 + 70 + 4 = 374.','g3Place');
const lab=(id:string,title:string,tool:ExploreTool):Activity=>explore(id,title,'შეეხე ბარათებს ან ღილაკებს და დააკვირდი შედეგს.',tool);
const col=(a:number,b:number,op:'add'|'subtract'):ExploreTool=>({tool:'g3-schedule-lab',mode:'column',a,b,op});
const align=(a:number,b:number,op:'add'|'subtract'):ExploreTool=>({tool:'g3-schedule-lab',mode:'align',a,b,op});
const mean:ExploreTool={tool:'g3-schedule-lab',mode:'mean'};
const parity:ExploreTool={tool:'g3-schedule-lab',mode:'parity'};
const words:ExploreTool={tool:'g3-schedule-lab',mode:'words'};
const chart:ExploreTool={tool:'g2-chart',target:47};
const digitLab:ExploreTool={tool:'digit-lab',numbers:[374,526]};
const line:ExploreTool={tool:'number-line',min:0,max:100,start:42};
const lineStory:ExploreTool={tool:'bar-model-lab',buildSegments:true,examples:[{story:'ბიბლიოთეკაში იყო 245 წიგნი; მოიტანეს კიდევ 132. რამდენი გახდა სულ?',a:245,b:132,missing:'whole'}]};
const table1=()=>table('guide-table','practice',[['+','20','40'],['130','150','❓']], '170',['160','170','180'],'g3Table');
type Spec={id:string;objective:string;warm:QuestionActivity;guided:QuestionActivity[];tools:Array<{title:string;tool:ExploreTool}|null>;checks:QuestionActivity[];next?:string};
const make=({id,objective,warm,guided,tools,checks,next}:Spec):Lesson=>{
 if(guided.length!==4||tools.length!==4||checks.length<4||checks.length>6)throw Error(`Invalid lesson ${id}`);
 return {...lesson(id,objective,[
  ...screen(1,welcome('გამარჯობა!','მოდი, ერთად ამოვხსნათ გამოწვევა.'),warm),
  ...[0,1,2,3].flatMap(i=>screen(i+2,...(tools[i]?[lab(`lab-${i}`,tools[i]!.title,tools[i]!.tool)]:[]),guided[i])),
  ...screen(6,...checks),
 ],Math.ceil(checks.length*.6),[]),minutes:20,screenCount:7,...(next?{nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}}:{})};
};
const t=(title:string,tool:ExploreTool)=>({title,tool});
export const g3FoundationScheduleLessons:Lesson[]=[
 make({id:'g3-u01-l1',objective:'ვარჩევ ლუწ და კენტ რიცხვებს და ვკითხულობ რიცხვებს 1000-მდე.',
 warm:c('warm','explore','რომელი რიცხვია ლუწი?',['235','486','719'],1,'486-ის ბოლო ციფრია 6; ის ლუწია.','g3Parity'),
 tools:[t('ლუწი და კენტი',parity),t('აირჩიე ლუწები',{tool:'g3-schedule-lab',mode:'select-even'}),null,t('რიცხვებისა და სიტყვების შეხამება',words)],
 guided:[sort('sort','practice'),c('pattern','practice','რა გვეხმარება ლუწი და კენტი რიცხვების გარჩევაში?',['ბოლო ციფრი','პირველი ციფრი','ციფრების რაოდენობა'],0,'ლუწ-კენტობას ბოლო ციფრი განსაზღვრავს.','g3Parity'),c('read','practice','როგორ იკითხება 374?',['სამას სამოცდათოთხმეტი','სამას ორმოცდაშვიდი','სამას ოთხმოცდაოთხი'],0,'374 = სამას სამოცდათოთხმეტი.','g3Words'),c('match','practice','რომელი რიცხვია „ხუთას ოცი“?',['502','520','250'],1,'ხუთასი და ოცი არის 520.','g3Words')],
 checks:[c('c1','check','რომელია ლუწი?',['591','724','305'],1,'724 ლუწია, რადგან ბოლო ციფრი 4-ია.','g3Parity'),c('c2','check','რომელია კენტი?',['860','938','467'],2,'467 კენტია, რადგან 7 კენტია.','g3Parity'),c('c3','check','როგორ იკითხება 809?',['რვაას ცხრა','რვაას ოთხმოცდაათი','რვაას ოთხმოცდაცხრა'],0,'809 არის რვაას ცხრა.','g3Words'),c('c4','check','რომელი რიცხვია „ას ოცდასამი“?',['123','132','213'],0,'ასი და ოცდასამი არის 123.','g3Words'),c('c5','check','1000 ლუწია თუ კენტი?',['ლუწი','კენტი'],0,'1000-ის ბოლო ციფრი 0-ია.','g3Parity')],next:'g3-u01-l2'}),
 make({id:'g3-u01-l2',objective:'ვკითხულობ თანრიგებს, ვადარებ და ვალაგებ რიცხვებს.',
 warm:c('warm','explore','374-ში რომელი ციფრია ასეულების ადგილზე?',['3','7','4'],0,'3 ასეული 300-ს ნიშნავს.','g3Place'),
 tools:[t('შეეხე ციფრს',digitLab),t('რიცხვის აწყობა',{tool:'expanded-lab',numbers:[374]}),t('შეადარე თანრიგები',digitLab),t('დალაგება',{tool:'guided-order',items:[374,347,704,407],direction:'asc'})],
 guided:[digit('digit','practice'),build('build','practice'),c('compare','practice','რომელია მეტი: 374 თუ 347?',['374','347','ტოლია'],0,'ასეულები ტოლია, 7 ათეული 4 ათეულზე მეტია.','g3Order'),order('order','practice',[374,347,704,407])],
 checks:[n('c1','check','რამდენია 526-ში ასეულების ციფრის ღირებულება?',500,'5 ასეული = 500.','g3Place'),c('c2','check','300 + 80 + 6 რომელია?',['386','368','836'],0,'300 + 80 + 6 = 386.','g3Place'),c('c3','check','რომელია უმცირესი?',['705','570','507'],2,'507 < 570 < 705.','g3Order'),order('c4','check',[412,124,241]),c('c5','check','შეადარე 639 და 639.',['<','>','='],2,'ორივე რიცხვი ერთნაირია.','g3Order')],next:'g3-u01-l3'}),
 make({id:'g3-u01-l3',objective:'ვპოულობ უდიდესსა და უმცირესს და ვადარებ ჯამებსა და სხვაობებს.',
 warm:c('warm','explore','რომელია უდიდესი?',['239','293','329'],2,'329-ს ყველაზე მეტი ასეული აქვს.','g3Order'),
 tools:[t('რიცხვების შედარება',{tool:'guided-order',items:[390,309,930],direction:'asc'}),null,null,null],
 guided:[c('extreme','practice','რომელია უმცირესი?',['641','614','461'],2,'461 უმცირესია.','g3Order'),c('sums','practice','რომელია მეტი: 120 + 40 თუ 110 + 30?',['პირველი','მეორე','ტოლია'],0,'160 მეტია 140-ზე.','g3CompareExpressions'),c('diff','practice','შეადარე 300 − 80 და 250 − 20.',['<','>','='],0,'220 ნაკლებია 230-ზე.','g3CompareExpressions'),c('result','practice','შეადარე 180 და 100 + 80.',['<','>','='],2,'100 + 80 = 180.','g3CompareExpressions')],
 checks:[c('c1','check','რომელია უდიდესი?',['453','435','534'],2,'534 უდიდესია.','g3Order'),c('c2','check','რომელია უმცირესი?',['621','612','216'],2,'216 უმცირესია.','g3Order'),c('c3','check','შეადარე 120 + 30 და 100 + 50.',['<','>','='],2,'ორივე ჯამი 150-ია.','g3CompareExpressions'),c('c4','check','შეადარე 400 − 50 და 300 − 20.',['<','>','='],1,'350 მეტია 280-ზე.','g3CompareExpressions'),c('c5','check','შეადარე 200 და 250 − 30.',['<','>','='],0,'200 ნაკლებია 220-ზე.','g3CompareExpressions')],next:'g3-u01-l4'}),
 make({id:'g3-u01-l4',objective:'ვცნობ რომაულ ციფრებს და ვავსებ ასეულის ცხრილს.',
 warm:c('warm','explore','რომელი მნიშვნელობა აქვს X-ს?',['1','5','10'],2,'X = 10.','g3Roman'),
 tools:[t('რომაული სიმბოლოები',{tool:'g2-roman-lab'}),t('სიმბოლო და მნიშვნელობა',{tool:'g2-roman-lab'}),t('ასეულის ცხრილი',chart),null],
 guided:[c('roman','practice','რას ნიშნავს L?',['10','50','5'],1,'L = 50.','g3Roman'),c('match','practice','რომელია 15 რომაული ციფრებით?',['XV','XI','IV'],0,'X + V = 10 + 5 = 15.','g3Roman'),n('chart','practice','ასეულის ცხრილში 47-ის ქვემოთ რომელი რიცხვია?',57,'ერთი მწკრივით ქვემოთ 10 ემატება: 47 + 10 = 57.','g3Chart'),table('table','practice',[['31','32','33'],['41','❓','43'],['51','52','53']],'42',['41','42','44'],'g3Chart')],
 checks:[c('c1','check','V ნიშნავს:',['1','5','10'],1,'V = 5.','g3Roman'),c('c2','check','რომელია 12?',['XII','IX','XL'],0,'XII = 10 + 1 + 1 = 12.','g3Roman'),n('c3','check','ცხრილში 28-ის მარჯვნივ რა რიცხვია?',29,'მარჯვნივ 1 ემატება.','g3Chart'),table('c4','check',[['13','14','15'],['23','❓','25'],['33','34','35']],'24',['24','26','34'],'g3Chart')],next:'g3-u02-l1'}),
 make({id:'g3-u02-l1',objective:'ვიყენებ მოქმედებებს და ვპოულობ მიმდევრულ რიცხვებს.',
 warm:c('warm','explore','რომელი რიცხვი აკლია: 36, 37, __, 39?',['35','38','40'],1,'37-ის შემდეგ 38 მოდის.','g3Consecutive'),
 tools:[null,t('მიმდევრობა',{tool:'pattern-lab',patterns:[{start:21,step:1,count:6,holes:[2,4]}]}),t('რიცხვითი ღერძი',line),null],
 guided:[n('operations','practice','8 + 7 = ?',15,'8 + 7 = 15.','g3Operations'),n('gap','practice','რომელი აკლია: 51, 52, __, 54?',53,'52-ის შემდეგ 53 მოდის.','g3Consecutive'),n('before','practice','რა რიცხვი მოდის 70-ის უშუალოდ წინ?',69,'70 − 1 = 69.','g3Consecutive'),c('puzzle','practice','რომელი რიცხვები მოდის ერთმანეთის შემდეგ?',['42, 43, 44','42, 44, 46','42, 45, 48'],0,'ყოველ ნაბიჯზე ერთით იზრდება.','g3Consecutive')],
 checks:[n('c1','check','9 + 6 = ?',15,'9 + 6 = 15.','g3Operations'),n('c6','check','14 − 6 = ?',8,'14 − 6 = 8.','g3SubOperations'),n('c2','check','რიცხვი 83-ის შემდეგ არის:',84,'83 + 1 = 84.','g3Consecutive'),n('c3','check','რიცხვი 90-ის წინ არის:',89,'90 − 1 = 89.','g3Consecutive'),n('c4','check','შეავსე: 68, __, 70.',69,'68-სა და 70-ს შორის 69-ია.','g3Consecutive'),c('c5','check','რომელი სამეულია მიმდევრული?',['89, 90, 91','89, 91, 93','89, 92, 94'],0,'რიცხვები ერთით იზრდება.','g3Consecutive')],next:'g3-u02-l2'}),
 make({id:'g3-u02-l2',objective:'ვპოულობ საშუალო არითმეტიკულს და ვარჩევ ლუწ და კენტ რაოდენობებს.',
 warm:c('warm','explore','რომელი რაოდენობაა ლუწი?',['●●●','●●●●','●●●●●'],1,'ოთხი საგანი ორ წყვილად იყოფა.','g3Parity'),
 tools:[t('საგნების გათანაბრება',mean),t('თანაბარი განაწილება',mean),t('ლუწი და კენტი',parity),t('თანაბარი ჯგუფები',mean)],
 guided:[n('mean','practice','ჯგუფებშია 2, 4 და 6 საგანი. რამდენია საშუალო?',4,'(2 + 4 + 6) ÷ 3 = 4.','g3Mean'),n('share','practice','სულ 18 საგანი 3 ჯგუფზე თანაბრად ნაწილდება. რამდენია თითო ჯგუფში?',6,'18 ÷ 3 = 6.','g3Mean'),c('even','practice','რომელია კენტი რაოდენობა?',['8','10','11'],2,'11-ს დაწყვილებისას ერთი რჩება.','g3Parity'),c('apply','practice','2, 4 და 6-ის საშუალო ლუწია თუ კენტი?',['ლუწი','კენტი'],0,'საშუალოა 4, ის ლუწია.','g3Mean')],
 checks:[n('c1','check','იპოვე 3, 5 და 7-ის საშუალო.',5,'(3 + 5 + 7) ÷ 3 = 5.','g3Mean'),n('c2','check','იპოვე 4 და 8-ის საშუალო.',6,'(4 + 8) ÷ 2 = 6.','g3Mean'),c('c3','check','რომელი რაოდენობაა კენტი?',['12','15','18'],1,'15-ის ბოლო ციფრი 5-ია.','g3Parity'),c('c4','check','რომელი რაოდენობაა ლუწი?',['23','25','28'],2,'28-ის ბოლო ციფრი 8-ია.','g3Parity')],next:'g3-u02-l3'}),
 make({id:'g3-u02-l3',objective:'ვახარისხებ ლუწ და კენტ რიცხვებს და ვადარებ მათ.',
 warm:c('warm','explore','რომელი რიცხვია კენტი?',['128','317','640'],1,'317-ის ბოლო ციფრი კენტია.','g3SortParity'),
 tools:[t('დაახარისხე ბარათები',parity),t('ბოლო ციფრის მინიშნება',parity),null,t('დაალაგე ბარათები',{tool:'guided-order',items:[315,135,513],direction:'asc'})],
 guided:[sort('sort','practice'),c('last','practice','ბოლო ციფრი რას გვეუბნება რიცხვზე?',['ლუწია თუ კენტი','რამდენი ასეულია','რამდენი ციფრია'],0,'ლუწ-კენტობას ბოლო ციფრი განსაზღვრავს.','g3SortParity'),c('compare','practice','რომელია მეტი?',['479','497'],1,'ასეულები ტოლია; 9 ათეული 7 ათეულზე მეტია.','g3Order'),order('order','practice',[315,135,513])],
 checks:[sort('c1','check'),c('c2','check','რომელია ლუწი?',['731','802','985'],1,'802 ლუწია.','g3SortParity'),c('c3','check','რომელია მეტი?',['438','483'],1,'483 მეტია.','g3Order'),order('c4','check',[970,709,790]),c('c5','check','შეადარე 641 და 641.',['<','>','='],2,'რიცხვები ტოლია.','g3Order')],next:'g3-u03-l1'}),
 make({id:'g3-u03-l1',objective:'ვკრებ და ვაკლებ ასეულებსა და ათასეულებს.',
 warm:c('warm','explore','4700-ში რომელი ციფრია ათასეულების ადგილზე?',['4','7','0'],0,'4 ათასეულია 4000.','g3HundredsThousands'),
 tools:[t('ასეულების ჯგუფები',{tool:'hundred-lab',start:200,groups:5}),null,null,null],
 guided:[n('add-h','practice','300 + 200 = ?',500,'3 ასეული + 2 ასეული = 5 ასეული.','g3HundredsThousands'),n('sub-h','practice','800 − 300 = ?',500,'8 ასეულს 3 ასეული გამოაკელი.','g3HundredsThousands'),n('add-th','practice','4000 + 2000 = ?',6000,'4 ათასეული + 2 ათასეული = 6 ათასეული.','g3HundredsThousands'),n('sub-th','practice','9000 − 4000 = ?',5000,'9 ათასეულს 4 ათასეული გამოაკელი.','g3HundredsThousands')],
 checks:[n('c1','check','500 + 300 = ?',800,'5 ასეული + 3 ასეული = 8 ასეული.','g3HundredsThousands'),n('c2','check','700 − 200 = ?',500,'7 ასეულს 2 ასეული გამოაკელი.','g3HundredsThousands'),n('c3','check','2000 + 5000 = ?',7000,'2 + 5 = 7 ათასეული.','g3HundredsThousands'),n('c4','check','8000 − 3000 = ?',5000,'8 − 3 = 5 ათასეული.','g3HundredsThousands'),n('c5','check','600 + 400 = ?',1000,'10 ასეული 1000-ს უდრის.','g3HundredsThousands')],next:'g3-u03-l2'}),
 make({id:'g3-u03-l2',objective:'ვკრებ და ვაკლებ სამნიშნა რიცხვებს გადაჯგუფებით და მის გარეშე.',
 warm:c('warm','explore','დაახლოებით რას უდრის 243 + 126?',['370-სთან ახლოს','100-სთან ახლოს','900-სთან ახლოს'],0,'243 + 126 = 369, რომელიც 370-თან ახლოსაა.','g3ThreeAdd'),
 tools:[t('შეკრება გადაჯგუფების გარეშე',col(243,126,'add')),t('შეკრება გადაჯგუფებით',col(278,146,'add')),t('გამოკლება დაშლის გარეშე',col(675,243,'subtract')),t('გამოკლება დაშლით',col(532,178,'subtract'))],
 guided:[n('plain-add','practice','243 + 126 = ?',369,'ერთეულები, ათეულები და ასეულები შეკრიბე.','g3ThreeAdd'),n('carry','practice','278 + 146 = ?',424,'8 + 6 = 14: 4 ერთეული და 1 ათეული.','g3ThreeAdd'),n('plain-sub','practice','675 − 243 = ?',432,'თითოეული თანრიგი ცალ-ცალკე გამოაკელი.','g3ThreeSub'),n('borrow','practice','532 − 178 = ?',354,'დაშალე საჭირო თანრიგი და გამოაკელი.','g3ThreeSub')],
 checks:[n('c1','check','315 + 124 = ?',439,'315 + 124 = 439.','g3ThreeAdd'),n('c2','check','267 + 158 = ?',425,'267 + 158 = 425.','g3ThreeAdd'),n('c3','check','864 − 321 = ?',543,'864 − 321 = 543.','g3ThreeSub'),n('c4','check','604 − 278 = ?',326,'604 − 278 = 326.','g3ThreeSub'),n('c5','check','469 + 235 = ?',704,'469 + 235 = 704.','g3ThreeAdd')],next:'g3-u03-l3'}),
 make({id:'g3-u03-l3',objective:'ვასწორებ თანრიგებს და სვეტად ვკრებ და ვაკლებ ოთხნიშნა რიცხვებს.',
 warm:c('warm','explore','რიცხვში 3745 რომელი ციფრია ათასეულების ადგილზე?',['3','7','4','5'],0,'3745 = 3 ათასეული + 7 ასეული + 4 ათეული + 5 ერთეული.','g3FourAdd'),
 tools:[t('გაასწორე შეკრება',align(3745,1263,'add')),t('შეკრება სვეტად',col(3745,1263,'add')),t('გაასწორე გამოკლება',align(5421,2178,'subtract')),t('გამოკლება სვეტად',col(5421,2178,'subtract'))],
 guided:[n('align-add','practice','3745 + 1263 = ?',5008,'ერთეულები ერთეულების ქვეშ; თითოეული თანრიგი შეკრიბე.','g3FourAdd'),n('add','practice','2478 + 1364 = ?',3842,'ერთეულებიდან დაიწყე და საჭირო ათეული გადაიტანე.','g3FourAdd'),n('align-sub','practice','5632 − 2411 = ?',3221,'თანრიგები სწორად გაასწორე.','g3FourSub'),n('sub','practice','5421 − 2178 = ?',3243,'საჭიროებისას დაშალე უფრო მაღალი თანრიგი.','g3FourSub')],
 checks:[n('c1','check','2345 + 1234 = ?',3579,'2345 + 1234 = 3579.','g3FourAdd'),n('c2','check','2678 + 1456 = ?',4134,'2678 + 1456 = 4134.','g3FourAdd'),n('c3','check','7654 − 3210 = ?',4444,'7654 − 3210 = 4444.','g3FourSub'),n('c4','check','6204 − 2785 = ?',3419,'6204 − 2785 = 3419.','g3FourSub')],next:'g3-u03-l4'}),
 make({id:'g3-u03-l4',objective:'ვავსებ არითმეტიკულ ცხრილებს და ვამოწმებ ტოლობებს.',
 warm:table('warm','explore',[['+','10'],['20','❓']],'30',['20','30','40'],'g3Table'),
 tools:[null,t('შეავსე ცხრილი',{tool:'g3-schedule-lab',mode:'table'}),null,null],
 guided:[c('read-table','practice','შეკრების ცხრილში 130-ის მწკრივისა და 40-ის სვეტის უჯრისთვის რომელი რიცხვები გჭირდება?',['130 და 40','130 და 20','40 და 20'],0,'უჯრისთვის მის მწკრივსა და სვეტს ვკითხულობთ.','g3Table'),table1(),c('truth','practice','ჭეშმარიტია 240 + 30 = 270?',['ჭეშმარიტია','მცდარია'],0,'240 + 30 = 270.','g3Equality'),n('make-true','practice','350 − ? = 200',150,'350 − 150 = 200.','g3Equality')],
 checks:[table('c1','check',[['+','30'],['120','❓']],'150',['140','150','160'],'g3Table'),table('c2','check',[['−','20'],['180','❓']],'160',['150','160','170'],'g3Table'),c('c3','check','შეამოწმე: 320 − 40 = 290.',['ჭეშმარიტია','მცდარია'],1,'320 − 40 = 280, ამიტომ ტოლობა მცდარია.','g3Equality'),n('c4','check','260 + ? = 400',140,'400 − 260 = 140.','g3Equality')],next:'g3-u03-l5'}),
 make({id:'g3-u03-l5',objective:'ვიგებ ტექსტურ ამოცანას, ვირჩევ მოქმედებას და ვამოწმებ პასუხს.',
 warm:c('warm','explore','ბიბლიოთეკაში 245 წიგნი იყო და კიდევ 132 მოიტანეს. რას ვეძებთ?',['სულ რამდენი წიგნია','რამდენი გაიტანეს','წიგნის ფასს'],0,'კითხვა სულ წიგნების რაოდენობას ეხება.','g3WordProblems'),
 tools:[null,null,t('ამოცანის მოდელი',lineStory),t('გაანგარიშება',col(245,132,'add'))],
 guided:[c('known','practice','ბიბლიოთეკაში იყო 245 წიგნი, მოიტანეს 132. რომელი რიცხვებია ცნობილი?',['245 და 132','მხოლოდ 245','მხოლოდ პასუხი'],0,'საწყისი და დამატებული რაოდენობები ცნობილია.','g3WordProblems'),c('operation','practice','რიცხვები უნდა შევკრიბოთ თუ გამოვაკლოთ, თუ წიგნები დაამატეს?',['შევკრიბოთ','გამოვაკლოთ'],0,'დამატებული წიგნები არსებულს ემატება.','g3WordProblems'),n('model','practice','245 წიგნს დაემატა 132. რამდენია სულ?',377,'245 + 132 = 377.','g3WordProblems'),n('calculate','practice','საწყობში 520 ყუთი იყო; გაიტანეს 130. რამდენი დარჩა?',390,'520 − 130 = 390; დარჩენილი საწყისზე ნაკლებია.','g3WordProblems')],
 checks:[bank('c1','g3WordProblems','g3-schedule-story-add',510,'check'),bank('c2','g3WordProblems','g3-schedule-story-sub',511,'check'),bank('c3','g3WordProblems','g3-schedule-story-add',512,'check'),bank('c4','g3WordProblems','g3-schedule-story-sub',513,'check')],next:'g3-u03-l6'}),
 make({id:'g3-u03-l6',objective:'ვპოულობ უცნობ შესაკრებს, საკლებსა და მაკლებს და ვამოწმებ პასუხს.',
 warm:c('warm','explore','იპოვე გამოტოვებული რიცხვი: 20 + ? = 50.',['20','30','40'],1,'20 + 30 = 50.','g3UnknownAdd'),
 tools:[t('ნაწილი და მთელი',{tool:'bar-model-lab',examples:[{story:'მთელი 50-ია, ერთი ნაწილი 20. იპოვე მეორე.',a:20,b:30,missing:'b'}]}),null,null,t('შეუსაბამე პასუხი',{tool:'g3-schedule-lab',mode:'equations'})],
 guided:[n('addend','practice','? + 120 = 350',230,'350 − 120 = 230.','g3UnknownAdd'),n('minuend','practice','? − 120 = 230',350,'230 + 120 = 350.','g3UnknownSub'),n('subtrahend','practice','350 − ? = 120',230,'350 − 120 = 230.','g3UnknownSub'),c('verify','practice','რომელი პასუხი ამოწმებს ? − 30 = 50?',['80, რადგან 80 − 30 = 50','20, რადგან 20 − 30 = 50','50, რადგან 50 − 30 = 50'],0,'80 − 30 = 50.','g3UnknownSub')],
 checks:[n('c1','check','? + 140 = 380',240,'380 − 140 = 240.','g3UnknownAdd'),n('c2','check','230 + ? = 470',240,'470 − 230 = 240.','g3UnknownAdd'),n('c3','check','? − 150 = 240',390,'240 + 150 = 390.','g3UnknownSub'),n('c4','check','500 − ? = 320',180,'500 − 320 = 180.','g3UnknownSub'),n('c5','check','? − 200 = 400',600,'400 + 200 = 600.','g3UnknownSub')],next:'g3-u03-l7'}),
];
