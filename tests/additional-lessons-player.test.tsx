// @vitest-environment jsdom
import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {ADDITIONAL_LESSONS,GRADE7_COMPLETION_LESSONS} from '../src/lessons/additionalLessonPlan';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {getLessonContent} from '../src/lessons/content';
import {getLessonEntry,RETIRED_LESSON_IDS} from '../src/lessons/catalog';
import {lessonProgressKey,LEARN_STORAGE_KEY,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {practiceFollowupId} from '../src/lessons/foundationSkills';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache()});
describe('supplementary player and assignments',()=>{
 it('offers lesson guidance without mascot artwork',()=>{
  const id='g1-u26-l1';
  const {container}=render(<LessonPlayer entry={getLessonEntry(id)!} lesson={getLessonContent(id)!} backTo="/student/lessons"/>);
  const help=screen.getByRole('button',{name:'მინიშნების თხოვნა'});
  fireEvent.click(help);
  expect(container.querySelector('.lp-bubble')?.textContent).toBeTruthy();
  expect(container.querySelector('.mascot-root, img[src*="raccoon"]')).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'შეტყობინების დახურვა'}));
  expect(container.querySelector('.lp-bubble')).toBeNull();
 });
 it.each([...ADDITIONAL_LESSONS.filter(item=>!RETIRED_LESSON_IDS.has(item.id)),...GRADE7_COMPLETION_LESSONS])('$id completes and assigns matching practice',async spec=>{
  const lesson=getLessonContent(spec.id)!;render(<LessonPlayer entry={getLessonEntry(spec.id)!} lesson={lesson} backTo="/student/lessons"/>);
  for(const [i,activity] of lesson.activities.entries()){
   if(activity.kind==='question'){
    const r=activity.response;
    if(r.type==='choice')fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>o.id===r.answer)]);
    else if(r.type==='coordinate-point')fireEvent.click(screen.getByRole('button',{name:`წერტილი (${r.x}; ${r.y})`}));
    else if(r.type==='numeric')fireEvent.change(screen.getByRole('textbox'),{target:{value:String(r.answer)}});
    else throw Error(`unsupported response ${r.type}`);
    fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
   }
   fireEvent.click(screen.getByRole('button',{name:i===0 && activity.id==='welcome'?'დაწყება':i===lesson.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));
  }
  const progress=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(spec.id)];expect(progress.status).toBe('completed');expect(progress.skills[spec.skill].total).toBeGreaterThanOrEqual(lesson.screenCount===10?2:3);
  await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').some((row:{lessonId:string})=>row.lessonId===practiceFollowupId(spec.id,spec.skill))).toBe(true));
 });
});
