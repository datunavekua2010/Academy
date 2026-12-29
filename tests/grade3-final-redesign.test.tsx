// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {LESSON_CONTENT} from '../src/lessons/content';
import {additionalLessons} from '../src/lessons/content/additional-lessons';
import {g3ExtraLogicLessons,g3ExtraStrategyLessons} from '../src/lessons/content/g3-extra-strategies';
import {g3LogicFractionLessons} from '../src/lessons/content/g3-logic-fractions';
import {FINAL_G3_IDS} from '../src/lessons/content/g3-final-redesign-pages';
import {ALL_REDESIGNED_G3_IDS} from '../src/lessons/content/g3-redesign';
import {allLessonEntries,getLessonEntry} from '../src/lessons/catalog';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import {resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';
import type {QuestionActivity} from '../src/lessons/types';

vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache();});
const sources=[...g3ExtraLogicLessons,...g3ExtraStrategyLessons,...g3LogicFractionLessons,...additionalLessons];
function answer(q:QuestionActivity){
 const r=q.response;
 if(r.type==='choice')fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>o.id===r.answer)]);
 else if(r.type==='numeric')fireEvent.change(screen.getByRole('textbox'),{target:{value:String(r.answer)}});
 else throw Error(`Unexpected ${r.type}`);
 fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
}
describe('Grade 3 final thirty',()=>{
 it('covers the remainder in catalog order',()=>{const ids=allLessonEntries().filter(e=>e.grade===3).map(e=>e.id);expect(FINAL_G3_IDS).toEqual(ids.slice(50));expect(ALL_REDESIGNED_G3_IDS).toEqual(ids);});
 it.each(FINAL_G3_IDS)('%s uses the Grade 9 ten-screen layout and preserves source content',id=>{
  const l=LESSON_CONTENT[id], source=sources.find(x=>x.id===id)!;expect(source).toBeTruthy();expect(l.objective).toBe(source.objective);expect(l.screenCount).toBe(10);
  const pages=l.activities.filter(a=>a.kind==='explain');const practices=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');
  expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);const first=pages[0]!;expect(first.blocks?.some(b=>b.type==='demo'&&b.src===`/lessons/g3/${id}.svg`)).toBe(true);
  expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);
  const allQuestions=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');if(q.response.type==='numeric')expect(evaluateAnswer(q,String(q.response.answer)).verdict).toBe('correct');}
  for(const old of source.activities.filter(a=>a.kind==='question')){if(old.kind!=='question')continue;const kept=allQuestions.find(q=>q.id===old.id);if(!kept)continue;expect(kept.prompt).toBe(old.prompt);expect(kept.response).toEqual(old.response);expect(kept.visual).toEqual(old.visual);expect(kept.skill).toBe(old.skill);}
  pages.forEach(p=>{expect(p.mascot?.intro).toBeTruthy();const embedded=[...(p.kind==='explain'&&p.interactive?[p.interactive]:[]),...(p.kind==='explain'?p.additionalInteractives??[]:[])];for(const x of embedded)if(!String(x.tool.tool).startsWith('zip-'))expect(source.activities.some(a=>a.kind==='explore'&&a.tool===x.tool)).toBe(true);});
  if(source.activities.some(a=>a.kind==='explore'))expect(pages.some(a=>a.kind==='explain'&&(a.interactive||(a.additionalInteractives&&a.additionalInteractives.length)))).toBe(true);
  expect(l.completion.minCheckCorrect).toBe(2);
 });
 it.each(FINAL_G3_IDS)('%s assigns its original homework',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);const expected=lessonHomework(id).map(s=>practiceFollowupId(id,s));expect(expected.length).toBeGreaterThan(0);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(expected));});
 it('plays a complete final-unit lesson and offers homework',async()=>{
  const l=LESSON_CONTENT['g3-u17-l1'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);
  for(let i=0;i<l.activities.length;i++){const a=l.activities[i]!;if(a.kind==='question')answer(a);fireEvent.click(screen.getByRole('button',{name:i===l.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));}
  expect(screen.getByText('3 / 3')).toBeTruthy();await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
 });
 it('embeds an original fraction lab inside a teaching page',()=>{
  const l=LESSON_CONTENT['g3-u16-l1'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);
  for(let i=0;i<l.activities.length;i++){
   if(screen.queryByRole('region',{name:'სამი თანაბარი ჯგუფი'}))break;
   const a=l.activities[i]!;if(a.kind==='question')answer(a);
   fireEvent.click(screen.getByRole('button',{name:i===l.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));
  }
  const lab=screen.getByRole('region',{name:'სამი თანაბარი ჯგუფი'});for(let i=1;i<=12;i++){fireEvent.click(within(lab).getByRole('button',{name:`საგანი ${i}`}));fireEvent.click(within(lab).getByRole('button',{name:`ჯგუფი ${Math.ceil(i/4)} — დაამატე`}));}expect(within(lab).getByRole('status').textContent).toContain('სწორია: თითოეულ ჯგუფში 4 საგანია');
 });
});
