// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {LESSON_CONTENT} from '../src/lessons/content';
import {additionalLessons} from '../src/lessons/content/additional-lessons';
import {g4FractionLessons} from '../src/lessons/content/g4-fraction-lessons';
import {g4DecimalLesson,g4FractionDecimalReview} from '../src/lessons/content/g4-decimal-lesson';
import {g4LogicPatternLessons} from '../src/lessons/content/g4-logic-pattern-lessons';
import {g4LogicContinuation} from '../src/lessons/content/g4-logic-continuation';
import {g4Instructional60to72} from '../src/lessons/content/g4-instructional-60-72';
import {g5FirstLessons} from '../src/lessons/content/g5-first-lessons';
import {g5DivisibilityLessons} from '../src/lessons/content/g5-divisibility-lessons';
import {g5OperationsLessons} from '../src/lessons/content/g5-operations-lessons';
import {g5Reviews} from '../src/lessons/content/g5-reviews';
import {g5SpeedLessons} from '../src/lessons/content/g5-speed-lessons';
import {g5FractionFoundations} from '../src/lessons/content/g5-fraction-foundations';
import {REDESIGNED_G4_IDS} from '../src/lessons/content/g4-redesign';
import {REDESIGNED_G5_IDS} from '../src/lessons/content/g5-redesign';
import {allLessonEntries,getLessonEntry} from '../src/lessons/catalog';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import {resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';
import type {QuestionActivity} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache();});
const ids=[...REDESIGNED_G4_IDS.slice(50),...REDESIGNED_G5_IDS.slice(0,20)];
const sources=[...g4FractionLessons,g4DecimalLesson,g4FractionDecimalReview,...g4LogicPatternLessons,...g4LogicContinuation,...g4Instructional60to72,...g5FirstLessons,...g5DivisibilityLessons,...g5OperationsLessons,...g5Reviews,...g5SpeedLessons,...g5FractionFoundations,...additionalLessons];
const shortReviews=['g4-u31-l1','g5-u20-l7','g5-u20-l13','g5-u20-l19'];
function answer(q:QuestionActivity){const r=q.response;if(r.type==='choice')fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>o.id===r.answer)]);else if(r.type==='numeric')fireEvent.change(screen.getByRole('textbox'),{target:{value:String(r.answer)}});else throw Error(`Unexpected ${r.type}`);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
describe('Grade 4 final 30 and Grade 5 first 20',()=>{
 it('follows the catalog sequence and retains both Grade 4 assessments',()=>{const entries=allLessonEntries();expect(REDESIGNED_G4_IDS).toEqual(entries.filter(e=>e.grade===4).map(e=>e.id));expect(REDESIGNED_G5_IDS.slice(0,20)).toEqual(entries.filter(e=>e.grade===5).slice(0,20).map(e=>e.id));expect(REDESIGNED_G4_IDS).toContain('g4-u30-l1');expect(REDESIGNED_G4_IDS).toContain('g4-u31-l1');expect(ids).toHaveLength(50);});
 it.each(ids)('%s preserves source content and uses the correct layout',id=>{const l=LESSON_CONTENT[id],source=sources.find(x=>x.id===id)!;expect(source).toBeTruthy();expect(l.objective).toBe(source.objective);expect(l.screenCount).toBe(10);const isG5=id.startsWith('g5-');
  if(isG5){
   const pages=l.activities.filter(a=>a.kind==='explain');const practices=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');
   expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);const first=pages[0]!;expect(first.blocks?.some(b=>b.type==='demo'&&b.src===`/lessons/g5/${id}.svg`)).toBe(true);
   expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);
   const allQuestions=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');if(q.response.type==='numeric')expect(evaluateAnswer(q,String(q.response.answer)).verdict).toBe('correct');}
   for(const old of source.activities.filter(a=>a.kind==='question')){if(old.kind!=='question')continue;const kept=allQuestions.find(q=>q.id===old.id);if(!kept)continue;expect(kept.prompt).toBe(old.prompt);expect(kept.response).toEqual(old.response);expect(kept.skill).toBe(old.skill);expect(kept.visual).toEqual(old.visual);}
   for(const old of source.activities.filter(a=>a.kind==='explain'&&a.stage==='understand')){if(old.kind!=='explain')continue;expect(pages.some(p=>p.prompt===old.prompt&&p.title===old.title),id+'/'+old.id).toBe(true);}
   const labs=source.activities.filter(a=>a.kind==='explore'&&a.tool.tool!=='g5-review');const embedded=pages.flatMap(p=>[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]);for(const lab of labs)if(lab.kind==='explore')expect(embedded.some(x=>x.tool===lab.tool),id+'/'+lab.id).toBe(true);
   expect(l.completion.minCheckCorrect).toBe(2);return;
  }
  expect(l.activities).toHaveLength(9);
  const qs=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');expect(qs.map(q=>q.stage)).toEqual(['challenge','check','check']);expect(qs.map(q=>q.screen)).toEqual([1,8,9]);expect(new Set(qs.map(q=>JSON.stringify([q.prompt,q.response]))).size).toBe(3);
  for(const q of qs){const old=source.activities.find(a=>a.id===q.id);expect(old?.kind).toBe('question');if(old?.kind==='question'){expect(q.prompt).toBe(old.prompt);expect(q.response).toEqual(old.response);expect(q.visual).toEqual(old.visual);expect(q.skill).toBe(old.skill);const r=q.response;if(r.type==='choice')expect(evaluateAnswer(q,r.answer).verdict).toBe('correct');if(r.type==='numeric')expect(evaluateAnswer(q,String(r.answer)).verdict).toBe('correct');}}
  const pages=l.activities.slice(1,7);expect(new Set(pages.map(a=>a.title)).size).toBe(6);pages.forEach((a,i)=>{expect(a).toMatchObject({kind:'explain',stage:'understand',screen:i+2});expect(a.mascot?.intro).toBeTruthy();if(a.kind!=='explain')throw Error();expect((a.prompt+a.blocks.filter(b=>b.type==='text').map(b=>b.type==='text'?b.text:'').join('')).length, a.title).toBeGreaterThan(65);if(a.interactive&&!String(a.interactive.tool.tool).startsWith('zip-'))expect(source.activities.some(x=>x.kind==='explore'&&x.tool===a.interactive!.tool)).toBe(true);});
  const labs=source.activities.filter(a=>a.kind==='explore'&&a.tool.tool!=='g5-review');expect(pages.filter(a=>a.kind==='explain'&&a.interactive&&!String(a.interactive.tool.tool).startsWith('zip-')).length).toBe(Math.min(labs.length,6));expect(l.completion.minCheckCorrect).toBeLessThanOrEqual(2);
 });
 it.each(ids.filter(id=>!shortReviews.includes(id)))('%s keeps fixed homework follow-ups',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);const expected=lessonHomework(id).map(s=>practiceFollowupId(id,s));expect(expected.length).toBeGreaterThan(0);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(expected));});
 it.each(['g4-u24-l3'])('plays %s completely with Axi and homework',async id=>{const l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));for(const p of l.activities.slice(1,7)){expect(screen.getAllByRole('heading',{name:p.title}).length).toBeGreaterThan(0);expect(screen.getByRole('complementary',{name:'Axi'}).textContent).toContain(p.mascot!.intro);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}answer(l.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));answer(l.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());});
 it('plays g5-u20-l1 in the Grade 9 ten-screen layout',()=>{const id='g5-u20-l1',l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);for(let i=0;i<l.activities.length;i++){const a=l.activities[i]!;if(a.kind==='question')answer(a);fireEvent.click(screen.getByRole('button',{name:i===l.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));}expect(screen.getByText('3 / 3')).toBeTruthy();});
 it('lets a student manipulate the preserved Grade 4 fraction model',()=>{const l=LESSON_CONTENT['g4-u24-l3'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));const lab=screen.getByRole('region',{name:'მთელის ნაწილის ნაწილი'});const before=within(lab).getByRole('status').textContent;fireEvent.change(within(lab).getAllByRole('combobox')[0],{target:{value:'3'}});expect(within(lab).getByRole('status').textContent).not.toBe(before);});
 it.each(shortReviews.filter(id=>id.startsWith('g4-')))('%s is explicitly a short review without invented homework',async id=>{const l=LESSON_CONTENT[id];expect(lessonHomework(id)).toEqual([]);render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));for(const _ of l.activities.slice(1,7))fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));const first=l.activities[7] as QuestionActivity;if(first.response.type!=='choice')throw Error('choice expected');fireEvent.click(screen.getAllByRole('radio')[first.response.options.findIndex(o=>o.id!==first.response.answer)]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));answer(first);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));answer(l.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/ორი კითხვა ყველა მიმართულების შესაფასებლად საკმარისი არ არის/)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'შერჩეული სავარჯიშოები'}));await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]')).toEqual([]));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();});
});
