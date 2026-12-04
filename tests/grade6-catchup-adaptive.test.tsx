// @vitest-environment jsdom
import {beforeEach,afterEach,describe,expect,it,vi} from 'vitest';
import {render,fireEvent,screen,cleanup} from '@testing-library/react';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {LESSON_CONTENT} from '../src/lessons/content';
import {getLessonEntry} from '../src/lessons/catalog';
import {GRADE6_PRACTICE,GRADE6_TERM1_SKILLS} from '../src/lessons/grade6Foundations';
import {grade6CatchupActivities} from '../src/lessons/grade6Catchup';
import {bank6} from '../src/lessons/content/g6-first-lessons';
import {resetProgressCache,setLessonProgressOwner,lessonProgressKey,LEARN_STORAGE_KEY} from '../src/lessons/progress';
import type {QuestionActivity} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],assignments:[],progressForAssignment:()=>({completed:false}),progressFor:(ref:{subtopicId:string})=>({attempts:1,bestScore:ref.subtopicId==='u04-02'||ref.subtopicId==='u05-01'?70:100})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache()});
function submit(q:QuestionActivity,wrong=false){if(q.response.type!=='choice')throw Error('expected choice');const correct=q.response.options.findIndex(o=>o.id===q.response.answer);fireEvent.click(screen.getAllByRole('radio')[wrong?(correct+1)%q.response.options.length:correct]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
const next=()=>fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
describe('Grade 6 catch-up adaptation',()=>{
 it('continues the first skill after a diagnostic error and retains first-attempt evidence',()=>{
  const id='g6-u20-l23';const scores=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,{attempts:1,bestScore:['g6U04_2','g6U05_1'].includes(s)?70:100}]));const activities=grade6CatchupActivities(23,{scores,progress:{},assigned:[]});
  const question=(id:string)=>{const q=activities.find(x=>x.id===id);if(!q||q.kind!=='question')throw Error(id);return q};
  expect(question('diagnostic-a').skill).toBe('g6U04_2');expect(question('second-a').skill).toBe('g6U05_1');
  render(<LessonPlayer entry={getLessonEntry(id)!} lesson={LESSON_CONTENT[id]} backTo="/student/lessons"/>);
  submit(question('diagnostic-a'),true);fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));submit(question('diagnostic-a'));next();
  next();submit(question('diagnostic-b'));next();next();
  submit(question('guided-a'));next();submit(question('guided-b'));next();
  expect(screen.getByRole('heading',{name:'პირველი თემის დამატებითი ვარჯიში'})).toBeTruthy();next();
  const expected=bank6('g6U04_2',23005,'practice','second-a');expect(screen.getByText(expected.prompt)).toBeTruthy();submit(expected);next();next();
  const transfer=bank6('g6U04_2',23006,'practice','transfer-a');expect(screen.getByText(transfer.prompt)).toBeTruthy();submit(transfer);next();next();next();
  submit(question('check-a'));next();const second=bank6('g6U04_2',23008,'check','check-b');expect(screen.getByText(second.prompt)).toBeTruthy();submit(second);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));
  expect(screen.getByText('2 / 2')).toBeTruthy();const stored=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)];expect(stored.skills.g6U04_2).toEqual({firstCorrect:2,total:2});
 });
 it('preview does not select from private progress or write records',()=>{
  const id='g6-u20-l23';const saved=JSON.stringify({[lessonProgressKey('g6-u20-l10')]:{status:'completed',skills:{g6U04_2:{firstCorrect:0,total:1}}}});localStorage.setItem(LEARN_STORAGE_KEY,saved);resetProgressCache();
  render(<LessonPlayer entry={getLessonEntry(id)!} lesson={LESSON_CONTENT[id]} backTo="/student/lessons" preview/>);
  const expected=bank6('g6U01_1',23001,'practice','diagnostic-a');expect(screen.getByText(expected.prompt)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'შემდეგი ნაბიჯი'}));expect(screen.getByText('პირადი შედეგების სანახავად შედი ანგარიშით.')).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBe(saved);expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();
 });
 it('skips already-complete area drills when no pending evidence exists',()=>{
  const scores=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,{attempts:2,bestScore:100}]));const items=grade6CatchupActivities(26,{scores,progress:{},assigned:[]});
  for(const id of ['fraction-complete','decimal-complete','numbers-complete'])expect(items.find(a=>a.id===id)).toBeTruthy();
  expect(items.filter(a=>a.kind==='question'&&[3,4,5].includes(a.screen!))).toHaveLength(0);
  expect(items.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(2);
 });
});
