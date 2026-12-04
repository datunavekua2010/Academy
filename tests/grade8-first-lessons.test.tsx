// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {Grade8FirstLesson} from '../src/lessons/Grade8FirstLesson';
import {PracticeProvider} from '../src/practice/PracticeProvider';
import {LESSON_CONTENT} from '../src/lessons/content';
import {GRADE8_DESIGNS} from '../src/lessons/grade8-design-data';
import {getLessonEntry,topicsForGrade} from '../src/lessons/catalog';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {LEARN_STORAGE_KEY,lessonProgressKey,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {Grade8Lab} from '../src/lessons/Grade8Labs';
const keys:Record<string,string[]>={
 'g8-u01-l2':['−2','4,8','<','5/8 < 3/4','√30','1,4 < √2 < 1,6','12','−2,5 < −√4 < 0 < 3/2 < √3'],
 'g8-u01-l3':['1','5','9','7','3,5','7','35 მ','−2'],
 'g8-u01-l4':['არა','არა','3x + 15','1','9','10','12','160'],
 'g8-u01-l5':['9 ლარი','5','3/8','7 და 8','π','13','5','−3'],
 'g8-u02-l1':['5×5×5','36','125','100000','9','−16','64 სმ³','ოთხი უარყოფითი მამრავლი წყვილებად დადებით ნამრავლებს იძლევა.'],
 'g8-u02-l2':['5⁵','4⁵','7²','10³','100','8x³','9/25','მაჩვენებლებს ვკრებთ'],
 'g8-u02-l3':['5⁶','x⁸','9x²','8/343','a⁷','9y⁴','m⁸','პირველში ვკრებთ, მეორეში ვამრავლებთ მაჩვენებლებს.'],
 'g8-u02-l4':['1','1','1/9','4/3','7/a³','1/25','1/9','უარყოფითი მაჩვენებელი შებრუნებას ნიშნავს: 1/16.'],
 'g8-u02-l5':['3,2×10⁴','7,2×10⁶','5,2×10⁻³','81000','1,2×10⁸','3×10⁴','5,5×10³','რათა არანულოვანი რიცხვის ჩანაწერი სტანდარტული და ერთმნიშვნელოვანი იყოს.'],
 'g8-u03-l1':['8','კი','13','11 მ','x = −5 ან x = 5','8 და 9','3√2','9'],
 'g8-u03-l2':['27','კი','7','8 სმ','−6','4 და 5','x = 9','უარყოფითი რიცხვის კუბი უარყოფითია.'],
 'g8-u03-l3':['4 და 5','7','კი','5 და 6','√26','კი','3,16','ისინი უცნობი ფესვის ცნობილ საზღვრებს გვაძლევს.'],
 'g8-u03-l4':['არა','9,4×10⁵','6,4×10⁻⁶','23500','2×10⁶','2×10⁴','5×10³','ათის დადებითი ხარისხის შებრუნებულს.'],
 'g8-u03-l5':['9 მ','x = −10 ან x = 10','5√3','5√5','10','6√2 სმ','4,24','ფიზიკური სიგრძე უარყოფითი ვერ იქნება.'],
};
const diagnostics:Record<string,string>={'g8-u01-l2':'−0,5','g8-u01-l3':'7','g8-u01-l4':'7×10 + 7×2','g8-u01-l5':'8','g8-u02-l1':'2×2×2×2','g8-u02-l2':'2⁷','g8-u02-l3':'3⁸','g8-u02-l4':'1','g8-u02-l5':'4,5×10⁵','g8-u03-l1':'9','g8-u03-l2':'5','g8-u03-l3':'6 და 7','g8-u03-l4':'8,3×10⁻⁵','g8-u03-l5':'14 სმ'};
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';document.body.style.overflow='';});
describe('Grade 8 lessons 2–15',()=>{
 it('contains eight distinct explanatory screens, individually keyed diagnostic feedback and the intended answer keys',()=>{
  expect(Object.keys(keys).every(id=>id in GRADE8_DESIGNS)).toBe(true);for(const [id,design] of Object.entries(GRADE8_DESIGNS).filter(([id])=>id in keys)){expect(design.pages).toHaveLength(8);expect(new Set(design.pages.map(p=>p.title)).size).toBe(8);expect(design.diagnostic.options).toHaveLength(4);expect(new Set(design.diagnostic.options).size).toBe(4);expect(design.diagnostic.feedback).toHaveLength(4);expect(design.diagnostic.options[design.diagnostic.answer]).toBe(diagnostics[id]);expect(getLessonEntry(id)?.planned).toBe(false);expect(hasLessonPracticeMapping(id)).toBe(false);const content=LESSON_CONTENT[id];expect(content.activities.filter(a=>a.kind==='explain')).toHaveLength(8);expect(content.activities.filter(a=>a.kind==='question'&&a.stage==='challenge')).toHaveLength(1);expect(content.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(8);design.pages.forEach((page,i)=>{expect(page.text.length).toBeGreaterThan(50);expect(page.example.length).toBeGreaterThan(8);expect(page.hint).toBeTruthy();expect(page.check.explanation.length, `${id} page ${i+1}: ${page.check.explanation}`).toBeGreaterThan(10);expect(new Set(page.check.options).size).toBe(page.check.options.length);expect(page.check.options[page.check.answer]).toBe(keys[id][i]);});}
  expect(topicsForGrade(8).flatMap(t=>t.units.flatMap(u=>u.lessons)).filter(e=>e.planned)).toHaveLength(0);
 });
 it.each(Object.entries(GRADE8_DESIGNS).filter(([id])=>id in keys))('%s plays an ungraded diagnostic and eight revisitable explanation screens with checks', (id,design)=>{
  window.location.hash=`#/student/lessons/${id}`;render(<StudentApp/>);expect(screen.getByText(/არ ფასდება/)).toBeTruthy();const diag=screen.getByRole('group',{name:design.diagnostic.prompt});const wrong=(design.diagnostic.answer+1)%4;fireEvent.click(within(diag).getByLabelText(design.diagnostic.options[wrong]));fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));expect(screen.getByRole('status').textContent).toContain(design.diagnostic.feedback[wrong]);fireEvent.click(within(diag).getByLabelText(design.diagnostic.options[design.diagnostic.answer]));fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));expect(screen.getByRole('status').textContent).toContain(design.diagnostic.feedback[design.diagnostic.answer]);expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  design.pages.forEach((page,i)=>{expect(screen.getByRole('heading',{name:page.title,level:1})).toBeTruthy();const section=screen.getByRole('heading',{name:'გაიგე თუ არა?'}).parentElement!;const right=page.check.options[page.check.answer];const wrong=page.check.options[(page.check.answer+1)%page.check.options.length];fireEvent.click(within(section).getByLabelText(wrong,{exact:true}));fireEvent.click(within(section).getByRole('button',{name:'შეამოწმე'}));expect(within(section).getByRole('status').textContent).toContain('ჯერ არ არის სწორი');fireEvent.click(within(section).getByLabelText(right,{exact:true}));fireEvent.click(within(section).getByRole('button',{name:'შეამოწმე'}));expect(within(section).getByRole('status').textContent).toContain(page.check.explanation);fireEvent.click(screen.getByRole('button',{name:i===7?'გაკვეთილის დასრულება':'გაგრძელება'}));});
  const row=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)];expect(row).toMatchObject({status:'completed',grade8Pages:{completed:[1,2,3,4,5,6,7,8],checks:[1,2,3,4,5,6,7,8]}});expect(screen.getByText(/არ ადასტურებს თემის სრულ ათვისებას/)).toBeTruthy();const refs=getLessonEntry(id)!.homeworkRefs!;refs.forEach(ref=>expect(screen.getByRole('button',{name:new RegExp(ref.code.replace('.','\\.'))})).toBeTruthy());expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();fireEvent.click(screen.getByRole('button',{name:'წინა გვერდი'}));expect(screen.getByRole('heading',{name:design.pages[7].title,level:1})).toBeTruthy();expect(JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)].status).toBe('completed');
 });

 it('keeps older draft progress separate from the redesigned lessons',()=>{
  const id='g8-u02-l1';localStorage.setItem(LEARN_STORAGE_KEY,JSON.stringify({[id]:{status:'completed',checkCorrect:2,checkTotal:2}}));resetProgressCache();window.location.hash=`#/student/lessons/${id}`;render(<StudentApp/>);expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0');fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));const data=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!);expect(data[id].status).toBe('completed');expect(data[lessonProgressKey(id)].grade8Pages.completed).toEqual([1]);expect(data[lessonProgressKey(id)].status).toBe('started');
 });
 it('preview of a later lesson never records progress or starts practice',()=>{
  const id='g8-u03-l5';window.location.hash=`#/preview/student/lessons/${id}`;render(<PracticeProvider mode="guest" studentId="" initialGrade={1}><Grade8FirstLesson entry={getLessonEntry(id)!} backTo="/student/lessons/g8-u03" preview/></PracticeProvider>);expect(screen.getByRole('button',{name:'პასუხის შემოწმება'}).hasAttribute('disabled')).toBe(true);for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/სავარჯიშოების დასაწყებად საჭიროა ანგარიში/)).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();
 });
 it('provides functioning keyboard/touch controls for number lines, exponent tiles, roots, cube and place-value exploration',()=>{
  const {rerender}=render(<Grade8Lab kind="line"/>);fireEvent.click(screen.getByRole('button',{name:'ერთი მარჯვნივ →'}));expect(screen.getByRole('status').textContent).toContain('წერტილი: 1');rerender(<Grade8Lab key="power" kind="powers"/>);fireEvent.change(screen.getByLabelText('ფუძე'),{target:{value:'-2'}});fireEvent.change(screen.getByLabelText('მაჩვენებელი'),{target:{value:'4'}});expect(screen.getByRole('status').textContent).toContain('= 16');fireEvent.change(screen.getByLabelText('მაჩვენებელი'),{target:{value:'-2'}});expect(screen.getByRole('status').textContent).toContain('1 / ((-2) × (-2))');fireEvent.change(screen.getByLabelText('ფუძე'),{target:{value:'0'}});expect(screen.getByRole('status').textContent).toContain('არ განვსაზღვრავთ');rerender(<Grade8Lab key="root" kind="root"/>);fireEvent.change(screen.getByLabelText('ფესვქვეშა რიცხვი'),{target:{value:'50'}});expect(screen.getByRole('status').textContent).toContain('7 < √50 < 8');rerender(<Grade8Lab key="cube" kind="cube"/>);fireEvent.change(screen.getByLabelText('წიბო'),{target:{value:'4'}});expect(screen.getByRole('status').textContent).toContain('= 64');rerender(<Grade8Lab key="scientific" kind="scientific"/>);fireEvent.change(screen.getByLabelText('კოეფიციენტი'),{target:{value:'4.5'}});fireEvent.change(screen.getByLabelText('ათის მაჩვენებელი'),{target:{value:'-3'}});expect(screen.getByRole('status').textContent).toContain('0,0045');expect(screen.getByLabelText('ათის ხარისხი -3: ციფრი 4')).toBeTruthy();expect(screen.getByLabelText('ათის ხარისხი -4: ციფრი 5')).toBeTruthy();
 });
});
