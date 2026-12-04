import type {Activity,ExplainActivity,ExploreActivity,Lesson,QuestionActivity} from '../types';
import {g6FirstLessons,bank6} from './g6-first-lessons';
import {g6NextInstructionalLessons} from './g6-lessons-16-32';
import {g6Lessons33to46} from './g6-lessons-33-46';
import {g6Lessons47to62} from './g6-lessons-47-62';
import {g6Lessons63to72} from './g6-lessons-63-72';
import {g6Lessons67to68} from './g6-lessons-67-68';
import type {Grade6Skill} from '../grade6Foundations';

export const G6_SHORT_REVIEWS = ['g6-u20-l10','g6-u20-l17','g6-u20-l22','g6-u20-l31','g6-u20-l37','g6-u20-l46','g6-u20-l54','g6-u20-l62','g6-u20-l69','g6-u20-l70','g6-u20-l71'];
export const G6_MORE_REDESIGNED_IDS = Array.from({length:50},(_,i)=>`g6-u20-l${i+6}`);
export const G6_FINAL_CORE_IDS=Array.from({length:17},(_,i)=>`g6-u20-l${i+56}`);
const sources=[...g6FirstLessons,...g6NextInstructionalLessons,...g6Lessons33to46,...g6Lessons47to62,...g6Lessons63to72,...g6Lessons67to68];
const reviewRecipes:Record<number,[number,number][]>={
 10:[[1,0],[2,1],[3,0],[4,1],[6,1],[8,1]],
 17:[[11,0],[11,2],[12,2],[13,0],[14,0],[15,2]],
 22:[[16,1],[18,1],[18,3],[19,0],[19,2],[20,2]],
 31:[[11,1],[12,2],[15,2],[27,0],[29,0],[30,1]],
 37:[[32,0],[32,2],[33,0],[34,0],[35,2],[36,1]],
 46:[[38,0],[39,2],[40,2],[41,3],[43,1],[45,1]],
 54:[[47,0],[48,1],[49,0],[50,2],[52,2],[53,0]],
 62:[[55,1],[56,1],[57,1],[57,3],[59,1],[60,0]],
 69:[[63,0],[63,1],[64,1],[65,3],[67,1],[68,1]],
 70:[[2,0],[6,1],[11,1],[19,0],[29,0],[40,2]],
 71:[[43,1],[45,1],[47,0],[53,0],[60,0],[65,3]],
 72:[[3,0],[12,2],[29,0],[40,2],[47,0],[65,3]],
};
const reviewChecks:Record<number,[string,string]>={10:['quiz-0-0','quiz-2-0'],17:['quiz-0-0','quiz-3-6'],22:['quiz-0-0','quiz-3-2'],31:['quiz-0-0','quiz-2-0'],37:['quiz-0-0','quiz-2-0'],46:['quiz-0-0','quiz-3-0'],54:['quiz-0-0','quiz-2-0'],62:['quiz-0-0','quiz-3-4'],69:['quiz-0-0','quiz-data-1'],70:['revision-0-0','revision-2-3'],71:['revision-0-0','revision-3-7'],72:['final-check-2','final-check-7']};
const asQuestion=(items:Activity[],id:string):QuestionActivity=>{const a=items.find(x=>x.id===id);if(!a||a.kind!=='question')throw new Error(`Missing Grade 6 question: ${id}`);return a;};
const exploration=(a:ExploreActivity)=>({title:a.title,prompt:a.prompt,tool:a.tool});
function page(id:string,title:string,text:string,screen:number,tools:ExploreActivity[]=[]):ExplainActivity{
 return {id,kind:'explain',stage:'understand',screen,title,prompt:text,blocks:[],mascot:{intro:`${title} — მოდი, მაგალითს ერთად დავაკვირდეთ.`},...(tools.length?{interactive:exploration(tools[0]),additionalInteractives:tools.slice(1).map(exploration)}:{})};
}
function worked(q:QuestionActivity):string{return `მაგალითი: ${q.prompt} ${q.explanation}`;}
function sourceTeach(n:number,i:number):{teach:ExplainActivity;example:QuestionActivity}{
 const source=sources.find(l=>l.id===`g6-u20-l${n}`);if(!source)throw Error(`Missing Grade 6 source ${n}`);
 const teach=source.activities.find(a=>a.id===`teach-${i}`);const example=source.activities.find(a=>a.id===`part-${i}`);
 if(!teach||teach.kind!=='explain'||!example||example.kind!=='question')throw Error(`Missing Grade 6 teaching ${n}/${i}`);
 return {teach,example};
}
function normalPages(lesson:Lesson,n:number):ExplainActivity[]{
 const review=reviewRecipes[n];
 if(review)return review.map(([source,index],i)=>{const {teach,example}=sourceTeach(source,index);return page(`axi-explain-${i+1}`,teach.title ?? 'მაგალითის განხილვა',`${teach.prompt} ${worked(example)} ${n===62&&i===0?'წრფეს ბოლო წერტილი არ აქვს, სხივს ერთი აქვს, მონაკვეთს კი ორი.':''} ${i===5?'ორი კითხვა მხოლოდ მცირე ნიმუშია და ყველა მიმართულების ათვისებას ვერ ადასტურებს.':''}`,i+2);});
 const teaching=Array.from({length:4},(_,i)=>sourceTeach(n,i));
 const chosen=(reviewChecks[n]??(n===42?['check-0','check-2']:['check-0','check-1'])).map(id=>asQuestion(lesson.activities,id).prompt);
 const practice=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice'&&(a.id.startsWith('bank-')||a.id.startsWith('practice-bank-'))&&!chosen.includes(a.prompt));
 if(practice.length<2)throw Error(`Missing Grade 6 examples ${lesson.id}`);
 const result=teaching.map(({teach,example},i)=>page(`axi-explain-${i+1}`,teach.title ?? 'მაგალითის განხილვა',`${teach.prompt} ${worked(example)} ${n===50&&i===1?"კუბური ფესვის პასუხის სამჯერ საკუთარ თავზე გამრავლებით საწყისი რიცხვი უნდა მივიღოთ.":""}`,i+2));
 for(const [j,q] of [practice[0],practice[Math.min(2,practice.length-1)]].entries())result.push(page(`axi-explain-${j+5}`,j===0?'განხილული მაგალითი':'სხვა მაგალითი და შემოწმება',`${worked(q)} ${j===0?'ყურადღება მიაქციე, რატომ შეირჩა ეს მოქმედება.':'შედეგი პირობასთან და მოცემულ ერთეულებთან შეადარე.'}`,j+6));
 return result;
}
const labPage:Record<string,number[]>={
 'g6-u20-l8':[2],'g6-u20-l11':[0],'g6-u20-l12':[1],'g6-u20-l13':[0],'g6-u20-l14':[0],'g6-u20-l15':[2],'g6-u20-l16':[3],
 'g6-u20-l27':[0],'g6-u20-l34':[0],'g6-u20-l44':[1],'g6-u20-l45':[1],
 'g6-u20-l56':[3],'g6-u20-l57':[0,1,2,3],'g6-u20-l58':[0,3],'g6-u20-l59':[1],'g6-u20-l60':[0],'g6-u20-l61':[0],
 'g6-u20-l63':[1,3],'g6-u20-l64':[0,1,2],'g6-u20-l65':[0,0,1,2,3],'g6-u20-l66':[0,0,1,1,2,3],'g6-u20-l67':[0],'g6-u20-l68':[0],
 'g6-u20-l47':[0,0,1,3],'g6-u20-l49':[0,1],'g6-u20-l50':[0],'g6-u20-l53':[3],'g6-u20-l54':[0],'g6-u20-l55':[1,2],
};
function attachLabs(lesson:Lesson,pages:ExplainActivity[]){
 const labs=lesson.activities.filter((a):a is ExploreActivity=>a.kind==='explore'&&!['g6-review','g6-revision-starter','g6-year-summary','g6-year-reflection'].includes(a.tool.tool));
 const indices=labPage[lesson.id]??[];if(labs.length!==indices.length)throw Error(`Unmapped Grade 6 lab ${lesson.id}`);
 labs.forEach((lab,i)=>{const p=pages[indices[i]];if(!p.interactive)p.interactive=exploration(lab);else p.additionalInteractives=[...(p.additionalInteractives??[]),exploration(lab)];});
}
function ordinary(lesson:Lesson,n:number):Lesson{
 const checks=reviewChecks[n]??(n===42?['check-0','check-2']:['check-0','check-1']);
 const warm=lesson.activities.find(a=>a.kind==='question'&&a.id==='warm');
 const opening=warm?.kind==='question'?warm:n===70?bank6('g6U01_4',70099,'practice','axi-warm'):asQuestion(sources.find(x=>x.id==='g6-u20-l67')!.activities,'warm');
 const first=asQuestion(lesson.activities,checks[0]),second=asQuestion(lesson.activities,checks[1]);
 const teaching=normalPages(lesson,n);attachLabs(lesson,teaching);
 if(n===70||n===72){const ids=n===70?['starter']:['year-progress','reflection'];const chosen=ids.map(id=>lesson.activities.find(a=>a.kind==='explore'&&a.id===id)).filter((a):a is ExploreActivity=>a?.kind==='explore');if(chosen.length!==ids.length)throw Error(`Missing Grade 6 personal tools ${lesson.id}`);chosen.forEach((lab,i)=>{const p=teaching[i];p.interactive=exploration(lab);});}
 if(n===72)teaching[5].prompt+=' ეს მოკლე შემოწმება არ არის სერტიფიკატი; გაცემის კრიტერიუმები განსაზღვრული არ არის.';
 return {...lesson,screenCount:10,shufflePractice:false,completion:{...lesson.completion,minCheckCorrect:Math.min(2,lesson.completion.minCheckCorrect)},activities:[
  {...opening,stage:'challenge',screen:1,mascot:{intro:'გამარჯობა! ჯერ ერთად ვცადოთ კითხვა. შეცდომაც სწავლის ნაწილია!'}},
  ...teaching,
  {...first,stage:'check',screen:8,mascot:{intro:'დამოუკიდებლად სცადე და პირობა ყურადღებით წაიკითხე.'}},
  {...second,stage:'check',screen:9,mascot:{intro:'კიდევ ერთი დამოუკიდებელი კითხვა — ნელა და ყურადღებით!'}},
 ]};
}
/** Select a fresh question in the same skill without repeating another prompt. */
export function freshGrade6Question(skill:Grade6Skill,seed:number,stage:'practice'|'check',id:string,avoid:string[]):QuestionActivity {
 let last=bank6(skill,seed,stage,id);
 for(let k=0;k<150;k++){const candidate=bank6(skill,seed+k*101,stage,id);last=candidate;if(!avoid.some(text=>text.includes(candidate.prompt)))return candidate;}
 return last;
}
/** Build from the frozen live snapshot, not the default catalog activities. */
export function redesignGrade6Catchup(lesson:Lesson):Lesson{
 const n=Number(lesson.id.split('-l')[1]);const items=lesson.activities;
 const find=(id:string)=>items.find(a=>a.id===id);
 let firstCheck=asQuestion(items,'check-a');let secondCheck=asQuestion(items,'check-b');
 const opener=find(n===23||n===24?'diagnostic-a':n===25?'warm':'fraction');
 const opening=opener?.kind==='question'?opener:bank6(firstCheck.skill as Grade6Skill,n*1000+91,'practice','warm-personal');
 const earlier=[opening.prompt,...items.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage!=='check').map(a=>a.prompt)];
 if(earlier.includes(firstCheck.prompt))firstCheck=freshGrade6Question(firstCheck.skill as Grade6Skill,n*1000+7,'check','check-a',earlier);
 if([...earlier,firstCheck.prompt].includes(secondCheck.prompt))secondCheck=freshGrade6Question(secondCheck.skill as Grade6Skill,n*1000+8,'check','check-b',[...earlier,firstCheck.prompt]);
 const checks=[firstCheck,secondCheck];
 const exp=(id:string)=>{const a=find(id);return a?.kind==='explore'?a:undefined;};
 const toolList=(...ids:string[])=>ids.flatMap(id=>{const t=exp(id);return t?[t]:[];});
 const questions=(...ids:string[])=>ids.flatMap(id=>{const a=find(id);return a?.kind==='question'?[a]:[];});
 const example=(q:QuestionActivity,offset:number)=>{
  // Worked examples must not disclose the answer to a later question.
  for(let k=0;k<30;k++){const candidate=bank6(q.skill as Grade6Skill,n*1000+offset+k*100,'practice',`example-${offset}`);if(!items.some(a=>a.kind==='question'&&a.prompt===candidate.prompt)&&!checks.some(a=>a.prompt===candidate.prompt))return worked(candidate);}
  return 'ამ თემაში ჯერ პირობა წაიკითხე, მოცემული მონაცემები გამოყავი და მოქმედების არჩევანი დაასაბუთე.';
 };
 const groups:QuestionActivity[][]=n===23||n===24
  ? [questions('diagnostic-b'),questions('guided-a','guided-b'),questions('second-a'),questions('transfer-a'),[],[]]
  : n===25
  ? [questions('number','prime'),questions('estimate','remainder'),questions('equivalent','mixed'),questions('compare','round'),[],[]]
  : [[],questions('fraction','division','mixed').filter(q=>q.id!==opening.id),questions('place','decimal','round','decimal-add'),questions('prime','negative','expression'),[],[]];
 const titles=n===23||n===24?['პირველი ცდა','განხილული მაგალითი','მეორე შერჩეული თემა','ვცადოთ სხვა მაგალითიც','პირადი შემოწმების გეგმა','პირადი პროგრესი']
  :n===25?['რიცხვები და ლოგიკა','მთელი რიცხვების მოქმედებები','წილადები და შერეული რიცხვები','ათწილადების გამოწვევა','პირადი გამოწვევა','პირადი პროგრესი']
  :['დაუსრულებელი სამუშაო','წილადების შემოწმება','ათწილადების შემოწმება','რიცხვების შემოწმება','დასკვნითი ცდის გეგმა','პირადი პროგრესი'];
 const tools=n===26?[toolList('progress','unfinished'),[],[],[],[],toolList('summary')]:[toolList('progress'),[],[],[],[],toolList('summary')];
 const content=groups.map((group,i)=>{
  const selected=group[0]??checks[i%2];
  const status=n===26&&i>=1&&i<=3&&!group.length ? 'ამ თემის შესაბამისი დამატებითი კითხვები მიმდინარე მონაცემებით არ არის საჭირო; ეს ათვისების დადასტურება არ არის. ' : '';
  const text=i===5?'აქ ჩანს ხელმისაწვდომი პირადი პროგრესი და დაუსრულებელი სამუშაო. ეს ინფორმაცია ცოდნის სრულ ათვისებას არ ადასტურებს; სურვილისამებრ გააგრძელე შესაბამისი პრაქტიკა.'
   :`${status}${example(selected,100+i)} ერთი პასუხი ცოდნის სრულ შეფასებას ვერ იძლევა. შეადარე მაგალითის ნაბიჯები და თავადაც სცადე.`;
  const p=page(i===2&&(n===23||n===24)?'second-title':`axi-explain-${i+1}`,titles[i],text,i+2,tools[i]);
  return [p,...group.map(q=>({...q,screen:i+2}))];
 }).flat();
 return {...lesson,screenCount:10,shufflePractice:false,activities:[{...opening,stage:'challenge',screen:1,mascot:{intro:'ჯერ სცადე ეს კითხვა; შედეგი პირადი გამეორების დაგეგმვაში დაგვეხმარება.'}},...content,...checks.map((q,i)=>({...q,screen:i+8,stage:'check' as const,mascot:{intro:'ახლა დამოუკიდებლად სცადე.'}}))]};
}
export function redesignGrade6More(lesson:Lesson):Lesson{
 const match=/^g6-u20-l(\d+)$/.exec(lesson.id);if(!match)return lesson;const n=Number(match[1]);if(n<6||n>72)return lesson;
 return n>=23&&n<=26?redesignGrade6Catchup(lesson):ordinary(lesson,n);
}
