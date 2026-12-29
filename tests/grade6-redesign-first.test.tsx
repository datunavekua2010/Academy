// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g6FirstLessons} from '../src/lessons/content/g6-first-lessons';
import {REDESIGNED_G6_IDS} from '../src/lessons/content/g6-redesign';
import {allLessonEntries,getLessonEntry} from '../src/lessons/catalog';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {GRADE6_HOMEWORK} from '../src/lessons/grade6Foundations';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {LEARN_STORAGE_KEY,lessonProgressKey,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';
import type {QuestionActivity} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache();});
function answer(q:QuestionActivity,wrong=false){if(q.response.type!=='choice')throw Error('expected choice');const r=q.response;fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>wrong?o.id!==r.answer:o.id===r.answer)]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
function advance(){fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}
describe('Grade 6 foundations redesign',()=>{
 it('keeps canonical foundations catalog titles and IDs without duplicate pattern aliases',()=>{const entries=allLessonEntries().filter(e=>e.grade===6);expect(entries).toHaveLength(80);expect(new Set(entries.map(e=>e.id)).size).toBe(80);expect(getLessonEntry('g6-u20-l1')?.title).toContain('ნატურალური');});
 it.each(REDESIGNED_G6_IDS.slice(0,5))('%s keeps source questions and uses the Grade 9 ten-screen layout',id=>{const lesson=LESSON_CONTENT[id],source=g6FirstLessons.find(l=>l.id===id)!;expect(source).toBeTruthy();expect(lesson.screenCount).toBe(10);expect(lessonHomework(id)).toEqual(GRADE6_HOMEWORK[id]);
  const pages=lesson.activities.filter(a=>a.kind==='explain');expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
  const first=pages[0]!;expect(first.blocks?.some(b=>b.type==='demo'&&b.src===`/lessons/g6/${id}.svg`)).toBe(true);
  expect(new Set(pages.slice(0,6).map(p=>p.title)).size).toBe(6);for(const p of pages){expect(p.prompt.length,id+'/'+p.title).toBeGreaterThan(10);expect(p.mascot?.intro).toBeTruthy();}for(const p of pages.slice(0,6))expect(p.prompt.length,id+'/'+p.title).toBeGreaterThan(50);
  const practices=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
  const checks=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');}
  const allQuestions=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question');
  for(const old of source.activities.filter(a=>a.kind==='question'&&/^(?:warm|check-[01])$/.test(a.id))){if(old.kind!=='question')continue;const kept=allQuestions.find(q=>q.prompt===old.prompt);expect(kept,id+'/'+old.id).toBeTruthy();if(kept){expect(kept.skill).toBe(old.skill);expect(kept.response).toEqual(old.response);}}
  const labs=source.activities.filter(a=>a.kind==='explore');for(const lab of labs){if(lab.kind!=='explore')continue;const embedded=pages.flatMap(p=>[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]);expect(embedded.some(x=>x.tool===lab.tool),id+'/'+lab.id).toBe(true);}
 });
 it('plays the ten-screen lesson and scores only the three checks',()=>{const id='g6-u20-l1',l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);let firstCheck=true;for(let i=0;i<l.activities.length;i++){const a=l.activities[i]!;if(a.kind==='question'){if(a.stage==='check'&&firstCheck){answer(a,true);fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));answer(a);firstCheck=false;}else answer(a);}fireEvent.click(screen.getByRole('button',{name:i===l.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));}expect(screen.getByText('3 / 3')).toBeTruthy();const saved=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)];expect(saved.checkTotal).toBe(3);expect(saved.status).toBe('completed');});
});
