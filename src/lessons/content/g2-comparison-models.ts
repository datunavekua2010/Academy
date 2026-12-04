import { explain, explore, lesson, welcome } from './g1-foundation-helpers';
import { screen } from './g1-counting-helpers';
import { g2Bank } from './g2-helpers';
import { GRADE2_REVIEW_SETS, type Grade2Skill } from '../grade2Foundations';
import type { Activity, ExploreTool, Lesson, QuestionActivity } from '../types';

// Two independently generated bank templates per skill: review evidence is first-attempt only.
const bank: Partial<Record<Grade2Skill, [string, string]>> = {
 g2C100:['g2-u06-01','g2-u06-02'], g2GreatLeast:['g2-u06-07','g2-u06-08'], g2Order100:['g2-u06-13','g2-u06-14'],
 g2ComparePlaces:['g2-u06-19','g2-u06-20'], g2CompareExpr:['g2-u06-25','g2-u06-26'], g2Compare1000:['g2-u06-31','g2-u06-32'], g2Order1000:['g2-u06-37','g2-u06-38'],
 g2SortGreater:['g2-u06-44','g2-u06-45'], g2DragOrder:['g2-u06-49','g2-u06-50'], g2DragCompare:['g2-u06-55','g2-u06-56'],
 g2ModelRead:['g2-u07-01','g2-u07-02'], g2ModelBuild:['g2-u07-07','g2-u07-08'], g2Shaded:['g2-u07-13','g2-u07-14'],
 g2GroupTens:['g2-u07-19','g2-u07-20'], g2ModelAdd:['g2-u07-25','g2-u07-26'], g2Required:['g2-u07-52','g2-u07-53'],
 g2EqualSums:['g2-u08-01','g2-u08-02'], g2MixedWays:['g2-u08-06','g2-u08-08'], g2EqualityTruth:['g2-u08-11','g2-u08-12'],
 g2Mixed100:['g2-u08-16','g2-u08-17'], g2TableRules:['g2-u08-21','g2-u08-22'], g2PlusMinus:['g2-u08-26','g2-u08-27'],
 g2OrderExpr:['g2-u08-31','g2-u08-32'], g2MultiStory:['g2-u08-36','g2-u08-37'], g2EqualQuantity:['g2-u08-41','g2-u08-42'],
 g2Distance:['g2-u08-46','g2-u08-47'], g2Brackets:['g2-u08-51','g2-u08-52'], g2SortOperations:['g2-u08-56','g2-u08-59'],
 g2Round5:['g2-u09-01','g2-u09-02'], g2Round10:['g2-u09-07','g2-u09-08'], g2Round20:['g2-u09-13','g2-u09-14'],
 g2RoundSum:['g2-u09-19','g2-u09-20'], g2RoundDifference:['g2-u09-25','g2-u09-26'],
};
const ask = (skill: Grade2Skill, index: 0|1, id: string, stage: 'practice'|'check'): QuestionActivity => {
 const templates=bank[skill]; if(!templates) throw Error(`Missing reviewed template for ${skill}`);
 return g2Bank(id,skill,templates[index],stage === 'practice' ? 410 : 510,stage);
};
const labs: Record<string, {title:string; prompt:string; tool:ExploreTool}> = {
 'g2-u06-l1':{title:'დაალაგე რიცხვები',prompt:'გადაიტანე ან შეეხე ბარათებს და დაალაგე ზრდადობით.',tool:{tool:'guided-order',items:[42,17,63,29],direction:'asc'}},
 'g2-u06-l2':{title:'ათეულები და ერთეულები',prompt:'შეცვალე ბლოკები და შეადარე მიღებული რიცხვები.',tool:{tool:'place-lab',start:{hundreds:0,tens:3,ones:5},tensAndOnesOnly:true,max:20}},
 'g2-u06-l3':{title:'სამნიშნა რიცხვები',prompt:'შეეხე თანრიგებს და შეადარე მათი მნიშვნელობები.',tool:{tool:'digit-lab',numbers:[342,423]}},
 'g2-u06-l4':{title:'დალაგების თამაში',prompt:'გადაადგილე ბარათები ზრდადობით; შეგიძლია შეეხო ან გადაათრიო.',tool:{tool:'guided-order',items:[65,23,41,17],direction:'asc'}},
 'g2-u07-l1':{title:'შექმენი მოდელი',prompt:'შეცვალე ათეულებისა და ერთეულების რაოდენობა და წაიკითხე რიცხვი.',tool:{tool:'place-lab',start:{hundreds:0,tens:2,ones:3},tensAndOnesOnly:true,max:20}},
 'g2-u07-l2':{title:'შეკრება მოდელებით',prompt:'გააერთიანე ათეულები და ერთეულები.',tool:{tool:'add-lab',examples:[{a:23,b:12},{a:17,b:15}]}},
 'g2-u08-l1':{title:'ტოლი ჯგუფები',prompt:'შეცვალე ჯგუფები და გაათანაბრე რაოდენობები.',tool:{tool:'equal-groups-lab',start:{a:7,b:4},max:20}},
 'g2-u08-l2':{title:'შეკრება და გამოკლება',prompt:'ბლოკებით, ღერძით ან გონებაში შეამოწმე მოქმედება.',tool:{tool:'g2-operation-strategy',a:34,b:12,op:'subtract'}},
 'g2-u08-l3':{title:'ამოცანის მოდელი',prompt:'ნახე ჯგუფები და დააკვირდი რა შეიცვალა.',tool:{tool:'story-lab',stories:[{kind:'join',text:'იყო 12 ბურთი და დაემატა 5.',a:12,b:5,unit:'ბურთი'}]}},
 'g2-u08-l4':{title:'რიცხვითი ღერძი',prompt:'გადაიადგილე მარკერი და დააკვირდი მანძილს.',tool:{tool:'g2-line-walk',start:20,target:35}},
 'g2-u09-l1':{title:'უახლოესი ათეული',prompt:'მოათავსე რიცხვი ღერძზე და იპოვე უახლოესი ათეული.',tool:{tool:'rounding-lab',place:10,mode:'tens',examples:[{number:23},{number:25}]}},
 'g2-u09-l2':{title:'ზუსტი შედეგი და დამრგვალება',prompt:'ჯერ გამოთვალე ჯამი, შემდეგ შედეგი დაამრგვალე.',tool:{tool:'rounding-lab',place:10,mode:'tens',examples:[{number:31},{number:46}]}},
};
const teaching:Record<string,string> = {
 'g2-u06-l1':'შეადარე ჯერ ათეულები, შემდეგ ერთეულები. ზრდადობით უმცირესიდან ვიწყებთ, კლებადობით — უდიდესიდან.',
 'g2-u06-l2':'თუ ათეულები ტოლია, შეადარე ერთეულები. გამოსახულებების შედარებისას ჯერ თითოეული მხარე გამოთვალე.',
 'g2-u06-l3':'სამნიშნა რიცხვების შედარებისას ჯერ ასეულებს შეხედე, შემდეგ ათეულებსა და ერთეულებს.',
 'g2-u06-l4':'ყოველი რიცხვი შეადარე საზღვარს. დალაგებისას მეზობელი ბარათებიც შეამოწმე.',
 'g2-u07-l1':'ათი ერთეული ერთ ათეულს უდრის. მოდელში დაითვალე ათეულები და დარჩენილი ერთეულები; გაფერადებული უჯრები ცალ-ცალკე დაითვალე.',
 'g2-u07-l2':'ათი ერთეული ერთ ათეულად შეგიძლია დააჯგუფო. შეკრებისას ჯგუფები გააერთიანე; საჭირო რაოდენობისთვის იპოვე, რამდენი აკლია.',
 'g2-u08-l1':'რაოდენობების გათანაბრებისას დააკვირდი, ემატება საგნები თუ ერთი ჯგუფიდან მეორეში გადადის. ტოლობის ორივე მხარე ცალ-ცალკე გამოთვალე.',
 'g2-u08-l2':'ცხრილის წესი ერთნაირად გამოიყენე ყველა მწკრივში. შეამოწმე, პლუსი თუ მინუსი ქმნის სწორ ტოლობას.',
 'g2-u08-l3':'თითოეული გამოსახულება გამოთვალე დალაგებამდე. ამოცანაში ჩამოწერე, რა შეიცვალა ყოველ ნაბიჯზე.',
 'g2-u08-l4':'ჯერ ფრჩხილებში მოცემული მოქმედება შეასრულე. მანძილის ამოცანაში დააკვირდი მიმართულებას; დახარისხებისას კი მოქმედების ნიშანს.',
 'g2-u09-l1':'იპოვე ორი უახლოესი 5-ის, 10-ის ან 20-ის ჯერადი და შეადარე დაშორებები. თუ რიცხვი ზუსტად შუაშია, უფრო დიდ ჯერადამდე ვამრგვალებთ.',
 'g2-u09-l2':'ჯერ გამოთვალე ზუსტი ჯამი ან სხვაობა. მხოლოდ შემდეგ დაამრგვალე მიღებული შედეგი მითითებულ ჯერადამდე; შუა შემთხვევაში მაღლა დაამრგვალე.',
};
const configs: Array<[string,string,Grade2Skill[],string|undefined]> = [
 ['g2-u06-l1','ვადარებ და ვალაგებ რიცხვებს 100-მდე.',['g2C100','g2GreatLeast','g2Order100'],'g2-u06-l2'],
 ['g2-u06-l2','ვადარებ ათეულებს, ერთეულებს, ჯამებსა და სხვაობებს.',['g2ComparePlaces','g2CompareExpr'],'g2-u06-l3'],
 ['g2-u06-l3','ვადარებ და ვალაგებ რიცხვებს 1000-მდე.',['g2Compare1000','g2Order1000'],'g2-u06-l4'],
 ['g2-u06-l4','ვახარისხებ და ვალაგებ რიცხვებს.',['g2SortGreater','g2DragOrder','g2DragCompare'],'g2-u06-l5'],
 ['g2-u07-l1','ვკითხულობ და ვქმნი რაოდენობის მოდელებს.',['g2ModelRead','g2ModelBuild','g2Shaded'],'g2-u07-l2'],
 ['g2-u07-l2','ვაჯგუფებ და ვკრებ მოდელებით; ვპოულობ საჭირო რაოდენობას.',['g2GroupTens','g2ModelAdd','g2Required'],'g2-u07-l3'],
 ['g2-u08-l1','ვათანაბრებ რაოდენობებს და ვამოწმებ ტოლობებს.',['g2EqualSums','g2MixedWays','g2EqualityTruth'],'g2-u08-l2'],
 ['g2-u08-l2','ვიყენებ ცხრილის წესებს და მოქმედების ნიშნებს.',['g2Mixed100','g2TableRules','g2PlusMinus'],'g2-u08-l3'],
 ['g2-u08-l3','ვაწყობ გამოსახულებებს და ვხსნი ამოცანებს.',['g2OrderExpr','g2MultiStory','g2EqualQuantity'],'g2-u08-l4'],
 ['g2-u08-l4','ვხსნი მანძილის ამოცანებს, ვიყენებ ფრჩხილებს და ვახარისხებ მოქმედებებს.',['g2Distance','g2Brackets','g2SortOperations'],'g2-u08-l5'],
 ['g2-u09-l1','ვამრგვალებ უახლოეს 5-ის, 10-ისა და 20-ის ჯერადამდე.',['g2Round5','g2Round10','g2Round20'],'g2-u09-l2'],
 ['g2-u09-l2','ვპოულობ ჯამს ან სხვაობას და მიღებულ შედეგს ვამრგვალებ.',['g2RoundSum','g2RoundDifference'],'g2-u09-l3'],
];
const order: QuestionActivity = {id:'order-game',kind:'question',stage:'practice',prompt:'დაალაგე რიცხვები ზრდადობით: გადაათრიე ან შეეხე ბარათებს.',response:{type:'order',items:[65,23,41,17],direction:'asc'},explanation:'ზრდადობით: 17, 23, 41, 65.',hints:['ჯერ უმცირესი რიცხვი მოძებნე.'],skill:'g2DragOrder'};
const sortNumbers: QuestionActivity = {id:'sort-numbers',kind:'question',stage:'practice',prompt:'დაახარისხე რიცხვები 50-თან შედარებით.',response:{type:'number-bins',items:['14','50','49','59'],bins:['50-ზე ნაკლები','50 ან მეტი'],answers:[0,1,0,1]},explanation:'14 და 49 ნაკლებია 50-ზე; 50 და 59 — 50 ან მეტი.',hints:['თითოეული რიცხვი 50-ს შეადარე.'],skill:'g2SortGreater'};
const sortComparisons: QuestionActivity = {id:'sort-comparisons',kind:'question',stage:'practice',prompt:'გადაათრიე შედარებები შესაბამის ნიშანთან.',response:{type:'number-bins',items:['23 ? 32','42 ? 35','40 ? 40'],bins:['<','=','>'],answers:[0,2,1]},explanation:'23 < 32; 42 > 35; 40 = 40.',hints:['ჯერ ათეულები შეადარე, საჭიროებისას — ერთეულებიც.'],skill:'g2DragCompare'};
const sortOperations: QuestionActivity = {id:'sort-operations',kind:'question',stage:'practice',prompt:'დაახარისხე გამოსახულებები მოქმედების მიხედვით.',response:{type:'number-bins',items:['13 + 7','47 − 15','24 + 14','56 − 22'],bins:['შეკრება','გამოკლება'],answers:[0,1,0,1]},explanation:'პლუსი შეკრებაა, მინუსი — გამოკლება.',hints:['შეხედე მოქმედების ნიშანს.'],skill:'g2SortOperations'};
function standard([id, objective, skills, next]: typeof configs[number]):Lesson {
 const lab=labs[id];
 const activities:Activity[]=[...screen(1,welcome('მოდი, ვისწავლოთ!',objective)),
  ...screen(2,explain('idea','დავაკვირდეთ',teaching[id],[{type:'text',text:teaching[id]}]),explore('lab',lab.title,lab.prompt,lab.tool)),
  ...screen(3,...skills.map((s,i)=>ask(s,0,`practice-${i}`,'practice'))),
  ...screen(4,...(id==='g2-u06-l4'?[order,sortNumbers,sortComparisons]:id==='g2-u08-l4'?[sortOperations,...skills.map((s,i)=>ask(s,1,`guided-${i}`,'practice'))]:skills.map((s,i)=>ask(s,1,`guided-${i}`,'practice')))),
  ...screen(5,...skills.flatMap((s,i)=>[ask(s,0,`check-${i}-a`,'check'),ask(s,1,`check-${i}-b`,'check')]))];
 return {...lesson(id,objective,activities,Math.ceil(skills.length*2*0.6),skills),minutes:19,screenCount:6,...(next?{nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}}:{})};
}
function review(id:string,objective:string,next:string):Lesson {
 const skills=GRADE2_REVIEW_SETS[id];
 const checks=skills.flatMap((s,i)=>[ask(s,0,`review-${i}-a`,'check'),ask(s,1,`review-${i}-b`,'check')]);
 const sections = Array.from({length:5},(_,i)=>screen(i+2,...checks.slice(Math.floor(i*checks.length/5),Math.floor((i+1)*checks.length/5)))).flat();
 return {...lesson(id,objective,[...screen(1,welcome('გამეორება',objective)),...sections],Math.ceil(checks.length*0.6),skills),minutes:30,screenCount:8,nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}};
}
export const g2ComparisonModelLessons:Lesson[]=[...configs.map(standard),review('g2-u07-l3','ვიმეორებ შედარებას, დალაგებას და რაოდენობის მოდელებს.','g2-u07-l4'),review('g2-u08-l5','ვიმეორებ მრავალსაფეხურიან ამოცანებს.','g2-u09-l1')];
