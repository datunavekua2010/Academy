import {GRADE6_TERM1_SKILLS,GRADE6_PRACTICE,type Grade6Skill} from './grade6Foundations';
import {getLessonProgress,type ProgressMap} from './progress';
import type {SubtopicRef} from '../practice/types';
import type {Activity,Lesson} from './types';
import {bank6} from './content/g6-first-lessons';
import {screen} from './content/g1-counting-helpers';
import {lesson,welcome,explore,explain} from './content/g1-foundation-helpers';


type Score={attempts:number;bestScore:number};
export type CatchupSnapshot={scores:Partial<Record<Grade6Skill,Score>>; progress:ProgressMap; assigned:SubtopicRef[]};
const refEqual=(a:SubtopicRef,b:SubtopicRef)=>a.grade===b.grade&&a.topicId===b.topicId&&a.subtopicId===b.subtopicId;
/** Scores, assignment status and prior lesson attempts are evidence, not diagnostic labels. */
export function selectGrade6Catchup(snapshot:CatchupSnapshot):{selected:Grade6Skill[]; evidence:boolean; missed:Partial<Record<Grade6Skill,number>>}{
 const missed:Partial<Record<Grade6Skill,number>>={};
 for(let n=1;n<=22;n++){const results=getLessonProgress(snapshot.progress,`g6-u20-l${n}`)?.skills??{};for(const [key,result] of Object.entries(results)){const skill=key as Grade6Skill;if(GRADE6_TERM1_SKILLS.includes(skill)&&result.total>result.firstCorrect)missed[skill]=(missed[skill]??0)+(result.total-result.firstCorrect)}}
 const assigned=GRADE6_TERM1_SKILLS.filter(s=>snapshot.assigned.some(a=>refEqual(a,GRADE6_PRACTICE[s])));
 const repeated=GRADE6_TERM1_SKILLS.filter(s=>(missed[s]??0)>1);
 const below=GRADE6_TERM1_SKILLS.filter(s=>{const v=snapshot.scores[s];return !!v&&v.attempts>0&&v.bestScore<100});
 const isolated=GRADE6_TERM1_SKILLS.filter(s=>(missed[s]??0)===1);
 const unstarted=GRADE6_TERM1_SKILLS.filter(s=>!snapshot.scores[s]?.attempts);
 const priority=[...new Set([...assigned,...repeated,...below,...isolated,...unstarted])];
 const evidence=priority.length>0;return {selected:(evidence?priority:['g6U04_2','g6U05_4','g6U02_2'] as Grade6Skill[]).slice(0,3),evidence,missed};
}
const exp=(id:string,title:string)=>explain(id,title,'ჯერ თავად სცადე; მინიშნებები და ახსნა საჭიროებისას ხელმისაწვდომია.',[{type:'text',text:'ერთი პასუხი ცოდნის სრულ შეფასებას ვერ იძლევა.'}]);
const progress=(id:string,mode:'progress'|'unfinished'|'summary')=>explore(id,'პირადი პროგრესი','შედეგი შენს საკუთარ ნამუშევარს ასახავს; რეიტინგი არ გამოიყენება.',{tool:'g6-catchup',mode});
function q(skill:Grade6Skill,n:number,id:string,stage:'practice'|'check',offset:number){return bank6(skill,n*1000+offset,stage,id)}
export function grade6CatchupActivities(n:number,snapshot:CatchupSnapshot):Activity[]{
 const selection=selectGrade6Catchup(snapshot);const a=selection.selected[0],b=selection.selected[1]??a,c=selection.selected[2]??b;
 const needs=(prefixes:string[])=>GRADE6_TERM1_SKILLS.some(s=>prefixes.some(p=>s.startsWith(p))&&(!snapshot.scores[s]?.attempts||snapshot.scores[s]!.bestScore<100||(selection.missed[s]??0)>0||snapshot.assigned.some(ref=>refEqual(ref,GRADE6_PRACTICE[s]))));
 const intro=selection.evidence?'არჩევანი ეფუძნება შენს არსებულ პასუხებს ან დაუმთავრებელ სავარჯიშოებს.':'ამ თემებზე დაუმთავრებელი სამუშაო არ ჩანს; შერეული ვარჯიში არასავალდებულო გამეორებაა.';
 if(n===25)return [
  ...screen(1,welcome('სემესტრის თამაშები','ეს მშვიდი გამეორებაა — სხვა მოსწავლეებთან შედარებისა და რეიტინგის გარეშე.'),q('g6U01_4',n,'warm','practice',1)),
  ...screen(2,exp('number-title','რიცხვებისა და ლოგიკის გამოწვევა'),q('g6U01_2',n,'number','practice',2),q('g6U01_4',n,'prime','practice',3)),
  ...screen(3,exp('whole-title','მთელი რიცხვების მოქმედებები'),q('g6U02_9',n,'estimate','practice',4),q('g6U02_11',n,'remainder','practice',5)),
  ...screen(4,exp('fraction-title','წილადები და შერეული რიცხვები'),q('g6U04_2',n,'equivalent','practice',6),q('g6U04_1',n,'mixed','practice',7)),
  ...screen(5,exp('decimal-title','ათწილადების გამოწვევა'),q('g6U05_4',n,'compare','practice',8),q('g6U05_5',n,'round','practice',9)),
  ...screen(6,explain('personal-title','პირადი გამოწვევა',intro,[]),q(a,n,'check-a','check',10),q(b,n,'check-b','check',11)),
  ...screen(7,progress('summary','summary'))];
 if(n===26)return [
  ...screen(1,welcome('დამატებითი დრო','ჯერ დაუსრულებელ და არასრულქულიან სამუშაოს მივხედოთ.'),progress('progress','progress')),
  ...screen(2,progress('unfinished','unfinished')),
  ...screen(3,exp('fraction-title','წილადების შემოწმება'),...(needs(['g6U04_'])?[q('g6U04_2',n,'fraction','practice',1),q('g6U04_16',n,'division','practice',2),q('g6U04_1',n,'mixed','practice',20)]:[explain('fraction-complete','შემდეგი თემა','ამ წილადების სავარჯიშოებზე სრული ქულა გაქვს და არსებული გაკვეთილების შედეგებში შეცდომა არ ჩანს. ეს ათვისების დადასტურება არ არის.',[])])),
  ...screen(4,exp('decimal-title','ათწილადების შემოწმება'),...(needs(['g6U05_'])?[q('g6U05_2',n,'place','practice',21),q('g6U05_4',n,'decimal','practice',3),q('g6U05_5',n,'round','practice',4),q('g6U05_6',n,'decimal-add','practice',22)]:[explain('decimal-complete','შემდეგი თემა','ამ ათწილადების სავარჯიშოებზე სრული ქულა გაქვს და არსებული გაკვეთილების შედეგებში შეცდომა არ ჩანს. ეს ათვისების დადასტურება არ არის.',[])])),
  ...screen(5,exp('numbers-title','რიცხვებისა და მოქმედებების შემოწმება'),...(needs(['g6U01_','g6U02_','g6U03_'])?[q('g6U01_4',n,'prime','practice',5),q('g6U03_1',n,'negative','practice',6),q('g6U02_12',n,'expression','practice',23)]:[explain('numbers-complete','შემდეგი თემა','ამ თემებზე სრული ქულა გაქვს და არსებული გაკვეთილების შედეგებში შეცდომა არ ჩანს. ეს ათვისების დადასტურება არ არის.',[])])),
  ...screen(6,explain('challenge-title','დასკვნითი ცდა',intro,[]),q(a,n,'check-a','check',7),q(b,n,'check-b','check',8)),
  ...screen(7,progress('summary','summary'))];
 return [
  ...screen(1,welcome(n===23?'პირველი დამატებითი გაკვეთილი':'მეორე დამატებითი გაკვეთილი','შენს შედეგებს გადავხედოთ და შესაბამისი სავარჯიშო შევარჩიოთ.'),progress('progress','progress')),
  ...screen(2,explain('diagnostic-title','პირველი ცდა',intro,[]),q(a,n,'diagnostic-a','practice',1),q(a,n,'diagnostic-b','practice',2)),
  ...screen(3,explain('guided-title','განხილული მაგალითი',`${bank6(a,n*1000+900,'practice','worked').prompt} ${bank6(a,n*1000+900,'practice','worked').explanation}`,[{type:'text',text:'ახლა თავად სცადე სხვა მაგალითი.'}]),q(a,n,'guided-a','practice',3),q(a,n,'guided-b','practice',4)),
  ...screen(4,exp('second-title',a===b?'განვაგრძოთ იგივე თემა':'მეორე შერჩეული თემა'),q(b,n,'second-a','practice',5)),
  ...screen(5,exp('transfer-title','ვცადოთ სხვა მაგალითიც'),q(b,n,'transfer-a','practice',6)),
  ...screen(6,exp('challenge-title','დამოუკიდებელი შემოწმება'),q(a,n,'check-a','check',7),q(b,n,'check-b','check',8),q(c,n,'check-c','check',9)),
  ...screen(7,progress('summary','summary'))];
}
const empty:CatchupSnapshot={scores:{},progress:{},assigned:[]};
export const g6CatchupLessons:Lesson[]=[23,24,25,26].map(n=>({...lesson(`g6-u20-l${n}`,'საკუთარი ნამუშევრის საფუძველზე გავიმეოროთ სემესტრის საკითხები.',grade6CatchupActivities(n,empty),0,[]),screenCount:7,minutes:20,shufflePractice:false,nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:`g6-u20-l${n+1}`}}));
