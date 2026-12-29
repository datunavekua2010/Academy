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
 it('uses the ten-screen Grade 9 layout for all catch-up lessons',()=>{
  for(const id of ['g6-u20-l23','g6-u20-l24','g6-u20-l25','g6-u20-l26']){const l=LESSON_CONTENT[id];expect(l.screenCount,id).toBe(10);const pages=l.activities.filter(a=>a.kind==='explain');const practices=l.activities.filter(a=>a.kind==='question'&&a.stage==='practice');const checks=l.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(pages,id).toHaveLength(9);expect(practices,id).toHaveLength(9);expect(checks,id).toHaveLength(3);const first=l.activities[0];expect(first.kind).toBe('explain');if(first.kind==='explain')expect(first.blocks.some(b=>b.type==='demo'&&b.src===`/lessons/g6/${id}.svg`)).toBe(true);}
 });
 it('preview renders the Grade 9 layout without writing records',()=>{
  const id='g6-u20-l23';const saved=JSON.stringify({[lessonProgressKey('g6-u20-l10')]:{status:'completed',skills:{g6U04_2:{firstCorrect:0,total:1}}}});localStorage.setItem(LEARN_STORAGE_KEY,saved);resetProgressCache();
  render(<LessonPlayer entry={getLessonEntry(id)!} lesson={LESSON_CONTENT[id]} backTo="/student/lessons" preview/>);
  expect(screen.getByTestId('lesson-player')).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBe(saved);expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();
 });
 it('skips already-complete area drills when no pending evidence exists',()=>{
  const scores=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,{attempts:2,bestScore:100}]));const items=grade6CatchupActivities(26,{scores,progress:{},assigned:[]});
  for(const id of ['fraction-complete','decimal-complete','numbers-complete'])expect(items.find(a=>a.id===id)).toBeTruthy();
  expect(items.filter(a=>a.kind==='question'&&[3,4,5].includes(a.screen!))).toHaveLength(0);
  expect(items.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(2);
 });
});
