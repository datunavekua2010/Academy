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
 it.each(ids)('%s preserves source content and uses the Grade 9 ten-screen layout',id=>{const l=LESSON_CONTENT[id],source=sources.find(x=>x.id===id)!;expect(source).toBeTruthy();expect(l.objective).toBe(source.objective);expect(l.screenCount).toBe(10);
  const pages=l.activities.filter(a=>a.kind==='explain');const first=pages[0]!;expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);expect(first.blocks?.some(b=>b.type==='demo'&&b.src===`/lessons/g5/${id}.svg`)).toBe(true);
  const practices=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);
  const allQuestions=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');if(q.response.type==='numeric')expect(evaluateAnswer(q,String(q.response.answer)).verdict).toBe('correct');}
  for(const old of source.activities.filter(a=>a.kind==='question')){if(old.kind!=='question')continue;const kept=allQuestions.find(q=>q.id===old.id);if(!kept)continue;expect(kept.prompt).toBe(old.prompt);expect(kept.response).toEqual(old.response);expect(kept.skill).toBe(old.skill);expect(kept.visual).toEqual(old.visual);}
  for(const old of source.activities.filter(a=>a.kind==='explain'&&a.stage==='understand')){if(old.kind!=='explain')continue;expect(pages.some(p=>p.prompt===old.prompt&&p.title===old.title),id+'/'+old.id).toBe(true);}
  const labs=source.activities.filter(a=>a.kind==='explore'&&!['g5-review','g5-catchup'].includes(a.tool.tool));const embedded=pages.flatMap(p=>[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]);for(const lab of labs)if(lab.kind==='explore')expect(embedded.some(x=>x.tool===lab.tool),id+'/'+lab.id).toBe(true);expect(l.completion.minCheckCorrect).toBe(2);
 });
 it.each(ids.filter(id=>!reviews.includes(id)))('%s preserves fixed homework',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);const expected=lessonHomework(id).map(skill=>practiceFollowupId(id,skill));expect(expected.length).toBeGreaterThan(0);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((r:{lessonId:string})=>r.lessonId)).toEqual(expected));});
 it.each(reviews)('%s uses the ten-screen Grade 9 layout',id=>{const l=LESSON_CONTENT[id];expect(l.screenCount).toBe(10);expect(l.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);});
});
