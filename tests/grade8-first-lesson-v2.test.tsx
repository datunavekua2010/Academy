// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {Grade8FirstLesson,FIRST_G8_PAGES} from '../src/lessons/Grade8FirstLesson';
import {LESSON_CONTENT} from '../src/lessons/content';
import {getLessonEntry} from '../src/lessons/catalog';
import {PracticeProvider} from '../src/practice/PracticeProvider';
import {LEARN_STORAGE_KEY,lessonProgressKey,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';

beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='#/student/lessons/g8-u01-l1';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';});
const next=()=>fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
const saved=()=>JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)||'{}')[lessonProgressKey('g8-u01-l1')];

describe('Grade 8 lesson 1 redesigned experience',()=>{
 it('has eight unique authored explanation screens with distinct examples and checks',()=>{expect(FIRST_G8_PAGES).toHaveLength(8);expect(new Set(FIRST_G8_PAGES.map(p=>p.title)).size).toBe(8);for(const page of FIRST_G8_PAGES){expect(page.text.length).toBeGreaterThan(70);expect(page.example.length).toBeGreaterThan(15);expect(page.tool.prompt).toBeTruthy();expect(page.hint).toBeTruthy();expect(page.check.prompt).toBeTruthy();expect(page.check.options[page.check.answer]).toBeTruthy();expect(page.check.explanation).toBeTruthy();}});
 it('keeps the eight authored pages and adds the Grade 9 recap and check screens',()=>{
  const lesson=LESSON_CONTENT['g8-u01-l1']!;
  expect(lesson.screenCount).toBe(10);
  expect(lesson.activities.filter(a=>a.kind==='explain').map(a=>a.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
  expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='practice').map(a=>a.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
  expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check').map(a=>a.screen)).toEqual([10,10,10]);
  expect(lesson.activities.filter(a=>a.kind==='explain')[0].blocks.some(b=>b.type==='demo')).toBe(true);
  expect(lesson.activities.find(a=>a.id==='check-1')?.kind==='question' && (lesson.activities.find(a=>a.id==='check-1') as {prompt:string}).prompt).toContain('რომელი რიცხვი');
 });
 it('shows the first screen with explanation, visual demo and practice question in the player',()=>{
  render(<StudentApp/>);
  expect(screen.getByRole('heading',{name:FIRST_G8_PAGES[0].title})).toBeTruthy();
  expect(screen.getByRole('img',{name:/ანიმაციური დემონსტრაცია/})).toBeTruthy();
 });
 it('guest preview is read-only and does not save page progress',()=>{
  window.location.hash='#/preview/student/lessons/g8-u01-l1';render(<PracticeProvider mode="guest" studentId="" initialGrade={1}><Grade8FirstLesson entry={getLessonEntry('g8-u01-l1')!} backTo="/student/lessons/g8-u01" preview/></PracticeProvider>);expect(screen.getByRole('button',{name:'პასუხის შემოწმება'}).hasAttribute('disabled')).toBe(true);for(let i=0;i<8;i++)next();fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/სავარჯიშოების დასაწყებად საჭიროა ანგარიში/)).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();expect(screen.getByRole('link',{name:/ბლოკზე დაბრუნება/}).getAttribute('href')).toBe('#/preview/student/lessons/g8-u01');
 });
});
