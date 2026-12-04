import {GRADE7_HOMEWORK,GRADE7_PRACTICE,GRADE7_TERM2_SKILLS,type Grade7Skill} from './grade7Foundations';
import {getLessonProgress} from './progress';
import {bank7,G7_LESSON_TEMPLATES} from './content/g7-bank';
import {welcome,explain,explore,lesson} from './content/g1-foundation-helpers';
import {screen} from './content/g1-counting-helpers';
import type {Grade7Snapshot} from './grade7Catchup';
import type {Activity,Lesson} from './types';
export const TERM2_SKILLS=GRADE7_TERM2_SKILLS;
const same=(a:{topicId:string;subtopicId:string},b:{topicId:string;subtopicId:string})=>a.topicId===b.topicId&&a.subtopicId===b.subtopicId;
export function selectTerm2(snapshot:Grade7Snapshot){
 const incomplete=Array.from({length:17},(_,i)=>`g7-u20-l${i+27}`).filter(id=>getLessonProgress(snapshot.progress,id)?.status==='started').flatMap(id=>GRADE7_HOMEWORK[id]??[]);
 const assigned=TERM2_SKILLS.filter(s=>snapshot.assigned.some(r=>r.grade===7&&same(r,GRADE7_PRACTICE[s])));
 const below=TERM2_SKILLS.filter(s=>{const v=snapshot.scores[s];return !!v&&v.attempts>0&&(v.lastScore??v.bestScore)<100});
 const missed:Grade7Skill[]=[];for(let n=27;n<=43;n++){const data=getLessonProgress(snapshot.progress,`g7-u20-l${n}`);for(const [key,r] of Object.entries(data?.skills??{})){const ref=GRADE7_PRACTICE[key as Grade7Skill],canonical=ref&&TERM2_SKILLS.find(s=>same(ref,GRADE7_PRACTICE[s]));if(canonical&&r.total>r.firstCorrect)missed.push(canonical)}}
 // A completed full-mark practice result is not mastery, but avoid creating
 // another automatic task solely from an older, un-timestamped lesson miss.
 const unresolvedMisses=missed.filter(s=>{const v=snapshot.scores[s];return !v||v.attempts===0||(v.lastScore??v.bestScore)<100});
 const priorities=[...new Set([...incomplete,...assigned,...below,...unresolvedMisses])];
 const observed=TERM2_SKILLS.filter(s=>(snapshot.scores[s]?.attempts??0)>0).sort((a,b)=>(snapshot.scores[a]?.lastScore??snapshot.scores[a]?.bestScore??100)-(snapshot.scores[b]?.lastScore??snapshot.scores[b]?.bestScore??100));
 return {incomplete:[...new Set(incomplete)],assigned,below,missed:[...new Set(missed)],priorities,leastSecure:observed[0]};
}
/** Use different existing templates where they support the lesson player; otherwise fall back safely. */
function variedBank(skill:Grade7Skill,seed:number,stage:'practice'|'check',id:string){
 const ref=GRADE7_PRACTICE[skill],templates=G7_LESSON_TEMPLATES.filter(t=>t.topicId===ref.topicId&&t.subtopicId===ref.subtopicId);
 for(let i=0;i<templates.length;i++){const template=templates[(seed+i)%templates.length];try{return bank7(skill,seed,stage,id,template.id)}catch{/* Some bank items need unsupported inputs; try the next existing template. */}}
 return bank7(skill,seed,stage,id);
}
const ex=(id:string,title:string,text:string)=>explain(id,title,text,[]);
const plan=(id:string,mode:'plan'|'select'|'outstanding'|'summary'):Activity=>explore(id,'პირადი გეგმა','მონაცემები პირადია, შედეგი არ არის რეიტინგი.',{tool:'g7-term2',mode});
const empty={scores:{},progress:{},assigned:[]};
export function term2Activities(n:44|45|46,snapshot:Grade7Snapshot,focus?:Grade7Skill):Activity[]{
 const sel=selectTerm2(snapshot),first=focus??sel.priorities[0]??sel.leastSecure,second=sel.priorities.find(s=>s!==first)??first;
 const question=(skill:Grade7Skill|undefined,id:string,stage:'practice'|'check',seed:number):Activity=>skill?(stage==='check'?{...variedBank(skill,n*1000+seed,stage,id),hints:[]}:variedBank(skill,n*1000+seed,stage,id)):ex(id,'ჯერ მონაცემი არ არის','ჯერ არ ჩანს პრიორიტეტი ან არსებული შეფასება. ახალი თემა შემთხვევით არ შეირჩევა.');
 const worked=(skill:Grade7Skill|undefined,id:string)=>{if(!skill)return ex(id,'ჯერ მონაცემი არ არის','ჯერ არ ჩანს შესარჩევი საკითხი.');const b=bank7(skill,n*1000+90,'practice','worked');return ex(id,'განვიხილოთ მაგალითი',`${b.prompt} ${b.explanation}`)};
 if(n===44)return [
 ...screen(1,welcome('სემესტრის გამეორება','ერთად გავიხსენოთ; არ არის შეჯიბრი, რეიტინგი ან წამზომი.'),question('g7U08_2','warm','practice',1)),
 ...screen(2,ex('game1','რიცხვები და ამოცანები','ყოველ ნაბიჯზე გაარკვიე მოცემული და საძიებელი.'),question('g7U08_7','game-1','practice',2),question('g7U09_2','game-2','practice',3)),
 ...screen(3,ex('game2','ლოგიკა და კანონზომიერება','შეამოწმე პირობა, დასკვნა და კავშირი.'),question('g7U13_2','game-3','practice',4),question('g7U13_6','game-4','practice',5)),
 ...screen(4,explore('coordinate','კოორდინატები','დააკვირდი ღერძებს.',{tool:'g7-applied-lab',mode:'coordinate'}),question('g7U10_7','game-5','practice',6),question('g7U11_5','game-6','practice',7)),
 ...screen(5,ex('game4','შერეული ამოცანები','თავად აირჩიე შესაბამისი წესი.'),question('g7U12_2','game-7','practice',8),question('g7U08_6','game-8','practice',9)),
 ...screen(6,explore('choose-challenges','შენი გამოწვევები','აირჩიე ამოცანების რიგი.',{tool:'g7-term2-game'})),
 ...screen(7,plan('summary','summary'))];
 return [
 ...screen(1,welcome(n===45?'დამატებითი დრო':'სემესტრის ბოლო განმტკიცება','ვიხილოთ დაუსრულებელი სამუშაო და არსებული შედეგები. ერთი შედეგი სრულ ათვისებას არ ადასტურებს.'),plan('plan','plan')),
 ...screen(2,plan('select','select')),
 ...screen(3,worked(first,'worked'),question(first,'step','practice',1)),
 ...screen(4,question(first,'guided-a','practice',2),question(first,'guided-b','practice',3)),
 ...screen(5,plan('outstanding','outstanding'),worked(second,'worked-second'),question(second,'second','practice',4)),
 ...screen(6,ex('check','დამოუკიდებელი შემოწმება','სცადე დამოუკიდებლად, შემდეგ ნახე ახსნა.'),question(first,'personal-a','check',5),question(second,'personal-b','check',6)),
 ...screen(7,plan('summary','summary'))];
}
export const g7Term2Lessons:Lesson[]=[44,45,46].map(raw=>{const n=raw as 44|45|46;return {...lesson(`g7-u20-l${n}`,'პირადი არარეიტინგული გამეორება.',term2Activities(n,empty),0,[]),screenCount:7,minutes:20,shufflePractice:false,nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:`g7-u20-l${n+1}`}}});
