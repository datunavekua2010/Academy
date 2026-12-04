// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {Grade8FirstLesson,FIRST_G8_PAGES} from '../src/lessons/Grade8FirstLesson';
import {getLessonEntry} from '../src/lessons/catalog';
import {PracticeProvider} from '../src/practice/PracticeProvider';
import {LEARN_STORAGE_KEY,lessonProgressKey,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';

beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='#/student/lessons/g8-u01-l1';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';});
const next=()=>fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
const saved=()=>JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)||'{}')[lessonProgressKey('g8-u01-l1')];

describe('Grade 8 lesson 1 redesigned experience',()=>{
 it('has eight unique authored explanation screens with distinct examples and checks',()=>{expect(FIRST_G8_PAGES).toHaveLength(8);expect(new Set(FIRST_G8_PAGES.map(p=>p.title)).size).toBe(8);for(const page of FIRST_G8_PAGES){expect(page.text.length).toBeGreaterThan(70);expect(page.example.length).toBeGreaterThan(15);expect(page.tool.prompt).toBeTruthy();expect(page.hint).toBeTruthy();expect(page.check.prompt).toBeTruthy();expect(page.check.options[page.check.answer]).toBeTruthy();expect(page.check.explanation).toBeTruthy();}});
 it('gives specific ungraded diagnostic feedback, permits unlimited retries and never stores diagnostic as mastery',()=>{
  render(<StudentApp/>);expect(screen.getByText(/არ ფასდება/)).toBeTruthy();for(const [answer,feedback] of [['0,75','0,75 = 3/4'],['−4','−4 = −4/1'],['0,333…','0,333… = 1/3'],['√2','√2 ირაციონალურია']] as const){fireEvent.click(screen.getByLabelText(answer));fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));expect(screen.getByRole('status').textContent).toContain(feedback);}expect(saved()).toBeUndefined();next();expect(screen.getByRole('heading',{name:FIRST_G8_PAGES[0].title})).toBeTruthy();expect(saved()).toBeUndefined();
 });
 it('checks the number map, records understanding separately, permits revisiting without losing progress, and offers only voluntary provisional practice',async()=>{
  render(<StudentApp/>);next();fireEvent.click(screen.getByRole('button',{name:'მინიშნება'}));expect(screen.getByText(FIRST_G8_PAGES[0].hint)).toBeTruthy();const first=screen.getByRole('group',{name:'−7'});for(const label of ['მთელი','რაციონალური','ნამდვილი'])fireEvent.click(within(first).getByLabelText(label,{exact:true}));const tool=screen.getByRole('heading',{name:'გამოიკვლიე'}).parentElement!;fireEvent.click(within(tool).getByRole('button',{name:'შეამოწმე'}));expect(within(tool).getByRole('status').textContent).toContain('სწორია');
  const check=screen.getByRole('heading',{name:'გაიგე თუ არა?'}).parentElement!;fireEvent.click(within(check).getByLabelText('არა'));fireEvent.click(within(check).getByRole('button',{name:'შეამოწმე'}));expect(within(check).getByRole('status').textContent).toContain('n/1');fireEvent.click(within(check).getByLabelText('კი'));fireEvent.click(within(check).getByRole('button',{name:'შეამოწმე'}));expect(saved().grade8Pages).toEqual({completed:[],checks:[1]});next();expect(saved().grade8Pages).toEqual({completed:[1],checks:[1]});fireEvent.click(screen.getByRole('button',{name:'წინა გვერდი'}));expect(screen.getByRole('heading',{name:FIRST_G8_PAGES[0].title})).toBeTruthy();expect(saved().grade8Pages).toEqual({completed:[1],checks:[1]});next();
  for(let page=2;page<=8;page++){expect(screen.getByRole('heading',{name:FIRST_G8_PAGES[page-1].title})).toBeTruthy();if(page<8)next();else fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));}
  expect(saved()).toMatchObject({status:'completed',grade8Pages:{completed:[1,2,3,4,5,6,7,8],checks:[1]}});expect(screen.getByText(/ეს შედეგი არ ადასტურებს თემის სრულ ათვისებას/)).toBeTruthy();expect(screen.getByText(/ავტომატური საშინაო დავალება არ იქმნება/)).toBeTruthy();expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:/U01.1/}));await waitFor(()=>expect(window.location.hash).toBe('#/student/practice'));expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();
 });
 it('matches rational equivalents, builds a fraction and square with usable controls',()=>{
  render(<StudentApp/>);next();next();for(const [label,value] of [['5-ის ტოლი წილადი','0'],['−3-ის ტოლი წილადი','1'],['0,4-ის ტოლი წილადი','0'],['0,125-ის ტოლი წილადი','1']])fireEvent.change(screen.getByLabelText(label),{target:{value}});const matching=screen.getByRole('heading',{name:'გამოიკვლიე'}).parentElement!;fireEvent.click(within(matching).getByRole('button',{name:'შეამოწმე'}));expect(within(matching).getByRole('status').textContent).toContain('სწორია');next();fireEvent.change(screen.getByLabelText('მრიცხველი'),{target:{value:'8'}});fireEvent.change(screen.getByLabelText('მნიშვნელი'),{target:{value:'100'}});const fraction=screen.getByRole('heading',{name:'გამოიკვლიე'}).parentElement!;fireEvent.click(within(fraction).getByRole('button',{name:'შეამოწმე'}));expect(within(fraction).getByRole('status').textContent).toContain('სწორია');next();next();next();fireEvent.change(screen.getByRole('slider',{name:'კვადრატის გვერდის სიგრძე'}),{target:{value:'5'}});expect(screen.getByLabelText('5 × 5: 25 უჯრა')).toBeTruthy();expect(screen.getByText(/5 × 5 = 25/)).toBeTruthy();
 });
 it('guest preview is read-only and does not save page progress',()=>{
  window.location.hash='#/preview/student/lessons/g8-u01-l1';render(<PracticeProvider mode="guest" studentId="" initialGrade={1}><Grade8FirstLesson entry={getLessonEntry('g8-u01-l1')!} backTo="/student/lessons/g8-u01" preview/></PracticeProvider>);expect(screen.getByRole('button',{name:'პასუხის შემოწმება'}).hasAttribute('disabled')).toBe(true);for(let i=0;i<8;i++)next();fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/სავარჯიშოების დასაწყებად საჭიროა ანგარიში/)).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();expect(screen.getByRole('link',{name:/ბლოკზე დაბრუნება/}).getAttribute('href')).toBe('#/preview/student/lessons/g8-u01');
 });
});
