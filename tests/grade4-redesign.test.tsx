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
function answer(q:QuestionActivity){if(q.response.type!=='choice')throw Error(`Expected choice, got ${q.response.type}`);fireEvent.click(screen.getAllByRole('radio')[q.response.options.findIndex(o=>o.id===q.response.answer)]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
describe('first 50 Grade 4 lessons',()=>{
 it('follows catalog order, including the existing assessment',()=>{const ids=allLessonEntries().filter(e=>e.grade===4).map(e=>e.id);expect(ids).toHaveLength(80);expect(REDESIGNED_G4_IDS.slice(0,50)).toEqual(ids.slice(0,50));expect(REDESIGNED_G4_IDS).toContain('g4-u30-l1');});
 it.each(REDESIGNED_G4_IDS.slice(0,50))('%s retains original questions and tools with six Axi pages',id=>{
  const l=LESSON_CONTENT[id],source=sources.find(x=>x.id===id)!;expect(source).toBeTruthy();expect(l.objective).toBe(source.objective);expect(l.screenCount).toBe(10);expect(l.activities).toHaveLength(9);
  const qs=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');expect(qs.map(q=>q.stage)).toEqual(['challenge','check','check']);expect(qs.map(q=>q.screen)).toEqual([1,8,9]);expect(new Set(qs.map(q=>JSON.stringify([q.prompt,q.response]))).size).toBe(3);
  for(const q of qs){const original=source.activities.find(a=>a.id===q.id);expect(original?.kind).toBe('question');if(original?.kind==='question'){expect(q.prompt).toBe(original.prompt);expect(q.response).toEqual(original.response);expect(q.visual).toEqual(original.visual);expect(q.skill).toBe(original.skill);const r=q.response;if(r.type==='choice')expect(evaluateAnswer(q,r.answer).verdict).toBe('correct');if(r.type==='numeric')expect(evaluateAnswer(q,String(r.answer)).verdict).toBe('correct');}}
  const pages=l.activities.slice(1,7);expect(new Set(pages.map(a=>a.title)).size).toBe(6);pages.forEach((a,i)=>{expect(a).toMatchObject({kind:'explain',stage:'understand',screen:i+2});expect(a.mascot?.intro).toBeTruthy();if(a.kind!=='explain')throw Error();expect((a.prompt+a.blocks.filter(b=>b.type==='text').map(b=>b.type==='text'?b.text:'').join('')).length).toBeGreaterThan(65);if(a.interactive)expect(source.activities.some(x=>x.kind==='explore'&&x.tool===a.interactive!.tool)).toBe(true);});
  const origLabs=source.activities.filter(a=>a.kind==='explore');expect(pages.filter(a=>a.kind==='explain'&&a.interactive).length).toBe(Math.min(origLabs.length,6));expect(l.completion.minCheckCorrect).toBeLessThanOrEqual(2);
 });
 it.each(REDESIGNED_G4_IDS.slice(0,50).filter(id=>id!=='g4-u30-l1'))('%s assigns the unchanged fixed homework',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);const expected=lessonHomework(id).map(s=>practiceFollowupId(id,s));expect(expected.length).toBeGreaterThan(0);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(expected));});
 it('plays a whole lesson with Axi and its original homework',async()=>{
  const l=LESSON_CONTENT['g4-u01-l1'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  for(const p of l.activities.slice(1,7)){expect(screen.getAllByRole('heading',{name:p.title}).length).toBeGreaterThan(0);expect(screen.getByRole('complementary',{name:'Axi'}).textContent).toContain(p.mascot!.intro);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}
  answer(l.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));answer(l.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
 });
 it('uses the preserved Roman-number lab',()=>{const l=LESSON_CONTENT['g4-u01-l1'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));const lab=screen.getByRole('region',{name:'რომაული ჩანაწერების შეხამება'});fireEvent.click(within(lab).getByRole('button',{name:'XII'}));fireEvent.click(within(lab).getByRole('button',{name:'12'}));expect(within(lab).getByRole('status').textContent).toContain('XII = 12. სწორია!');});
 it('treats the two-question assessment as a short review, without inventing homework',async()=>{
  const l=LESSON_CONTENT['g4-u30-l1'];expect(lessonHomework(l.id)).toEqual([]);render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));for(const _ of l.activities.slice(1,7))fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));answer(l.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));answer(l.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/ორი კითხვა ყველა მიმართულების შესაფასებლად საკმარისი არ არის/)).toBeTruthy();expect(screen.queryByText(/არასაკმარისი პასუხი; დამატებითი გამეორება/)).toBeNull();fireEvent.click(screen.getByRole('button',{name:'შერჩეული სავარჯიშოები'}));expect(screen.getByText(/ორი კითხვა ყველა მიმართულების შესაფასებლად საკმარისი არ არის/)).toBeTruthy();await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]')).toEqual([]));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();
 });
});
