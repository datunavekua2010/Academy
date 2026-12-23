import {ADDITIONAL_LESSONS,GRADE7_COMPLETION_LESSONS} from '../additionalLessonPlan';
import {PRACTICE_REFS} from '../foundationSkills';
import {RETIRED_LESSON_IDS} from '../retiredLessons';
import {generateQuestion} from '../../practice/generator';
import type {Activity, Lesson, QuestionActivity} from '../types';
import {explain, explore, welcome} from './g1-foundation-helpers';

// Explicit choices keep each worked example and its independently generated questions on the same skill.
const templates:Record<string,string[]>={
 add20:['g1-u06-6-carry-small','g1-u06-6-carry-large','g1-u06-6-nine-plus'],
 sub20:['g1-u07-6-small','g1-u07-6-across-ten','g1-u07-6-from-twenty'],
 tensAdd:['g1-u08-1-tens-small','g1-u08-1-tens-mid','g1-u08-1-three-tens'],
 patternNumbers:['g1-u11-4-count-by-twos','g1-u11-4-count-by-fives','g1-u11-4-count-by-tens'],
 timeClock:['g1-u13-1-read-oclock','g1-u13-1-half-past'],
 moneyCoins:['g1-u14-1-two-same-coins','g1-u14-1-two-different-coins','g1-u14-1-three-coins'],
 equalParts:['g1-u15-1-halves-name','g1-u15-2-halves-in-whole','g1-u15-1-count-equal-parts'],
 geometrySides:['g1-u12-3-more-sides','g1-u12-3-corners-count','g1-u12-3-match-sides'],
 g2AddCarry:['g2-u04-13','g2-u04-14','g2-u04-15'],g2SubBorrow:['g2-u05-13','g2-u05-14','g2-u05-15'],
 g2Brackets:['g2-u08-51','g2-u08-52','g2-u08-53'],g2Round10:['g2-u09-07','g2-u09-08','g2-u09-09'],
 g2Bars:['g2-u10-25','g2-u10-26','g2-u10-27'],g2Perimeter:['g2-u11-31','g2-u11-32','g2-u11-33'],
 g2MoneyOperations:['g2-u12-25','g2-u12-26','g2-u12-27'],g2Sequence:['g2-u02-25','g2-u02-26','g2-u02-27'],
 g3ThreeAdd:['g3-schedule-three-add'],g3ThreeSub:['g3-schedule-three-sub'],g3Repeated:['g3-u04-43','g3-u04-44','g3-u04-45'],
 g3DivStories:['g3-u05-37','g3-u05-38','g3-u05-39'],g3Brackets:['g3-u07-07','g3-u07-08','g3-u07-09'],
 g3Factor:['g3-u04-19','g3-u04-20','g3-u04-21'],g3Perimeter:['g3-perimeter-rect','g3-u10-37','g3-u10-38'],g3Rounding:['g3-u09-01','g3-u09-02','g3-u09-03'],

 g4U10_5:['g4-u10-25','g4-u10-26','g4-u10-27'],g4U10_2:['g4-u10-07','g4-u10-08','g4-u10-09'],
 g4U10_1:['g4-u10-01','g4-u10-02','g4-u10-03'],g4U10_3:['g4-u10-13','g4-u10-14','g4-u10-15'],
 g4U10_4:['g4-u10-19','g4-u10-20','g4-u10-21'],g4U14_1:['g4-u14-01','g4-u14-02','g4-u14-03'],g4U14_2:['g4-u14-07','g4-u14-08','g4-u14-10'],g4U14_3:['g4-u14-13','g4-u14-14','g4-u14-15'],
 g5U07_7:['g5-u07-q28','g5-u07-q30','g5-u07-q31'],g5U07_8:['g5-u07-q34','g5-u07-q36','g5-u07-q33'],
 g5U07_9:['g5-u07-q37','g5-u07-q38','g5-u07-q39'],g5U07_5:['g5-u07-q22','g5-u07-q23','g5-u07-q24'],
 g5U08_4:['g5-u08-q15','g5-u08-q16','g5-u08-q17'],g5U08_9:['g5-u08-q35','g5-u08-q36','g5-u08-q37'],
 g6U04_10:['g6-u04-q54','g6-u04-q55','g6-u04-q56'],g6U04_11:['g6-u04-q59','g6-u04-q60','g6-u04-q61'],
 g6U04_16:['g6-u04-q85','g6-u04-q86','g6-u04-q87'],g6U04_15:['g6-u04-q80','g6-u04-q81','g6-u04-q82'],
 g7U10_4:['g7-u10-q19','g7-u10-q20','g7-u10-q21'],g7U09_2:['g7-u09-q07','g7-u09-q08','g7-u09-q10'],
 g7U12_2:['g7-u12-q07','g7-u12-q08','g7-u12-q09'],g7U12_3:['g7-u12-q13','g7-u12-q14','g7-u12-q15'],
 g7U12_6:['g7-u12-q31','g7-u12-q32','g7-u12-q33'],g7U12_7:['g7-u12-q37','g7-u12-q38','g7-u12-q39'],
 g7U11_3:['g7-u11-q13','g7-u11-q14','g7-u11-q15'],
};

// Keep guided examples focused on the specific placeholder, even when homework
// practices the broader, related subtopic.
const lessonTemplates:Record<string,string[]> = {
 'g5-u05-l2':['g5-u08-q15','g5-u08-q17'],
 'g5-u05-l3':['g5-u08-q16','g5-u08-q18'],
 'g7-u13-l4':['g7-u12-q39','g7-u12-q40'],
 'g7-u02-l1':['g7-u05-q07','g7-u05-q09'], 'g7-u02-l2':['g7-u05-q08','g7-u05-q10'],
 'g7-u04-l2':['g7-u07-q37'], 'g7-u04-l3':['g7-u07-q38','g7-u07-q41'], 'g7-u04-l4':['g7-u07-q39','g7-u07-q40','g7-u07-q42'],
 'g7-u07-l2':['g7-u09-q07'], 'g7-u07-l3':['g7-u09-q08','g7-u09-q11'], 'g7-u07-l4':['g7-u09-q10'],
 'g7-u11-l1':['g7-u12-q19','g7-u12-q20','g7-u12-q21'], 'g7-u12-l3':['g7-u12-q43','g7-u12-q44','g7-u12-q45'],
 'g7-u13-l2':['g7-u12-q43','g7-u12-q46','g7-u12-q47'], 'g7-u15-l2':['g7-u09-q08','g7-u09-q09','g7-u09-q10'],
 'g7-u16-l4':['g7-u08-q37','g7-u08-q38','g7-u08-q39'], 'g7-u17-l1':['g7-u09-q13','g7-u09-q14','g7-u09-q16'],
 'g7-u18-l3':['g7-u11-q01','g7-u11-q02','g7-u11-q03'],
};

/** Domain-specific checks beyond the reusable bank exercises. */
function application(spec:typeof ADDITIONAL_LESSONS[number]): QuestionActivity | undefined {
 const questions:Record<string,{prompt:string;response:QuestionActivity['response'];explanation:string}> = {
  'g6-u01-l5':{prompt:'ბილიკი 3/5 კმ-ია. ანამ გაიარა მისი 2/3. რამდენი კილომეტრი გაიარა ანამ?',response:{type:'choice',options:[{id:'a',text:'2/5 კმ'},{id:'b',text:'5/8 კმ'},{id:'c',text:'1/5 კმ'}],answer:'a'},explanation:'3/5 × 2/3 = 6/15 = 2/5 კმ.'},
  'g6-u02-l5':{prompt:'5/6 ლ წვენს 1/6-ლიტრიან ჭიქებში თანაბრად ანაწილებენ. რამდენი სავსე ჭიქა გამოვა?',response:{type:'numeric',answer:5},explanation:'5/6 ÷ 1/6 = 5; შემოწმება: 5 × 1/6 = 5/6 ლ.'},
  'g7-u05-l2':{prompt:'საკოორდინატო სიბრტყეზე მონიშნე წერტილი (−2; 3).',response:{type:'coordinate-point',x:-2,y:3},explanation:'სათავიდან გადადი 2 ერთეულით მარცხნივ და 3 ერთეულით ზემოთ.'},
  'g7-u13-l4':{prompt:'6 ადამიანი ერთმანეთს თითო-თითოჯერ ჩამოართმევს ხელს. სულ რამდენი ჩამორთმევა იქნება?',response:{type:'numeric',answer:15},explanation:'6 × 5 ÷ 2 = 15 განსხვავებული წყვილი.'},
  'g7-u13-l2':{prompt:'4 ადამიანიდან ორ ადამიანს ჯგუფში ვირჩევთ. თუ რიგს მნიშვნელობა არ აქვს, რამდენი განსხვავებული წყვილია?',response:{type:'numeric',answer:6},explanation:'რიგით 4 × 3 = 12 არჩევანია, მაგრამ თითო წყვილი ორჯერ ითვლება: 12 ÷ 2 = 6.'},
  'g7-u18-l2':{prompt:'გამოკითხვაში 3-მა აირჩია ჭადრაკი, 5-მა ფეხბურთი და 2-მა ცურვა. სულ რამდენი პასუხი აღირიცხა?',response:{type:'numeric',answer:10},explanation:'კატეგორიების სიხშირეები შევკრიბოთ: 3 + 5 + 2 = 10 პასუხი.'},
 };
 const q=questions[spec.id];
 return q ? {id:'application',screen:6,kind:'question',stage:'check',...q,skill:spec.skill,hints:[],fallbackFeedback:'დააკვირდი მოცემულობას და შეამოწმე კავშირი.'} : undefined;
}

function task(spec:typeof ADDITIONAL_LESSONS[number],index:number,stage:'explore'|'practice'|'check',screen:number):QuestionActivity {
 const ref=PRACTICE_REFS[spec.skill];
 const ids = lessonTemplates[spec.id] ?? templates[spec.skill];
 const template=ids[index%ids.length];
 // A lesson-specific stable seed prevents repeated bank items across neighboring lessons.
 const address=/^g(\d+)-u(\d+)-l(\d+)$/.exec(spec.id)!;
 const seed = /^g[4-7]-/.test(spec.id) ? Number(address[1])*10000+Number(address[2])*100+Number(address[3])*10+index : 110+index;
 const item=generateQuestion(ref,seed,{templateId:template});
 if(!item || item.grade!==ref.grade || item.topicId!==ref.topicId || item.subtopicId!==ref.subtopicId || item.interaction || item.pictures?.length) throw new Error(`Unsupported lesson question: ${template}`);
 const response=item.answerMode==='number' && Number.isFinite(Number(item.answer))
  ? {type:'numeric' as const,answer:Number(item.answer)}
  : item.options.includes(item.answer) ? {type:'choice' as const,options:item.options.map((text,i)=>({id:String(i),text})),answer:String(item.options.indexOf(item.answer))} : null;
 if(!response) throw new Error(`Unsupported lesson answer: ${template}`);
 const hint='გაიხსენე ახსნილი წესი და ყურადღებით წაიკითხე პირობა.';
 return {id:`task-${index}`,screen,kind:'question',stage,prompt:item.prompt,response,explanation:item.explanation,skill:spec.skill,hints:stage==='check'?[]:[hint],fallbackFeedback:hint,sourceTemplateId:template,sourceSeed:seed,...(item.visual?{visual:{type:'bank-text' as const,text:item.visual,...(item.clocks?.length?{clocks:item.clocks}:{})}}:{})};
}
const EXPLORATIONS:Record<string,Activity>={
 'g1-u26-l1':explore('frame','შეკრება ჩარჩოთი','ააგე ჯამები ათიან ჩარჩოზე და შეამოწმე.',{tool:'zip-ten-frame'}),
 'g1-u26-l2':explore('hops','გამოკლება ნახტომებით','ბაყაყი წრფეზე უკან გადახტუნე და სხვაობა ნახე.',{tool:'zip-number-line'}),
 'g1-u26-l3':explore('blocks','ათეულები ბლოკებით','ათეულები ბლოკებით დაამატე და ჯამი ნახე.',{tool:'zip-base-ten'}),
 'g1-u26-l4':explore('hops','მიმდევრობა წრფეზე','ნახტომებით აჩვენე რიცხვების მიმდევრობა.',{tool:'zip-number-line'}),
 'g1-u26-l5':explore('clock','საათის ისრები','დააკვირდი საათის ისრებს და დააყენე დრო.',{tool:'clock-lab',start:{h:3,m:0},times:[{h:3,m:0},{h:6,m:30},{h:9,m:0}]}),
 'g1-u26-l6':explore('coins','მონეტები','დაამატე მონეტები და დათვალე თანხა.',{tool:'money-lab',tray:[1,2,5,10,20,50]}),
 'g1-u26-l7':explore('equal','ტოლი ნაწილები','შეადარე ნაწილების ზომები.',{tool:'equal-part-pictures'}),
 'g1-u26-l8':explore('sides','გვერდები','შეეხე ფიგურის თითოეულ გვერდს და დათვალე.',{tool:'shape-detective',mode:'side'}),
};
const ALL_ADDITIONAL_LESSONS = [...ADDITIONAL_LESSONS, ...GRADE7_COMPLETION_LESSONS];
export const additionalLessons:Lesson[]=ALL_ADDITIONAL_LESSONS.map(spec=>{
 const applicationCheck=application(spec);
 const olderGrade=/^g[4-7]-/.test(spec.id);
 const nextId=spec.id.replace(/-l(\d+)$/,(_,n:string)=>`-l${Number(n)+1}`);
 const next=olderGrade && !RETIRED_LESSON_IDS.has(nextId) && ALL_ADDITIONAL_LESSONS.some(item=>item.id===nextId) ? nextId : undefined;
 const activities:Activity[]=[
  {...welcome(spec.title,`დღეს ვისწავლით: ${spec.title}.`),screen:1},
  {...explain('concept','გავიგოთ',spec.idea,[{type:'text',text:'დაფიქრდი, როგორ გვეხმარება ეს წესი ამოცანის ამოხსნაში.'}]),screen:2},
  {...explain('example','მაგალითი',spec.prompt,[{type:'text',text:`პასუხი: ${spec.options[0]}. ${spec.explanation}`}]),screen:3},
  task(spec,0,'explore',4),task(spec,1,'practice',5),task(spec,2,'practice',5),task(spec,3,'check',6),task(spec,4,'check',6),task(spec,5,'check',6),...(applicationCheck?[applicationCheck]:[]),...(EXPLORATIONS[spec.id]?[{...EXPLORATIONS[spec.id],screen:7}]:[]),
  ...(olderGrade?[{...explain('recap','შეჯამება',spec.idea,[{type:'text' as const,text:'გაკვეთილის შემდეგ შეგიძლია ამავე თემის საშინაო სავარჯიშო სცადო.'}]),screen:7}]:[]),
 ];
 return {id:spec.id,status:'draft',objective:`ვიყენებ წესს: ${spec.title}.`,prerequisites:[],minutes:15,concepts:[spec.title],completion:{minCheckCorrect:applicationCheck?3:2},mascot:{complete:'კარგი მუშაობაა! სცადე საშინაო დავალებაც.',retry:'კიდევ ერთხელ ვცადოთ.'},activities,screenCount:7,shufflePractice:false,...(next?{nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}}:{})};
});
