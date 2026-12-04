import {choice, explore, lesson, numeric} from './g1-foundation-helpers';
import {screen} from './g1-counting-helpers';
import {g2Bank} from './g2-helpers';
import type {Activity, Lesson, QuestionActivity} from '../types';
import type {Grade2Skill} from '../grade2Foundations';

const bank:Partial<Record<Grade2Skill,[string,string]>>={
 g2TableData:['g2-u10-01','g2-u10-02'],g2Tallies:['g2-u10-07','g2-u10-08'],g2CollectData:['g2-u10-13','g2-u10-14'],
 g2Pictogram:['g2-u10-19','g2-u10-20'],g2Bars:['g2-u10-25','g2-u10-26'],g2DotPlots:['g2-u10-31','g2-u10-32'],
 g2Likelihood:['g2-u10-37','g2-u10-38'],g2Possible:['g2-u10-43','g2-u10-44'],g2ChanceChange:['g2-u10-49','g2-u10-50'],
 g2Meters:['g2-u11-01','g2-u11-02'],g2LengthUnits:['g2-u11-07','g2-u11-08'],g2WeightUnits:['g2-u11-13','g2-u11-14'],
 g2Temperature:['g2-u11-19','g2-u11-21'],g2SolidFlat:['g2-u11-25','g2-u11-26'],g2Perimeter:['g2-u11-31','g2-u11-32'],g2SideCount:['g2-u11-37','g2-u11-38'],g2AngleCount:['g2-u11-43','g2-u11-44'],
 g2ShapeGroups:['g2-u11-49','g2-u11-50'],g2InsideOutside:['g2-u11-55','g2-u11-57'],g2EqualShapes:['g2-u11-63','g2-u11-64'],g2Symmetry:['g2-u11-71','g2-u11-72'],
 g2Tetri:['g2-u12-01','g2-u12-04'],g2MoneyCount:['g2-u12-07','g2-u12-09'],g2FewestCoins:['g2-u12-13','g2-u12-14'],
 g2EqualMoney:['g2-u12-19','g2-u12-24'],g2MoneyOperations:['g2-u12-25','g2-u12-28'],g2MoneyCompare:['g2-u12-31','g2-u12-33'],g2Funds:['g2-u12-37','g2-u12-38'],
};
const ask=(skill:Grade2Skill,i:0|1,id:string,stage:'practice'|'check'='practice')=>{const t=bank[skill];if(!t)throw Error(`Missing template: ${skill}`);return g2Bank(id,skill,t[i],stage==='practice'?410:510,stage)};
const checks=(...skills:Grade2Skill[])=>skills.flatMap((s,i)=>[ask(s,0,`c${i}a`,'check'),ask(s,1,`c${i}b`,'check')]);
const d=(id:string,title:string,prompt:string,mode:Extract<import('../types').ExploreTool,{tool:'g2-data-geometry'}>['mode'])=>explore(id,title,prompt,{tool:'g2-data-geometry',mode});
const start=(title:string,objective:string)=>explore('welcome',title,objective,{tool:'g2-data-geometry',mode:'table'});
const sampleTallies:QuestionActivity={...numeric('tally-table','check','ცხრილში ვაშლის მწკრივისთვის რა რაოდენობა უნდა ჩაიწეროს?',7,'ერთი ხუთეული და ორი ნიშანი: 5 + 2 = 7.',['ჯერ სრული ხუთეული დაითვალე.']),skill:'g2Tallies',visual:{type:'g2-tally-table',rows:[{label:'ვაშლი',count:7},{label:'მსხალი',count:3}]}};
const pictureCheck:QuestionActivity={...numeric('picture-check','check','რამდენ წიგნს აღნიშნავს ზღაპრების მწკრივი?',6,'სამი ვარსკვლავი, თითო ორი წიგნი: 3 × 2 = 6.',['ნახე გასაღები და დაითვალე ვარსკვლავები.']),skill:'g2Pictogram',visual:{type:'g2-data-chart',variant:'pictogram',labels:['ზღაპრები','სხვა'],counts:[3,2],scale:2}};
const barCheck:QuestionActivity={...choice('bar-check','check','რომელ ხილს აქვს ყველაზე მაღალი სვეტი?',['ვაშლი','მსხალი','ბანანი'],2,'ბანანის სვეტი 4-მდე აღწევს და ყველაზე მაღალია.',['შეადარე სვეტების სიმაღლე.']),skill:'g2Bars',visual:{type:'g2-data-chart',variant:'bars',labels:['ვაშლი','მსხალი','ბანანი'],counts:[3,2,4]}};
const dotCheck:QuestionActivity={...numeric('dot-check','check','რამდენმა მოსწავლემ მიიღო 2 ქულა?',4,'2 ქულის ზემოთ ოთხი წერტილია.',['დაითვალე წერტილები 2-ის ზემოთ.']),skill:'g2DotPlots',visual:{type:'g2-data-chart',variant:'dots',labels:['1 ქულა','2 ქულა','3 ქულა'],counts:[2,4,1]}};
const temperatureCheck:QuestionActivity={...numeric('thermometer-check','check','რა ტემპერატურას აჩვენებს თერმომეტრი?',12,'სვეტის ბოლო 10-ის შემდეგ პირველ მცირე დანაყოფზეა: 12°C.',['თითო მცირე დანაყოფი 2°C-ია.']),skill:'g2Temperature',visual:{type:'g2-thermometer',value:12}};
const orderLengths:QuestionActivity={id:'length-order',kind:'question',stage:'practice',prompt:'დაალაგე საგნების სიგრძეები ზრდადობით, სანტიმეტრებში.',response:{type:'order',items:[8,5,12],direction:'asc'},explanation:'5 სმ < 8 სმ < 12 სმ.',hints:['დაიწყე უმცირესი სიგრძით.'],skill:'g2LengthUnits'};
const shapesSort:QuestionActivity={id:'sort-shapes-check',kind:'question',stage:'check',prompt:'დაახარისხე ფიგურები გვერდების რაოდენობით: შეეხე ბარათს და ჯგუფს ან გადაათრიე.',response:{type:'number-bins',items:['△ სამკუთხედი','□ კვადრატი','▱ მართკუთხედი'],bins:['3 გვერდი','4 გვერდი'],answers:[0,1,1]},explanation:'სამკუთხედს 3 გვერდი აქვს, კვადრატსა და მართკუთხედს — 4.',hints:['ყოველი გვერდი ერთხელ დაითვალე.'],skill:'g2ShapeGroups'};
const half={width:4,height:3,cells:[{x:0,y:0},{x:1,y:1},{x:0,y:2}]};
const symmetryFill:QuestionActivity={id:'mirror-check',kind:'question',stage:'check',prompt:'შეავსე ფიგურის მეორე მხარე სიმეტრიულად.',response:{type:'symmetry-fill',picture:half,line:{axis:'vertical',at:3}},explanation:'თითო უჯრა აისახება ხაზის მეორე მხარეს იმავე მანძილზე.',hints:['შეადარე თითოეული მწკრივის ორი მხარე.'],skill:'g2Symmetry'};
const build=(id:string,skill:Grade2Skill,target:number,fewest:boolean):QuestionActivity=>({id,kind:'question',stage:'check',prompt:fewest?`შეადგინე ${target} თეთრი უმცირესი რაოდენობის მონეტებით.`:`შეადგინე ${target} თეთრი ნებისმიერი სწორი კომბინაციით.`,response:{type:'money-build',target,tray:[1,2,5,10,20,50],fewest},explanation:fewest?'30 თეთრი ორი მონეტით შეგვიძლია: 20 და 10.':'მაგალითად, 20 და 10 თეთრი ერთად 30 თეთრია; სხვა სწორი გზებიც მიიღება.',hints:['შეკრიბე შერჩეული მონეტების ღირებულებები.'],skill});
const make=(id:string,objective:string,activities:Activity[],count:number,next?:string):Lesson=>({...lesson(id,objective,activities,Math.ceil(count*.6),[]),minutes:20,screenCount:7,...(next?{nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}}:{})});
const moneyTray=[1,2,5,10,20,50];
export const g2DataMeasureMoneyLessons:Lesson[]=[
 make('g2-u10-l1','ვაგროვებ მონაცემებს და ვკითხულობ ცხრილსა და აღრიცხვის ნიშნებს.',[
  ...screen(1,start('მონაცემების შეგროვება','რომელი ხილი აირჩიეს ყველაზე მეტჯერ? შეეხე ცხრილს.')),
  ...screen(2,d('survey','ჩავატაროთ გამოკითხვა','თითოეული დაჭერა ერთი პასუხია.','survey')),
  ...screen(3,d('table','მონაცემების ცხრილი','აირჩიე მწკრივი და მოძებნე რაოდენობა.','table'),ask('g2TableData',0,'table-q')),
  ...screen(4,d('tally','აღრიცხვის ნიშნები','დაამატე ნიშნები და დააკვირდი ხუთეულს.','tally'),ask('g2Tallies',0,'tally-q')),
  ...screen(5,d('tally-table-lab','ნიშნებიდან ცხრილამდე','დაითვალე ნიშნები და შეავსე ცხრილი.','tally-table'),ask('g2CollectData',0,'survey-q')),
  ...screen(6,...checks('g2TableData','g2Tallies','g2CollectData').filter(q=>q.id!=='c0b'),sampleTallies),
 ],6,'g2-u10-l2'),
 make('g2-u10-l2','ვკითხულობ პიქტოგრამას, სვეტოვან და წერტილოვან დიაგრამებს.',[
  ...screen(1,d('welcome','პიქტოგრამა','დააკვირდი სიმბოლოებს და იპოვე მეტი.','pictogram')),
  ...screen(2,d('picture','პიქტოგრამის გასაღები','ერთი სიმბოლო ორ წიგნს ნიშნავს.','pictogram'),ask('g2Pictogram',0,'picture-q')),
  ...screen(3,d('build-bars','სვეტოვანი დიაგრამის აგება','სვეტები ცხრილის მიხედვით ააგე.','bars')),
  ...screen(4,d('read-bars','წაიკითხე სვეტები','შეადარე დიაგრამის სიმაღლეები.','bars'),ask('g2Bars',0,'bars-q')),
  ...screen(5,d('dots','წერტილოვანი დიაგრამა','დაითვალე თითოეული რიცხვის ზემოთ მოთავსებული წერტილები.','dots'),ask('g2DotPlots',0,'dots-q')),
  ...screen(6,...checks('g2Pictogram','g2Bars','g2DotPlots').filter(q=>!['c0a','c1a','c2a'].includes(q.id)),pictureCheck,barCheck,dotCheck),
 ],6,'g2-u10-l3'),
 make('g2-u10-l3','ვარჩევ შესაძლებელ და შეუძლებელ მოვლენებს და ვადარებ შანსებს.',[
  ...screen(1,d('welcome','ფერადი ბურთები','რომელი ფერის ამოღება შეიძლება?','chance')),
  ...screen(2,ask('g2Possible',0,'possible-q'),ask('g2Possible',1,'impossible-q')),
  ...screen(3,d('compare-chances','შანსების შედარება','შეადარე ფერების რაოდენობები.','chance'),ask('g2Likelihood',0,'likely-q')),
  ...screen(4,ask('g2Likelihood',1,'equally-q'),ask('g2ChanceChange',0,'change-q')),
  ...screen(5,d('prediction','რა შეიძლება მოხდეს?','მოსალოდნელი არ ნიშნავს გარანტირებულს.','chance'),ask('g2ChanceChange',1,'prediction-q')),
  ...screen(6,...checks('g2Likelihood','g2Possible','g2ChanceChange')),
 ],6,'g2-u10-l4'),
 make('g2-u11-l1','ვზომავ სიგრძეს და ვარჩევ სიგრძისა და წონის ერთეულებს.',[
  ...screen(1,explore('welcome','გრძელი თუ მოკლე?','ერთ დასაწყისთან მიიტანე ფანქარი და ცარცი.',{tool:'length-lab',pairs:[{label:'ფანქარი და ცარცი',a:{kind:'pencil',cm:8},b:{kind:'crayon',cm:5}}]})),
  ...screen(2,explore('ruler','სანტიმეტრი','მოათავსე სახაზავის ნული საგნის დასაწყისთან.',{tool:'ruler-lab',objects:[{label:'ფანქარი',object:{kind:'pencil',cm:8}}]}),ask('g2LengthUnits',0,'cm-q')),
  ...screen(3,explore('metre','მეტრი','ნახე, რომ 1 მეტრი 100 სანტიმეტრია.',{tool:'metre-lab',items:[{label:'კარი',cm:200},{label:'ფანქარი',cm:15}],demoCm:[100,200]}),ask('g2Meters',0,'metre-q')),
  ...screen(4,explore('lengths','შეადარე სიგრძეები','მიიტანე საგნები ერთ დასაწყისთან.',{tool:'length-lab',pairs:[{label:'8 სმ და 5 სმ',a:{kind:'pencil',cm:8},b:{kind:'crayon',cm:5}}]}),orderLengths),
  ...screen(5,explore('weight','სასწორი','შეადარე სასწორზე დადებული წონები.',{tool:'balance-lab',weights:[1,1,2,2],unit:'კგ'}),ask('g2WeightUnits',0,'weight-q')),
  ...screen(6,...checks('g2Meters','g2LengthUnits','g2WeightUnits')),
 ],6,'g2-u11-l2'),
 make('g2-u11-l2','ვკითხულობ ტემპერატურას და ვარჩევ ბრტყელ და სივრცულ ფიგურებს.',[
  ...screen(1,explore('welcome','ნაცნობი ფორმები','შეეხე ნაცნობ ფიგურას.',{tool:'flat-lab',shapes:[{kind:'circle'},{kind:'triangle'},{kind:'square'}]})),
  ...screen(2,d('thermo','თერმომეტრი','შეეხე თერმომეტრს და წაიკითხე სკალა.','thermometer')),
  ...screen(3,d('compare-temperature','თბილი და ცივი','შეადარე ორი ტემპერატურა.','thermometer'),ask('g2Temperature',0,'temperature-q')),
  ...screen(4,explore('flat','ბრტყელი ფიგურები','შეეხე გვერდებსა და კუთხეებს.',{tool:'flat-lab',shapes:[{kind:'circle'},{kind:'triangle'},{kind:'square'},{kind:'rectangle'}]})),
  ...screen(5,explore('solid','სივრცული ფორმები','შეეხე მოცულობით ფიგურას და დააკვირდი.',{tool:'solid-shapes'}),ask('g2SolidFlat',1,'solid-q')),
  ...screen(6,...checks('g2Temperature','g2SolidFlat').filter(q=>q.id!=='c0a'),temperatureCheck),
 ],4,'g2-u11-l3'),
 make('g2-u11-l3','ვითვლი გვერდებსა და კუთხეებს და ვპოულობ პერიმეტრს.',[
  ...screen(1,explore('welcome','დათვალე გვერდები','აირჩიე ფიგურა და შეეხე გვერდებს.',{tool:'shape-detective',mode:'side'})),
  ...screen(2,explore('sides','გვერდები','თითოეული გვერდი ერთხელ მონიშნე.',{tool:'shape-detective',mode:'side'}),ask('g2SideCount',0,'side-q')),
  ...screen(3,explore('corners','კუთხეები','მონიშნე კუთხეები, სადაც გვერდები ერთმანეთს ხვდება.',{tool:'shape-detective',mode:'corner'}),ask('g2AngleCount',0,'angle-q')),
  ...screen(4,d('perimeter','გარშემო შემოვლა','პერიმეტრი საზღვრის მთლიანი სიგრძეა და არა შიდა ფართობი.','perimeter')),
  ...screen(5,d('add-sides','შეკრიბე გვერდები','მონიშნე ყოველი გვერდი და დააკვირდი ჯამს.','perimeter'),ask('g2Perimeter',1,'perimeter-q')),
  ...screen(6,...checks('g2Perimeter','g2SideCount','g2AngleCount')),
 ],6,'g2-u11-l4'),
 make('g2-u11-l4','ვაჯგუფებ ფიგურებს და ვარჩევ შიგნით და გარეთ მდებარე საგნებს.',[
  ...screen(1,d('welcome','საზღვარი','რომელი საგანია წრის შიგნით?','inside')),
  ...screen(2,d('inside','შიგნით თუ გარეთ?','აირჩიე საგანი და შეადარე საზღვარს.','inside'),ask('g2InsideOutside',1,'inside-q')),
  ...screen(3,explore('groups','დაახარისხე ფორმები','დააკვირდი გვერდებს და დაახარისხე.',{tool:'foundation-shape-sort'}),ask('g2ShapeGroups',0,'group-q')),
  ...screen(4,ask('g2ShapeGroups',1,'rule-q'),ask('g2ShapeGroups',0,'rule2-q')),
  ...screen(5,d('boundary','საზღვარი და ჯგუფები','შეამოწმე, რომელ მხარესაა საგანი.','inside')),
  ...screen(6,...checks('g2ShapeGroups','g2InsideOutside'),shapesSort),
 ],5,'g2-u11-l5'),
 make('g2-u11-l5','ვადარებ ტოლ ფიგურებს და ვიკვლევ სიმეტრიას.',[
  ...screen(1,explore('welcome','ფორმა და ზომა','მოაბრუნე ფორმა და შეადარე.',{tool:'g2-data-geometry',mode:'equal-shapes'})),
  ...screen(2,explore('equal-figures','ტოლი ფორმები','მოაბრუნე ფორმა და შეადარე მისი ფორმა და ზომა.',{tool:'g2-data-geometry',mode:'equal-shapes'}),ask('g2EqualShapes',1,'turn-q'),ask('g2EqualShapes',0,'equal-q')),
  ...screen(3,explore('mirror','სიმეტრიის ხაზი','შეადარე ხაზის ორივე მხარე.',{tool:'mirror-lab',pictures:[{width:4,height:3,cells:[{x:0,y:0},{x:3,y:0},{x:1,y:1},{x:2,y:1},{x:0,y:2},{x:3,y:2}]}]})),
  ...screen(4,explore('complete','შეავსე სარკულად','შეავსე მეორე ნახევარი იმავე მანძილზე.',{tool:'symmetry-lab',pictures:[half],line:{axis:'vertical',at:3}})),
  ...screen(5,explore('symmetry-sort','რომელია სიმეტრიული?','შეადარე ბადის ორივე მხარე.',{tool:'symmetry-sort'}),ask('g2Symmetry',0,'axis-q')),
  ...screen(6,...checks('g2EqualShapes','g2Symmetry'),symmetryFill),
 ],5,'g2-u12-l1'),
 make('g2-u12-l1','ვცნობ მონეტების ღირებულებებს, ვითვლი თანხას და ვარჩევ უმცირეს რაოდენობას.',[
  ...screen(1,explore('welcome','ქართული მონეტები','შეეხე მონეტას და წაიკითხე მისი ღირებულება.',{tool:'money-lab',tray:moneyTray})),
  ...screen(2,explore('coin-values','მონეტის ღირებულება','დაამატე სხვადასხვა მონეტა და დააკვირდი მათ ღირებულებებს.',{tool:'money-lab',tray:moneyTray}),ask('g2Tetri',0,'value-q')),
  ...screen(3,explore('count-money','დაითვალე თანხა','დაამატე მონეტები და წაიკითხე ჯამი.',{tool:'coin-collection'}),ask('g2MoneyCount',0,'count-q')),
  ...screen(4,explore('make-money','შეადგინე 30 თეთრი','დაამატე მონეტები და სცადე სხვადასხვა გზა.',{tool:'money-lab',tray:moneyTray,target:30})),
  ...screen(5,explore('fewest','ყველაზე ცოტა მონეტა','შეადარე სწორი კომბინაციები.',{tool:'fewest-coin-rows'}),ask('g2FewestCoins',0,'fewest-q')),
  ...screen(6,...checks('g2Tetri','g2MoneyCount','g2FewestCoins').filter(q=>q.id!=='c2b'),build('fewest-build','g2FewestCoins',30,true)),
 ],6,'g2-u12-l2'),
 make('g2-u12-l2','ვქმნი ტოლღირებულ თანხებს და ვკრებ ფულს.',[
  ...screen(1,explore('welcome','მონეტების ღირებულება','შეაგროვე მონეტები და შეხედე ჯამს.',{tool:'money-lab',tray:moneyTray})),
  ...screen(2,ask('g2EqualMoney',0,'equal-q'),ask('g2EqualMoney',1,'compare-q')),
  ...screen(3,explore('build','ტოლღირებული თანხები','შეადგინე 30 თეთრი სხვადასხვა გზით.',{tool:'money-lab',tray:moneyTray,target:30})),
  ...screen(4,explore('add','ორი თანხის შეკრება','დაამატე მონეტები და ნახე ჯამი.',{tool:'money-lab',tray:moneyTray}),ask('g2MoneyOperations',1,'add-q')),
  ...screen(5,explore('missing','რამდენი აკლია?','30 თეთრამდე შეავსე შენ მიერ არჩეული თანხა.',{tool:'money-lab',tray:moneyTray,target:30})),
  ...screen(6,...checks('g2EqualMoney','g2MoneyOperations'),build('equal-build','g2EqualMoney',30,false)),
 ],5,'g2-u12-l3'),
 make('g2-u12-l3','ვაკლებ და ვადარებ თანხებს და ვამოწმებ საკმარისია თუ არა ფული.',[
  ...screen(1,explore('welcome','საკმარისია ფული?','შეადარე თანხა ნივთის ფასს.',{tool:'enough-money'})),
  ...screen(2,explore('subtract','ფული და ხურდა','შეადარე გადახდილი თანხა და ფასი.',{tool:'change-lab',pairs:[{paid:50,cost:30},{paid:50,cost:35}]}),ask('g2MoneyOperations',0,'subtract-q')),
  ...screen(3,ask('g2MoneyCompare',0,'compare-q'),ask('g2MoneyCompare',1,'same-q')),
  ...screen(4,explore('enough','გვეყოფა?', 'შეადარე მონეტების ღირებულება და ფასი.',{tool:'enough-money'}),ask('g2Funds',0,'enough-q')),
  ...screen(5,explore('change','ხურდა ან დანაკლისი','შეადარე თანხა და ფასი.',{tool:'change-lab',pairs:[{paid:50,cost:35}]}),ask('g2Funds',1,'shortfall-q')),
  ...screen(6,...checks('g2MoneyOperations','g2MoneyCompare','g2Funds')),
 ],6,'g2-u12-l4'),
];
