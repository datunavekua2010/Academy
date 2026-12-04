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
 it.each(REDESIGNED_G6_IDS.slice(0,5))('%s keeps source questions, labs, homework and six teaching pages',id=>{const lesson=LESSON_CONTENT[id],source=g6FirstLessons.find(l=>l.id===id)!;expect(source).toBeTruthy();expect(lesson.screenCount).toBe(10);expect(lesson.activities).toHaveLength(9);expect(lessonHomework(id)).toEqual(GRADE6_HOMEWORK[id]);const questions=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question');expect(questions.map(q=>q.stage)).toEqual(['challenge','check','check']);expect(questions.map(q=>q.screen)).toEqual([1,8,9]);expect(new Set(questions.map(q=>q.prompt)).size).toBe(3);for(const q of questions){const old=source.activities.find(a=>a.id===q.id);expect(old?.kind).toBe('question');if(old?.kind==='question'){expect(q.response).toEqual(old.response);expect(q.prompt).toBe(old.prompt);expect(q.skill).toBe(old.skill);if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');}}const pages=lesson.activities.slice(1,7);expect(new Set(pages.map(p=>p.title)).size).toBe(6);pages.forEach((p,i)=>{expect(p).toMatchObject({kind:'explain',screen:i+2,stage:'understand'});expect(p.prompt.length).toBeGreaterThan(75);expect(p.mascot?.intro).toBeTruthy();});const labs=source.activities.filter(a=>a.kind==='explore');for(const lab of labs){if(lab.kind!=='explore')continue;expect(pages.some(p=>p.kind==='explain'&&p.interactive?.tool===lab.tool)).toBe(true);}});
 it('does not score the opening and retains first-attempt check results',()=>{const id='g6-u20-l1',l=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={l} backTo="/student/lessons"/>);answer(l.activities[0] as QuestionActivity,true);fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));answer(l.activities[0] as QuestionActivity);advance();for(let i=0;i<6;i++)advance();answer(l.activities[7] as QuestionActivity,true);fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));answer(l.activities[7] as QuestionActivity);advance();answer(l.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText('2 / 2')).toBeTruthy();const saved=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)];expect(saved.checkTotal).toBe(2);expect(saved.skills.g6U01_1).toEqual({firstCorrect:0,total:1});expect(saved.skills.g6U01_2).toEqual({firstCorrect:1,total:1});});
});
