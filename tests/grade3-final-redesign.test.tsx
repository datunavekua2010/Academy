// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {LESSON_CONTENT} from '../src/lessons/content';
import {additionalLessons} from '../src/lessons/content/additional-lessons';
import {g3ExtraLogicLessons,g3ExtraStrategyLessons} from '../src/lessons/content/g3-extra-strategies';
import {g3LogicFractionLessons} from '../src/lessons/content/g3-logic-fractions';
import {FINAL_G3_IDS} from '../src/lessons/content/g3-final-redesign-pages';
import {ALL_REDESIGNED_G3_IDS} from '../src/lessons/content/g3-redesign';
import {allLessonEntries,getLessonEntry} from '../src/lessons/catalog';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import {resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import type {QuestionActivity} from '../src/lessons/types';

vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache();});
const sources=[...g3ExtraLogicLessons,...g3ExtraStrategyLessons,...g3LogicFractionLessons,...additionalLessons];
describe('Grade 3 final thirty',()=>{
 it('covers the remainder in catalog order',()=>{const ids=allLessonEntries().filter(e=>e.grade===3).map(e=>e.id);expect(FINAL_G3_IDS).toEqual(ids.slice(50));expect(ALL_REDESIGNED_G3_IDS).toEqual(ids);});
 it.each(FINAL_G3_IDS)('%s preserves source questions, tool, and lesson metadata',id=>{
  const l=LESSON_CONTENT[id], source=sources.find(x=>x.id===id)!;expect(source).toBeTruthy();expect(l.objective).toBe(source.objective);expect(l.screenCount).toBe(10);expect(l.activities).toHaveLength(9);
  const questions=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');expect(questions.map(q=>q.stage)).toEqual(['challenge','check','check']);expect(questions.map(q=>q.screen)).toEqual([1,8,9]);expect(new Set(questions.map(q=>JSON.stringify([q.prompt,q.response]))).size).toBe(3);
  for(const q of questions){const old=source.activities.find(a=>a.id===q.id);expect(old?.kind).toBe('question');if(old?.kind==='question'){expect(q.prompt).toBe(old.prompt);expect(q.response).toEqual(old.response);expect(q.visual).toEqual(old.visual);expect(q.skill).toBe(old.skill);}}
  const pages=l.activities.slice(1,7);expect(new Set(pages.map(a=>a.title)).size).toBe(6);
  pages.forEach((p,i)=>{expect(p).toMatchObject({kind:'explain',stage:'understand',screen:i+2});expect(p.mascot?.intro).toBeTruthy();if(p.kind!=='explain')throw Error();expect((p.prompt+p.blocks.filter(b=>b.type==='text').map(b=>b.type==='text'?b.text:'').join('')).length).toBeGreaterThan(65);if(p.interactive&&!String(p.interactive.tool.tool).startsWith('zip-'))expect(source.activities.some(a=>a.kind==='explore'&&a.tool===p.interactive.tool)).toBe(true);});
  if(source.activities.some(a=>a.kind==='explore'))expect(pages.some(a=>a.kind==='explain'&&(a.interactive||(a.additionalInteractives&&a.additionalInteractives.length)))).toBe(true);
  expect(l.completion.minCheckCorrect).toBeLessThanOrEqual(2);
 });
 it.each(FINAL_G3_IDS)('%s assigns its original homework',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);const expected=lessonHomework(id).map(s=>practiceFollowupId(id,s));expect(expected.length).toBeGreaterThan(0);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(expected));});
 it('plays a complete final-unit lesson and offers homework',async()=>{
  const l=LESSON_CONTENT['g3-u17-l1'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);
  const answer=(q:QuestionActivity)=>{if(q.response.type!=='choice')throw Error();fireEvent.click(screen.getAllByRole('radio')[q.response.options.findIndex(o=>o.id===q.response.answer)]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));};
  answer(l.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  for(const p of l.activities.slice(1,7)){expect(screen.getAllByRole('heading',{name:p.title}).length).toBeGreaterThan(0);expect(screen.getByRole('complementary',{name:'Axi'}).textContent).toContain(p.mascot!.intro);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}
  answer(l.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));answer(l.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
 });
 it('embeds an original fraction lab inside a teaching page',()=>{
  const l=LESSON_CONTENT['g3-u16-l1'];render(<LessonPlayer entry={getLessonEntry(l.id)!} lesson={l} backTo="/student/lessons"/>);
  const q=l.activities[0] as QuestionActivity;if(q.response.type!=='numeric')throw Error();fireEvent.change(screen.getByRole('textbox'),{target:{value:String(q.response.answer)}});fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  const lab=screen.getByRole('region',{name:'სამი თანაბარი ჯგუფი'});for(let i=1;i<=12;i++){fireEvent.click(within(lab).getByRole('button',{name:`საგანი ${i}`}));fireEvent.click(within(lab).getByRole('button',{name:`ჯგუფი ${Math.ceil(i/4)} — დაამატე`}));}expect(within(lab).getByRole('status').textContent).toContain('სწორია: თითოეულ ჯგუფში 4 საგანია');
 });
});
