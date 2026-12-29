// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g4FirstLessons} from '../src/lessons/content/g4-first-lessons';
import {g4Lessons13to27} from '../src/lessons/content/g4-lessons-13-27';
import {g4Lessons28to41} from '../src/lessons/content/g4-lessons-28-41';
import {g4GeometryContinuation} from '../src/lessons/content/g4-geometry-continuation';
import {g4MotionProbability} from '../src/lessons/content/g4-motion-probability';
import {g4TimeMotionReview} from '../src/lessons/content/g4-time-motion-review';
import {g4FractionLessons} from '../src/lessons/content/g4-fraction-lessons';
import {REDESIGNED_G4_IDS} from '../src/lessons/content/g4-redesign';
import {allLessonEntries,getLessonEntry} from '../src/lessons/catalog';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import {resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';
import type {QuestionActivity} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache();});
const sources=[...g4FirstLessons,...g4Lessons13to27,...g4Lessons28to41,...g4GeometryContinuation,...g4MotionProbability,g4TimeMotionReview,...g4FractionLessons];
function answer(q:QuestionActivity){const r=q.response;if(r.type==='choice')fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>o.id===r.answer)]);else if(r.type==='numeric')fireEvent.change(screen.getByRole('textbox'),{target:{value:String(r.answer)}});else throw Error(`Unexpected ${r.type}`);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
describe('first 50 Grade 4 lessons',()=>{
 it('follows catalog order, including the existing assessment',()=>{const ids=allLessonEntries().filter(e=>e.grade===4).map(e=>e.id);expect(ids).toHaveLength(80);expect(REDESIGNED_G4_IDS.slice(0,50)).toEqual(ids.slice(0,50));expect(REDESIGNED_G4_IDS).toContain('g4-u30-l1');});
 it.each(REDESIGNED_G4_IDS.slice(0,50))('%s preserves source content and uses the Grade 9 ten-screen layout',id=>{
  const l=LESSON_CONTENT[id],source=sources.find(x=>x.id===id)!;expect(source).toBeTruthy();expect(l.objective).toBe(source.objective);expect(l.screenCount).toBe(10);
  const pages=l.activities.filter(a=>a.kind==='explain');const practices=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');
  expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);const first=pages[0]!;expect(first.blocks?.some(b=>b.type==='demo'&&b.src===`/lessons/g4/${id}.svg`)).toBe(true);
  expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);
  const allQuestions=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');if(q.response.type==='numeric')expect(evaluateAnswer(q,String(q.response.answer)).verdict).toBe('correct');}
  for(const old of source.activities.filter(a=>a.kind==='question')){if(old.kind!=='question')continue;const kept=allQuestions.find(q=>q.id===old.id);if(!kept)continue;expect(kept.prompt).toBe(old.prompt);expect(kept.response).toEqual(old.response);expect(kept.skill).toBe(old.skill);expect(kept.visual).toEqual(old.visual);}
  for(const old of source.activities.filter(a=>a.kind==='explain'&&a.stage==='understand')){if(old.kind!=='explain')continue;expect(pages.some(p=>p.prompt===old.prompt&&p.title===old.title),id+'/'+old.id).toBe(true);}
  const origLabs=source.activities.filter(a=>a.kind==='explore');const embedded=pages.flatMap(p=>[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]);for(const lab of origLabs)if(lab.kind==='explore')expect(embedded.some(x=>x.tool===lab.tool),id+'/'+lab.id).toBe(true);
  expect(l.completion.minCheckCorrect).toBe(2);
 });
 it.each(REDESIGNED_G4_IDS.slice(0,50).filter(id=>id!=='g4-u30-l1'))('%s assigns the unchanged fixed homework',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);const expected=lessonHomework(id).map(s=>practiceFollowupId(id,s));expect(expected.length).toBeGreaterThan(0);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(expected));});
 it('plays g4-u01-l1 completely in the ten-screen layout with homework',async()=>{
  const l=LESSON_CONTENT['g4-u01-l1'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);
  for(let i=0;i<l.activities.length;i++){const a=l.activities[i]!;if(a.kind==='question')answer(a);fireEvent.click(screen.getByRole('button',{name:i===l.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));}
  expect(screen.getByText('3 / 3')).toBeTruthy();await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
 });
 it('uses the preserved Roman-number lab',()=>{const l=LESSON_CONTENT['g4-u01-l1'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);const lab=screen.getByRole('region',{name:'რომაული ჩანაწერების შეხამება'});fireEvent.click(within(lab).getByRole('button',{name:'XII'}));fireEvent.click(within(lab).getByRole('button',{name:'12'}));expect(within(lab).getByRole('status').textContent).toContain('XII = 12. სწორია!');});
 it('uses the standard ten-screen layout for the g4-u30-l1 assessment',()=>{const l=LESSON_CONTENT['g4-u30-l1'];expect(l.screenCount).toBe(10);expect(l.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);});
});
