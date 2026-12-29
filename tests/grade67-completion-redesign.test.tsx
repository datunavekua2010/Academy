// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {bank6} from '../src/lessons/content/g6-first-lessons';
import {g6Lessons47to62} from '../src/lessons/content/g6-lessons-47-62';
import {g6Lessons63to72} from '../src/lessons/content/g6-lessons-63-72';
import {g6Lessons67to68} from '../src/lessons/content/g6-lessons-67-68';
import {additionalLessons} from '../src/lessons/content/additional-lessons';
import {g7Lessons1to15} from '../src/lessons/content/g7-lessons-1-15';
import {g7Lessons16to24} from '../src/lessons/content/g7-lessons-16-24';
import {REDESIGNED_G6_IDS} from '../src/lessons/content/g6-redesign';
import {G6_SUPPLEMENT_IDS} from '../src/lessons/content/g6-supp-redesign';
import {G6_SHORT_REVIEWS} from '../src/lessons/content/g6-redesign-next';
import {REDESIGNED_G7_IDS,G7_SHORT_REVIEWS} from '../src/lessons/content/g7-first-redesign';
import {GRADE6_HOMEWORK} from '../src/lessons/grade6Foundations';
import {GRADE7_HOMEWORK} from '../src/lessons/grade7Foundations';
import {allLessonEntries,getLessonEntry} from '../src/lessons/catalog';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import {evaluateAnswer} from '../src/lessons/check';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {LEARN_STORAGE_KEY,lessonProgressKey,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import type {QuestionActivity,Lesson} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],assignments:[],progressForAssignment:()=>({completed:false}),progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache()});
const g6ids=[...Array.from({length:17},(_,i)=>`g6-u20-l${i+56}`),...G6_SUPPLEMENT_IDS];
const g6source=[...g6Lessons47to62,...g6Lessons63to72,...g6Lessons67to68,...additionalLessons];
const g7source=[...g7Lessons1to15,...g7Lessons16to24];
function source(id:string):Lesson{const list=id.startsWith('g6-')?g6source:g7source;return list.filter(x=>x.id===id).at(-1)!;}
function answer(q:QuestionActivity){if(q.response.type!=='choice')throw Error(`not choice ${q.id}`);fireEvent.click(screen.getAllByRole('radio')[q.response.options.findIndex(o=>o.id===q.response.answer)]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
const next=()=>fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
describe('Grade 6 completion and Grade 7 first 20',()=>{
 it('covers all 80 Grade 6 entries and the first twenty Grade 7 entries',()=>{expect(new Set(REDESIGNED_G6_IDS)).toEqual(new Set(allLessonEntries().filter(x=>x.grade===6).map(x=>x.id)));expect(REDESIGNED_G6_IDS).toHaveLength(80);expect(REDESIGNED_G7_IDS).toEqual(Array.from({length:20},(_,i)=>`g7-u20-l${i+1}`));});
 it.each([...g6ids,...REDESIGNED_G7_IDS])('%s retains homework and interactive tools with the Grade 9 layout',id=>{const l=LESSON_CONTENT[id],original=source(id);expect(original).toBeTruthy();expect(l.screenCount).toBe(10);
  if(id.startsWith('g7-')){
   const pages=l.activities.filter(a=>a.kind==='explain');expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
   const first=l.activities[0];expect(first.kind).toBe('explain');if(first.kind==='explain')expect(first.blocks.some(b=>b.type==='demo'&&b.src===`/lessons/g7/${id}.svg`)).toBe(true);
   const practices=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
   const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);
   for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');else if(q.response.type==='numeric')expect(evaluateAnswer(q,String(q.response.answer)).verdict).toBe('correct');}
   if(GRADE7_HOMEWORK[id])expect(lessonHomework(id)).toEqual(GRADE7_HOMEWORK[id]);
   const labs=original.activities.filter(a=>a.kind==='explore'&&!['g6-review','g7-review','g6-year-summary','g6-year-reflection','g6-revision-starter'].includes(a.tool.tool));const embedded=pages.flatMap(a=>a.kind==='explain'?[...(a.interactive?[a.interactive]:[]),...(a.additionalInteractives??[])]:[]);for(const lab of labs)if(lab.kind==='explore')expect(embedded.some(x=>x.tool===lab.tool),`${id}/${lab.id}`).toBe(true);
   return;
  }
  const pages=l.activities.filter(a=>a.kind==='explain');expect(pages).toHaveLength(6);expect(pages.map(p=>p.screen)).toEqual([2,3,4,5,6,7]);const opening=l.activities[0];expect(opening).toMatchObject({kind:'question',stage:'challenge',screen:1});const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks).toHaveLength(2);expect(checks.map(q=>q.screen)).toEqual([8,9]);expect(new Set([opening.prompt,...checks.map(q=>q.prompt)]).size).toBe(3);for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');else if(q.response.type==='numeric')expect(evaluateAnswer(q,String(q.response.answer)).verdict).toBe('correct');const old=original.activities.find(a=>a.id===q.id);if(id!=='g6-u02-l2'){expect(old?.kind).toBe('question');if(old?.kind==='question'){expect(q.prompt).toBe(old.prompt);expect(q.response).toEqual(old.response);expect(q.skill).toBe(old.skill);}}for(const p of pages)expect(p.prompt,`${id}/${p.id}`).not.toContain(q.prompt);}
 for(const p of pages){expect(p.prompt.length,`${id}/${p.title}`).toBeGreaterThan(70);expect(p.mascot?.intro).toBeTruthy();}if(GRADE6_HOMEWORK[id])expect(lessonHomework(id)).toEqual(GRADE6_HOMEWORK[id]);if(GRADE7_HOMEWORK[id])expect(lessonHomework(id)).toEqual(GRADE7_HOMEWORK[id]);const labs=original.activities.filter(a=>a.kind==='explore'&&!['g6-review','g7-review','g6-year-summary','g6-year-reflection','g6-revision-starter'].includes(a.tool.tool));const embedded=pages.flatMap(a=>a.kind==='explain'?[...(a.interactive?[a.interactive]:[]),...(a.additionalInteractives??[])]:[]);for(const lab of labs)if(lab.kind==='explore')expect(embedded.some(x=>x.tool===lab.tool),`${id}/${lab.id}`).toBe(true);
 });
 it('keeps optional revision starter questions distinct from the checks',()=>{const checks=LESSON_CONTENT['g6-u20-l70'].activities.filter(a=>a.kind==='question'&&a.stage==='check');for(const skill of ['g6U01_4','g6U02_7','g6U04_6','g6U05_6','g6U07_1','g6U10_10'] as const){const starter=bank6(skill,70001,'check','starter');for(const check of checks)expect(starter.prompt,skill).not.toBe(check.prompt);}});
 it.each(['g7-u20-l1','g7-u20-l16'])('%s retains its progress-aware practice without repeating independent questions',id=>{
  const l=LESSON_CONTENT[id];const ids=id.endsWith('l1')?['connect-absolute','connect-opposite','connect-reciprocal','connect-form','adaptive-practice']:['warm-substitution','prerequisite-review'];for(const key of ids)expect(l.activities.find(a=>a.id===key)?.kind,key).toBe('question');const practices=l.activities.filter(a=>a.kind==='question'&&a.stage!=='check');for(const check of l.activities.filter(a=>a.kind==='question'&&a.stage==='check'))for(const practice of practices)expect(check.prompt,`${id}/${practice.id}`).not.toBe(practice.prompt);
 });
 it.each([...G6_SHORT_REVIEWS.filter(x=>['g6-u20-l62','g6-u20-l69','g6-u20-l70','g6-u20-l71'].includes(x))])('%s limits broad review claims and retains fixed practice',async id=>{const l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);next();for(let i=0;i<6;i++)next();const q=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');answer(q[0]);next();answer(q[1]);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/ორი კითხვა ყველა მიმართულების შესაფასებლად საკმარისი არ არის/)).toBeTruthy();expect(screen.getByRole('progressbar').getAttribute('aria-valuemax')).toBe('11');fireEvent.click(screen.getByRole('button',{name:'შერჩეული სავარჯიშოები'}));await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(lessonHomework(id).map(s=>practiceFollowupId(id,s))));});
 it.each(G7_SHORT_REVIEWS)('%s uses the ten-screen Grade 9 layout',id=>{const l=LESSON_CONTENT[id];expect(l.screenCount).toBe(10);expect(l.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);});
 it('keeps the optional revision starter as separate evidence without changing two-check scoring or fixed follow-ups',async()=>{
  const id='g6-u20-l70',l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);next();
  fireEvent.change(screen.getByRole('combobox',{name:'საწყისი თემა'}),{target:{value:'g6U04_6'}});const starter=bank6('g6U04_6',70001,'check','starter');if(starter.response.type!=='choice')throw Error('choice');const correct=starter.response.options.findIndex(o=>o.id===starter.response.answer);fireEvent.click(screen.getAllByRole('radio')[(correct+1)%starter.response.options.length]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
  for(let i=0;i<6;i++)next();const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');answer(checks[0]);next();answer(checks[1]);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/საწყისი ცდაც ამ ჩანაწერებში/)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'შერჩეული სავარჯიშოები'}));await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(lessonHomework(id).map(s=>practiceFollowupId(id,s))));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();const saved=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)];expect(saved.skills.g6U04_6).toEqual({firstCorrect:0,total:1});expect(saved.checkTotal).toBe(2);
 });
 it('offers remediation only for missed first attempts without changing year-check evidence',()=>{
  const id='g6-u20-l72',l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);next();for(let i=0;i<6;i++)next();const q=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');if(q[0].response.type!=='choice')throw Error('choice');const ix=q[0].response.options.findIndex(o=>o.id===q[0].response.answer);fireEvent.click(screen.getAllByRole('radio')[(ix+1)%q[0].response.options.length]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));next();answer(q[1]);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('1 / 2')).toBeTruthy();expect(screen.getByRole('heading',{name:'შეცდომების გამოსწორება'})).toBeTruthy();const before=localStorage.getItem(LEARN_STORAGE_KEY);fireEvent.click(screen.getAllByRole('radio')[ix]);fireEvent.click(screen.getByRole('button',{name:'ხელახლა შემოწმება'}));expect(screen.getByRole('status').textContent).toContain('სწორია');expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBe(before);
 });
 it('shows live year feedback, reflection and an explicitly non-issued certificate',()=>{const id='g6-u20-l72',l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);next();expect(screen.getByText(/დასრულებული გაკვეთილები 1–71:/)).toBeTruthy();next();expect(screen.getByRole('region',{name:'შენი არჩევანი'})).toBeTruthy();for(let i=0;i<5;i++)next();const q=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');answer(q[0]);next();answer(q[1]);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();expect(screen.getByText(/სერტიფიკატი არ გაცემულა/)).toBeTruthy();expect(screen.getByText(/ეს არ არის ცოდნის სრულად ათვისების დასტური/)).toBeTruthy();expect(JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)].checkTotal).toBe(2);});
});
