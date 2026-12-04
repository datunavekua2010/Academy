import {GRADE7_HOMEWORK,GRADE7_PRACTICE,GRADE7_TERM1_SKILLS,type Grade7Skill} from './grade7Foundations';
import {getLessonProgress,type ProgressMap} from './progress';
import {bank7} from './content/g7-bank';
import {lesson,welcome,explain,explore} from './content/g1-foundation-helpers';
import {screen} from './content/g1-counting-helpers';
import type {SubtopicRef} from '../practice/types';
import type {Activity,Lesson} from './types';
type Score={attempts:number;bestScore:number;lastScore?:number|null};
export type Grade7Snapshot={scores:Partial<Record<Grade7Skill,Score>>;progress:ProgressMap;assigned:SubtopicRef[]};
const same=(a:SubtopicRef,b:SubtopicRef)=>a.grade===b.grade&&a.topicId===b.topicId&&a.subtopicId===b.subtopicId;
export function selectGrade7Catchup(snapshot:Grade7Snapshot){
 const missed:Partial<Record<Grade7Skill,number>>={};
 for(let n=1;n<=25;n++)for(const [key,result] of Object.entries(getLessonProgress(snapshot.progress,`g7-u20-l${n}`)?.skills??{})){const ref=GRADE7_PRACTICE[key as Grade7Skill];const canonical=ref&&GRADE7_TERM1_SKILLS.find(s=>same(ref,GRADE7_PRACTICE[s]));if(canonical&&result.total>result.firstCorrect)missed[canonical]=(missed[canonical]??0)+result.total-result.firstCorrect}
 const assigned=GRADE7_TERM1_SKILLS.filter(s=>snapshot.assigned.some(ref=>same(ref,GRADE7_PRACTICE[s])));
 const incomplete=Array.from({length:25},(_,i)=>`g7-u20-l${i+1}`).filter(id=>getLessonProgress(snapshot.progress,id)?.status==='started').flatMap(id=>GRADE7_HOMEWORK[id]??[]);
 const below=GRADE7_TERM1_SKILLS.filter(s=>{const v=snapshot.scores[s];return !!v&&v.attempts>0&&((v.lastScore??v.bestScore)<100)});
 const ordered=[...new Set([...assigned,...incomplete,...GRADE7_TERM1_SKILLS.filter(s=>(missed[s]??0)>1),...below,...GRADE7_TERM1_SKILLS.filter(s=>(missed[s]??0)===1)])];
 return {selected:(ordered.length?ordered:['g7U05_4','g7U07_1'] as Grade7Skill[]).slice(0,3),priorities:ordered,missed,below,assigned,incomplete,evidence:ordered.length>0};
}
const exp=(id:string,title:string,text:string)=>explain(id,title,text,[{type:'text',text:'ერთი პასუხი ცოდნის სრულ ათვისებას არ ადასტურებს.'}]);
const progress=(id:string,mode:'progress'|'summary')=>explore(id,'პირადი გეგმა','დაუსრულებელი და არასრული შედეგების მიმოხილვა.',{tool:'g7-catchup',mode});
const q=(skill:Grade7Skill,n:number,id:string,stage:'practice'|'check',seed:number)=>bank7(skill,n*1000+seed,stage,id);
export function grade7CatchupActivities(n:25|26,snapshot:Grade7Snapshot):Activity[]{const selection=selectGrade7Catchup(snapshot);const a=selection.selected[0],b=selection.selected[1]??a;const intro=selection.evidence?'საკითხები შეირჩა შენი არსებული პასუხებისა და დაუსრულებელი სამუშაოს მიხედვით.':'ჯერ არ ჩანს კონკრეტული შეცდომა ან დაუსრულებელი სამუშაო; ეს ორი მაგალითი სურვილისამებრ გამეორებაა და არა სისუსტის დასკვნა.';
 if(n===25)return [
 ...screen(1,welcome('მეგობრული სემესტრული გამეორება','არ არის რეიტინგი ან წამზომი. განვიმტკიცოთ რიცხვები, სიმრავლეები, მიმდევრობები, ალგებრა და უტოლობები.'),progress('plan','progress')),
 ...screen(2,exp('station-1','რიცხვები და სიმრავლეები','დავახარისხოთ ჩანაწერები, ვიპოვოთ გაერთიანება და ქვესიმრავლეთა რაოდენობა.'),explore('sets-model','სიმრავლეთა დიაგრამა','აირჩიე ოპერაცია და ელემენტები.',{tool:'g7-lab',mode:'sets'}),q('g7U01_3',n,'station-form','practice',1),q('g7U03_3',n,'station-union','practice',2),q('g7U03_2',n,'station-subsets','practice',3)),
 ...screen(3,exp('station-2','მიმდევრობები და ხარისხები','არითმეტიკულში სხვაობაა მუდმივი, გეომეტრიულში — ფარდობა.'),explore('sequence-model','გეომეტრიული პროგრესია','აირჩიე ფარდობა.',{tool:'g7-lab',mode:'geometric'}),q('g7U04_3',n,'station-ap','practice',4),q('g7U04_6',n,'station-gp','practice',5),q('g7U05_2',n,'station-power','practice',6)),
 ...screen(4,exp('station-3','ფესვები და გამოსახულებები','ფესვი გაამარტივე და ცვლადი ჩასვი; მსგავსი წევრები შეკრიბე.'),explore('grid-model','გამრავლების ბადე','შეავსე გამოტოვებული უჯრა.',{tool:'g7-algebra-lab',mode:'grid'}),q('g7U05_7',n,'station-radical','practice',7),q('g7U06_1',n,'station-substitution','practice',8),q('g7U06_4',n,'station-identity','practice',9)),
 ...screen(5,exp('station-4','განტოლებები და უტოლობები','აირჩიე მეთოდი და შეამოწმე შედეგი.'),explore('interval-model','შუალედის მოდელი','აირჩიე რიცხვი ღერძზე.',{tool:'g7-algebra-lab',mode:'interval'}),q('g7U07_1',n,'station-linear','practice',10),q('g7U07_4',n,'station-system','practice',11),q('g7U07_6',n,'station-quadratic','practice',12),q('g7U07_7',n,'station-inequality','practice',13)),
 ...screen(6,exp('challenge','პირადი გამოწვევა',intro),q(a,n,'personal-a','check',14),q(b,n,'personal-b','check',15)),
 ...screen(7,progress('summary','summary'))];
 const worked=bank7(a,n*1000+99,'practice','worked');const worked2=bank7(b,n*1000+98,'practice','worked2');return [
 ...screen(1,welcome('დამატებითი დრო','პირადი გეგმა დაგეხმარება დაუმთავრებელი და გასამეორებელი სამუშაოს მოძებნაში.'),progress('plan','progress')),
 ...screen(2,exp('first-title','პირველი საკითხი',`${intro} მაგალითი: ${worked.prompt} ${worked.explanation}`),q(a,n,'diagnostic-a','practice',1)),
 ...screen(3,exp('first-practice','ვცადოთ კიდევ','ნაბიჯ-ნაბიჯ ამოხსენი; საჭიროებისას მინიშნება გამოიყენე.'),q(a,n,'guided-a','practice',2),q(a,n,'guided-b','practice',3)),
 ...screen(4,exp('second-title',a===b?'იმავე საკითხის განმტკიცება':'შემდეგი საკითხი',`${worked2.prompt} ${worked2.explanation}`),q(b,n,'second-a','practice',4)),
 ...screen(5,exp('target-title','მიზნობრივი ვარჯიში','განმეორებითი ცდა გამოიყენე და შეამოწმე თითოეული ნაბიჯი.'),q(b,n,'target-a','practice',5),q(a,n,'target-b','practice',6)),
 ...screen(6,exp('check-title','დამოუკიდებელი ცდა','სცადე დამოუკიდებლად; პირველი ცდის შედეგი ცალკე ჩაიწერება.'),q(a,n,'personal-a','check',7),q(b,n,'personal-b','check',8)),
 ...screen(7,progress('summary','summary'))];
}
const empty:Grade7Snapshot={scores:{},progress:{},assigned:[]};
export const g7CatchupLessons:Lesson[]=[25,26].map(n=>({...lesson(`g7-u20-l${n}`,'პირადი, არარეიტინგული გამეორება.',grade7CatchupActivities(n as 25|26,empty),0,[]),screenCount:7,minutes:20,shufflePractice:false,nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:`g7-u20-l${n+1}`}}));
