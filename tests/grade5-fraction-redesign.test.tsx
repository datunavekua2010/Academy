// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g5FractionFoundations} from '../src/lessons/content/g5-fraction-foundations';
import {g5FractionOperations} from '../src/lessons/content/g5-fraction-operations';
import {g5FinalLessons} from '../src/lessons/content/g5-final-lessons';
import {g5DecimalsPercents} from '../src/lessons/content/g5-decimals-percents';
import {g5MeasurementMore} from '../src/lessons/content/g5-measurement-more';
import {g5Reviews} from '../src/lessons/content/g5-reviews';
import {g5TermReview} from '../src/lessons/content/g5-term-review';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {getLessonEntry} from '../src/lessons/catalog';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import {evaluateAnswer} from '../src/lessons/check';
import {resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import type {QuestionActivity} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache();});
const ids=[21,22,23,24,25,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,47,48,49,50,51,52].map(n=>`g5-u20-l${n}`);
const reviews=['g5-u20-l24','g5-u20-l25','g5-u20-l30','g5-u20-l36','g5-u20-l42','g5-u20-l45','g5-u20-l52'];
const sources=[...g5FractionFoundations,...g5FractionOperations,...g5Reviews,...g5TermReview,...g5DecimalsPercents,...g5MeasurementMore,...g5FinalLessons];
function answer(q:QuestionActivity,wrong=false){if(q.response.type!=='choice')throw Error('choice required');const r=q.response;fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>wrong?o.id!==r.answer:o.id===r.answer)]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
describe('Grade 5 fraction, decimal and geometry redesign',()=>{
 it.each(ids)('%s preserves source question content and lesson structure',id=>{const l=LESSON_CONTENT[id],source=sources.find(x=>x.id===id)!;expect(source).toBeTruthy();expect(l.objective).toBe(source.objective);expect(l.screenCount).toBe(10);expect(l.activities).toHaveLength(9);const qs=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');expect(qs.map(q=>q.stage)).toEqual(['challenge','check','check']);expect(qs.map(q=>q.screen)).toEqual([1,8,9]);expect(new Set(qs.map(q=>q.id)).size).toBe(3);for(const q of qs){const old=source.activities.find(a=>a.id===q.id);expect(old?.kind).toBe('question');if(old?.kind==='question'){expect(q.prompt).toBe(old.prompt);expect(q.response).toEqual(old.response);expect(q.visual).toEqual(old.visual);expect(q.skill).toBe(old.skill);if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');}}
 const pages=l.activities.slice(1,7);expect(new Set(pages.map(x=>x.title)).size).toBe(6);pages.forEach((p,i)=>{expect(p).toMatchObject({kind:'explain',stage:'understand',screen:i+2});expect(p.mascot?.intro).toBeTruthy();if(p.kind!=='explain')throw Error();expect(p.prompt.length+p.blocks.filter(x=>x.type==='text').map(x=>x.type==='text'?x.text.length:0).reduce((a,b)=>a+b,0)).toBeGreaterThan(60);if(p.interactive&&!String(p.interactive.tool.tool).startsWith('zip-'))expect(source.activities.some(a=>a.kind==='explore'&&a.tool===p.interactive!.tool)).toBe(true);});
 const labs=source.activities.filter(a=>a.kind==='explore'&&!['g5-review','g5-catchup'].includes(a.tool.tool));expect(pages.filter(a=>a.kind==='explain'&&a.interactive&&!String(a.interactive.tool.tool).startsWith('zip-'))).toHaveLength(labs.length);});
 it.each(ids.filter(id=>!reviews.includes(id)))('%s preserves fixed homework',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);const expected=lessonHomework(id).map(skill=>practiceFollowupId(id,skill));expect(expected.length).toBeGreaterThan(0);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((r:{lessonId:string})=>r.lessonId)).toEqual(expected));});
 it.each(reviews)('%s finishes a short review without claiming broad mastery',async id=>{const l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));for(const p of l.activities.slice(1,7)){expect(screen.getAllByRole('heading',{name:p.title}).length).toBeGreaterThan(0);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}answer(l.activities[7] as QuestionActivity,true);fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));answer(l.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));answer(l.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/ორი კითხვა ყველა მიმართულების შესაფასებლად საკმარისი არ არის/)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'შერჩეული სავარჯიშოები'}));await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(lessonHomework(id).map(s=>practiceFollowupId(id,s))));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();});
});
