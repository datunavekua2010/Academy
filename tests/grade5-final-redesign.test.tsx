// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g5FinalLessons} from '../src/lessons/content/g5-final-lessons';
import {g5YearEndLessons} from '../src/lessons/content/g5-year-end-lessons';
import {g5TermReview} from '../src/lessons/content/g5-term-review';
import {additionalLessons} from '../src/lessons/content/additional-lessons';
import {catchupQuestions} from '../src/lessons/content/g5-final-redesign-questions';
import {REDESIGNED_G5_IDS} from '../src/lessons/content/g5-redesign';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {allLessonEntries,getLessonEntry} from '../src/lessons/catalog';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import {evaluateAnswer} from '../src/lessons/check';
import {resetProgressCache,setLessonProgressOwner,LEARN_STORAGE_KEY,lessonProgressKey} from '../src/lessons/progress';
import type {QuestionActivity} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache();});
const ids=['g5-u20-l26','g5-u20-l46',...Array.from({length:20},(_,i)=>`g5-u20-l${i+53}`),...Array.from({length:3},(_,i)=>`g5-u04-l${i+1}`),...Array.from({length:5},(_,i)=>`g5-u05-l${i+1}`)];
const reviews=['g5-u20-l57','g5-u20-l64','g5-u20-l69','g5-u20-l70','g5-u20-l71'];
const catchups=['g5-u20-l26','g5-u20-l46'];
const sources=[...g5FinalLessons,...g5YearEndLessons,...g5TermReview,...additionalLessons];
function answer(q:QuestionActivity,wrong=false){const r=q.response;if(r.type==='choice')fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>wrong?o.id!==r.answer:o.id===r.answer)]);else if(r.type==='numeric')fireEvent.change(screen.getByRole('textbox'),{target:{value:String(wrong?r.answer+1:r.answer)}});else throw Error(`Unexpected ${r.type}`);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
function advance(){fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}
describe('Grade 5 final 30',()=>{
 it('redesigns all 80 Grade 5 catalog entries in their original order',()=>{expect(ids).toHaveLength(30);expect(REDESIGNED_G5_IDS).toEqual(allLessonEntries().filter(x=>x.grade===5).map(x=>x.id));expect(REDESIGNED_G5_IDS).toHaveLength(80);});
 it.each(ids)('%s uses the Grade 9 ten-screen layout and keeps existing content',id=>{const l=LESSON_CONTENT[id],source=sources.find(x=>x.id===id)!;expect(source).toBeTruthy();expect(l.objective).toBe(source.objective);expect(l.screenCount).toBe(10);
  const pages=l.activities.filter(a=>a.kind==='explain');const first=pages[0]!;expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);expect(first.blocks?.some(b=>b.type==='demo'&&b.src===`/lessons/g5/${id}.svg`)).toBe(true);
  const practices=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);
  const allQuestions=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');if(q.response.type==='numeric')expect(evaluateAnswer(q,String(q.response.answer)).verdict).toBe('correct');}
  for(const old of (catchupQuestions[id]??source.activities).filter(a=>a.kind==='question')){if(old.kind!=='question')continue;const kept=allQuestions.find(q=>q.id===old.id);if(!kept)continue;expect(kept.prompt).toBe(old.prompt);expect(kept.response).toEqual(old.response);expect(kept.skill).toBe(old.skill);expect(kept.visual).toEqual(old.visual);}
  for(const old of source.activities.filter(a=>a.kind==='explain'&&a.stage==='understand')){if(old.kind!=='explain')continue;if(id==='g5-u20-l46'||id==='g5-u20-l26'||id.startsWith('g5-u04-')||id.startsWith('g5-u05-'))continue;expect(pages.some(p=>p.prompt===old.prompt&&p.title===old.title),id+'/'+old.id).toBe(true);}
  const labs=source.activities.filter(a=>a.kind==='explore'&&a.tool.tool!=='g5-review');const embedded=pages.flatMap(p=>[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]);for(const lab of labs)if(lab.kind==='explore')expect(embedded.some(x=>x.tool===lab.tool),id+'/'+lab.id).toBe(true);expect(l.completion.minCheckCorrect).toBe(2);
 });
 it.each(ids.filter(id=>!catchups.includes(id)&&id!=='g5-u20-l72'))('%s keeps the exact fixed homework despite shorter checks',async id=>{const expected=lessonHomework(id).map(s=>practiceFollowupId(id,s));render(<FoundationPractice lessonId={id} results={{}}/>);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(expected));});
 it.each(reviews)('%s uses the ten-screen Grade 9 layout',id=>{const l=LESSON_CONTENT[id];expect(l.screenCount).toBe(10);expect(l.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);});
 it.each(catchups)('%s keeps its catch-up tools inside the ten-screen layout',id=>{const l=LESSON_CONTENT[id];expect(l.screenCount).toBe(10);expect(l.completion.minCheckCorrect).toBe(2);const pages=l.activities.filter(a=>a.kind==='explain');expect(pages).toHaveLength(9);const embedded=pages.flatMap(p=>[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]);expect(embedded.some(x=>x.tool.tool==='g5-catchup')).toBe(true);expect(l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);});
 it('keeps the year progress, reflection and final summary tools in the final lesson',()=>{const id='g5-u20-l72',l=LESSON_CONTENT[id];expect(l.screenCount).toBe(10);const pages=l.activities.filter(a=>a.kind==='explain');expect(pages).toHaveLength(9);const embedded=pages.flatMap(p=>[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]);expect(embedded.some(x=>x.tool.tool==='g5-year-summary')).toBe(true);expect(embedded.some(x=>x.tool.tool==='g5-reflection')).toBe(true);expect(l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);});
 it('plays g5-u04-l1 in the Grade 9 ten-screen layout and scores only the three checks',()=>{const id='g5-u04-l1',l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);for(let i=0;i<l.activities.length;i++){const a=l.activities[i]!;if(a.kind==='question')answer(a);fireEvent.click(screen.getByRole('button',{name:i===l.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));}expect(screen.getByText('3 / 3')).toBeTruthy();const saved=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)];expect(saved).toMatchObject({status:'completed',checkCorrect:3,checkTotal:3});});
 it('retains manipulable symmetry sorting on the teaching page',()=>{const id='g5-u20-l53',l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);const lab=screen.getByRole('region',{name:'დააკვირდი და სცადე'});expect(within(lab).getAllByRole('button').length).toBeGreaterThan(0);});
});
