import {g7Lessons1to15} from './g7-lessons-1-15';
import {g7Lessons16to24} from './g7-lessons-16-24';
import type {Activity,ExplainActivity,ExploreActivity,Lesson,QuestionActivity} from '../types';

export const REDESIGNED_G7_IDS=Array.from({length:20},(_,i)=>`g7-u20-l${i+1}`);
export const G7_SHORT_REVIEWS=['g7-u20-l8','g7-u20-l13','g7-u20-l19'];
const sources=[...g7Lessons1to15,...g7Lessons16to24];
const recipe:Record<number,[number,number][]>={
 8:[[1,0],[1,1],[2,2],[3,2],[4,1],[6,0]],
 13:[[9,0],[9,1],[9,2],[10,3],[11,2],[12,0]],
 19:[[14,0],[14,1],[15,0],[16,2],[17,3],[18,3]],
};
const reviewChecks:Record<number,[string,string]>={8:['quiz-0-0','quiz-3-0'],13:['quiz-0-0','quiz-3-0'],19:['quiz-0-0','quiz-3-0']};
function question(items:Activity[],id:string):QuestionActivity{const a=items.find(x=>x.id===id);if(!a||a.kind!=='question')throw Error(`Missing Grade 7 question ${id}`);return a;}
function material(n:number,i:number){const l=sources.find(x=>x.id===`g7-u20-l${n}`);if(!l)throw Error(`Missing Grade 7 source ${n}`);const a=l.activities.find(x=>x.id===(n<=15?`teach-${i}`:`theory-${i}`));if(!a||a.kind!=='explain')throw Error(`Missing Grade 7 theory ${n}/${i}`);const q=question(l.activities,n<=15?(n===1&&i===3?'connect-opposite':`part-${i}`):`guided-${i}`);return {a,q};}
const worked=(q:QuestionActivity)=>`მაგალითი: ${q.prompt} ${q.explanation}`;
function page(id:string,title:string,prompt:string,screen:number):ExplainActivity{return {id,kind:'explain',stage:'understand',screen,title,prompt,blocks:[],mascot:{intro:`${title} — მოდი, მაგალითი ერთად განვიხილოთ.`}};}
export function redesignGrade7First(lesson:Lesson):Lesson{
 if(!REDESIGNED_G7_IDS.includes(lesson.id))return lesson;
 const n=Number(lesson.id.split('-l')[1]);const review=recipe[n];
 const warm=review?question(sources.find(x=>x.id===`g7-u20-l${n===8?1:n===13?9:14}`)!.activities,'warm'):question(lesson.activities,'warm');
 const [id1,id2]=reviewChecks[n]??['check-0','check-1'];const first=question(lesson.activities,id1),second=question(lesson.activities,id2);
 const pages:ExplainActivity[]=review?review.map(([source,i],j)=>{const {a,q}=material(source,i);return page(`axi-explain-${j+1}`,a.title??'მაგალითი',`${a.prompt} ${worked(q)} ${n===19&&j===0?'უარყოფითი ფუძის კენტ ხარისხში ნამრავლი უარყოფითია: (−2)³ = (−2) × (−2) × (−2) = −8.':''} ${j===5?'ორი კითხვა მხოლოდ მცირე ნიმუშია და ყველა მიმართულების ათვისებას ვერ ადასტურებს.':''}`,j+2);})
  :Array.from({length:4},(_,i)=>{const {a,q}=material(n,i);return page(`axi-explain-${i+1}`,a.title??'მაგალითი',`${a.prompt} ${worked(q)}`,i+2);});
 if(!review){
  const avoid=[warm.prompt,first.prompt,second.prompt];const examples=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice'&&a.id.startsWith('practice-')&&!avoid.includes(a.prompt));
  if(examples.length<2)throw Error(`Missing independent Grade 7 examples ${lesson.id}`);
  for(const [i,q] of [examples[0],examples[Math.min(2,examples.length-1)]].entries())pages.push(page(`axi-explain-${i+5}`,i?'კიდევ ერთი განხილული მაგალითი':'მაგალითი ნაბიჯებით',`${worked(q)} შეამოწმე, როგორ გამოვიყენეთ წესი და რატომ არის შედეგი გონივრული.`,i+6));
 }
 const labs=lesson.activities.filter((a):a is ExploreActivity=>a.kind==='explore'&&a.tool.tool!=='g7-review');
 labs.forEach(lab=>{const i=Math.max(0,Math.min(5,(lab.screen??2)-2));const p=pages[i];const embedded={title:lab.title,prompt:lab.prompt,tool:lab.tool};if(!p.interactive)p.interactive=embedded;else p.additionalInteractives=[...(p.additionalInteractives??[]),embedded];});
 const extras:Record<number,string[]>=n===1?{4:['connect-absolute','connect-opposite','connect-reciprocal','connect-form'],5:['adaptive-practice']}:n===16?{0:['warm-substitution','prerequisite-review']}:{};
 const content=pages.flatMap((p,i)=>[p,...(extras[i]??[]).map(id=>({...question(lesson.activities,id),screen:i+2}))]);
 return {...lesson,screenCount:10,shufflePractice:false,completion:{...lesson.completion,minCheckCorrect:Math.min(2,lesson.completion.minCheckCorrect)},activities:[{...warm,stage:'challenge',screen:1,mascot:{intro:'გამარჯობა! ჯერ ერთად ვცადოთ კითხვა. შეცდომაც სწავლის ნაწილია!'}},...content,...[first,second].map((q,i)=>({...q,stage:'check' as const,screen:i+8,mascot:{intro:'ახლა დამოუკიდებლად სცადე.'}}))]};
}
