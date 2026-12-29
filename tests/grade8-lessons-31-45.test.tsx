// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {GRADE8_FUNCTIONS_DESIGNS} from '../src/lessons/grade8-functions-design';
import {Grade8FunctionsLabs} from '../src/lessons/Grade8FunctionsLabs';
import {Grade8FirstLesson} from '../src/lessons/Grade8FirstLesson';
import {PracticeProvider,usePractice} from '../src/practice/PracticeProvider';
import {getLessonEntry,topicsForGrade} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {lessonProgressKey,LEARN_STORAGE_KEY,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {generateBatch} from '../src/practice/generator';
import {startSession,submitAnswer} from '../src/practice/session';

// Hand-checked against the authored prompts and the supplied lesson specification.
const answers:Record<string,string[]>={
'g8-u07-l1':['7 და 10','<','შევსებული წერტილი 3-ზე','მარცხნივ','x ≤ 20','კი','არა','10 ლარი'],
'g8-u07-l2':['კი','x ≤ 10','x < 6','x ≤ 12','x > −4','ღია 8-ზე','x ≤ −4','17'],
'g8-u07-l3':['3','ორივე მხარეს 5-ის გამოკლება','x ≥ −4','x < 4','x ≥ 4','არა','x > −4','7 კმ'],
'g8-u07-l4':['კი','არა','ორივე','2 < x ≤ 8','−2 ≤ x < 4','არა','−2 ≤ x ≤ 5','18 ≤ t < 25'],
'g8-u07-l5':['x + 7 ≥ 20','6','არა','14','x < 6','უტოლობის ნიშანი შებრუნდება','x < −3','20'],
'g8-u08-l1':['4:6','8:5','2:3','2:5','6:9','10','21','24'],
'g8-u08-l2':['3 ლარი/კგ','1,5 ლარი','45 კმ/სთ','B','400','120','8 ცალი 12 ლარად','67,2 კმ'],
'g8-u08-l3':['კი','12','4','600 გ','20 კმ','არა','24','4 მ'],
'g8-u08-l4':['12 ლარი','3','12','6','მუშების რაოდენობისა და დროის ნამრავლი','6','8','2 საათი'],
'g8-u08-l5':['0,25','8%','30','150','90 ლარი','25%','300','440 ლარი'],
'g8-u09-l1':['9','არა','7','−1','3','13 ლარი','არა','5'],
'g8-u09-l2':['{3,4,5,6}','5','6','y = 3x + 1','8','არა','9','5'],
'g8-u09-l3':['(2,5)','2','y = 3x + 2','2','(0,3)','(1,3)','3','(2,0)'],
'g8-u09-l4':['მარცხნიდან მარჯვნივ კლებულობს','y = 3x + 1 და y = 3x − 4','(3,0)','2','y = 3x − 2','26','(3,7)','24 ლარი'],
'g8-u09-l5':['y = x²','4','9','5','y = 1/x','A(s) = s²','18','15']};
const diagnostics=['x ≥ 5','x > 5','x ≤ 5','2 < x ≤ 7','4n ≤ 30','3:2','50 კმ/სთ','12','120','30','11','{3,4,5,6}','y = 2x + 1','y = 5x − 3','y = x²'];
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';document.body.style.overflow='';});

describe('Grade 8 lessons 31–45',()=>{
 it('registers 15 diagnostics, 120 distinct worked pages, independently checked answer keys and 30 provisional IDs',()=>{
  expect(Object.keys(GRADE8_FUNCTIONS_DESIGNS)).toEqual(Object.keys(answers));for(const [i,[id,design]] of Object.entries(GRADE8_FUNCTIONS_DESIGNS).entries()){
   const entry=getLessonEntry(id)!;expect(entry.sequenceNumber).toBe(i+31);expect(entry.planned).toBe(false);expect(entry.homeworkRefs?.map(r=>r.code)).toEqual([`${entry.unitCode}.${i%5*2+1}`,`${entry.unitCode}.${i%5*2+2}`]);expect(hasLessonPracticeMapping(id)).toBe(false);expect(LESSON_CONTENT[id].status).toBe('published');expect(design.diagnostic.options).toHaveLength(4);expect(new Set(design.diagnostic.options).size).toBe(4);expect(design.diagnostic.feedback).toHaveLength(4);expect(design.diagnostic.options[design.diagnostic.answer]).toBe(diagnostics[i]);expect(design.pages).toHaveLength(8);expect(new Set(design.pages.map(p=>p.title)).size).toBe(8);const activities=LESSON_CONTENT[id].activities;expect(activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(activities.filter(a=>a.kind==='question'&&a.stage==='challenge')).toHaveLength(0);expect(activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);design.pages.forEach((p,j)=>{expect(p.text.length,`${id}:${j+1}`).toBeGreaterThan(35);expect(p.example.length).toBeGreaterThan(8);expect(p.hint).toBeTruthy();expect(p.check.explanation.length).toBeGreaterThan(10);expect(new Set(p.check.options).size).toBe(p.check.options.length);expect(p.check.options[p.check.answer],`${id}:${j+1}`).toBe(answers[id][j]);});
  }expect(topicsForGrade(8).flatMap(t=>t.units.flatMap(u=>u.lessons)).filter(e=>e.planned)).toHaveLength(0);
 });
  it.each(Object.entries(GRADE8_FUNCTIONS_DESIGNS))('%s follows the Grade 9 layout', (id) => {
    const lesson = LESSON_CONTENT[id]!;
    expect(lesson.screenCount).toBe(10);
    expect(lesson.activities.filter(a=>a.kind==='explain')).toHaveLength(9);
    expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);
    expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);
    expect(lesson.completion.minCheckCorrect).toBe(2);
  });
 it('tests inequality answer choices against boundary values and original expressions',()=>{
  const cases:Array<[string,number,(x:number)=>boolean,(x:number)=>boolean]>=[['g8-u07-l2',1,x=>x-3<=7,x=>x<=10],['g8-u07-l2',2,x=>3*x<18,x=>x<6],['g8-u07-l2',3,x=>x/4<=3,x=>x<=12],['g8-u07-l2',4,x=>-2*x<8,x=>x>-4],['g8-u07-l2',6,x=>-3*x>=12,x=>x<=-4],['g8-u07-l3',2,x=>-4*x+2<=18,x=>x>=-4],['g8-u07-l3',3,x=>5*x+2<3*x+10,x=>x<4],['g8-u07-l3',4,x=>2*(x+3)>=14,x=>x>=4],['g8-u07-l3',6,x=>-2*x+6<14,x=>x>-4],['g8-u07-l4',3,x=>4<x+2&&x+2<=10,x=>2<x&&x<=8],['g8-u07-l4',4,x=>-8<-2*x&&-2*x<=4,x=>-2<=x&&x<4],['g8-u07-l4',6,x=>-4<=2*x&&2*x<=10,x=>-2<=x&&x<=5],['g8-u07-l5',4,x=>5+2*x<11+x,x=>x<6],['g8-u07-l5',6,x=>-5*x>15,x=>x<-3]];
  const read=(s:string,x:number)=>{const text=s.replace(/−/g,'-'),single=text.match(/^x\s*(≤|≥|<|>)\s*(-?\d+)$/),compound=text.match(/^(-?\d+)\s*(≤|<)\s*x\s*(≤|<)\s*(-?\d+)$/);const cmp=(a:number,op:string,b:number)=>op==='≤'?a<=b:op==='≥'?a>=b:op==='<'?a<b:a>b;if(single)return cmp(x,single[1],Number(single[2]));if(compound)return cmp(Number(compound[1]),compound[2],x)&&cmp(x,compound[3],Number(compound[4]));throw Error(`unhandled option ${s}`);};
  for(const [id,i,original,solution] of cases){const check=GRADE8_FUNCTIONS_DESIGNS[id].pages[i].check;expect(check.options[check.answer]).toBe(answers[id][i]);for(let x=-12;x<=12;x+=.5)expect(solution(x),`${id}:${i+1}, x=${x}`).toBe(original(x));for(let j=0;j<check.options.length;j++){const equivalent=Array.from({length:49},(_,i)=>i/2-12).every(x=>read(check.options[j],x)===original(x));expect(equivalent,`${id}:${i+1}, ${check.options[j]}`).toBe(j===check.answer);}}
 });
 it('checks supplied proportion, function, graph and discount computations independently',()=>{
  expect(6/4).toBe(3/2);expect(12/18).toBe(2/3);expect(4/7).toBe(12/21);expect(42/2.5*4).toBeCloseTo(67.2);expect(5*24).toBe(8*15);expect(4*12).toBe(8*6);expect(500*.8*1.1).toBeCloseTo(440);expect((100-80)/80*100).toBe(25);expect(2*4+3).toBe(11);expect([1,2,3,4].map(x=>x+2)).toEqual([3,4,5,6]);expect((9-3)/(5-2)).toBe(2);expect(3*4+12).toBe(5*4+4);expect(5**2-2*5).toBe(15);expect((-3)**2).toBe(9);
 });
 it('renders keyboard and touch controls with correct endpoint, ratio, rate, percentage and function output',()=>{
  const {rerender}=render(<Grade8FunctionsLabs kind="inequality"/>);fireEvent.change(screen.getByLabelText('საზღვარი'),{target:{value:'3'}});fireEvent.click(screen.getByLabelText(/საზღვრის ჩართვა/));expect(screen.getByRole('status').textContent).toContain('x ≥ 3');fireEvent.change(screen.getByLabelText('მიმართულება'),{target:{value:'<'}});expect(screen.getByRole('status').textContent).toContain('x ≤ 3');
  rerender(<Grade8FunctionsLabs key="balance" kind="inequalityBalance"/>);fireEvent.change(screen.getByLabelText('მაგალითი'),{target:{value:'negative'}});fireEvent.click(screen.getByRole('button',{name:'ორივე მხარე ×(−1)'}));expect(screen.getByRole('status').textContent).toContain('2x + 0 > -8');
  rerender(<Grade8FunctionsLabs key="interval" kind="interval"/>);expect(screen.getByRole('status').textContent).toContain('2 < x ≤ 7');fireEvent.change(screen.getByLabelText('პირობა'),{target:{value:'or'}});expect(screen.getByRole('status').textContent).toContain('x < 2 ან x ≥ 7');fireEvent.change(screen.getByLabelText('მეორე საზღვარი'),{target:{value:'2'}});fireEvent.change(screen.getByLabelText('პირობა'),{target:{value:'and'}});expect(screen.getByRole('status').textContent).toContain('შუალედი ცარიელია');
  rerender(<Grade8FunctionsLabs key="ratio" kind="ratio"/>);fireEvent.change(screen.getByLabelText('მასშტაბის ფაქტორი'),{target:{value:'3'}});expect(screen.getByRole('status').textContent).toContain('2:5 = 6:15');
  rerender(<Grade8FunctionsLabs key="rate" kind="rate"/>);expect(screen.getByRole('status').textContent).toContain('45 კმ/სთ');fireEvent.change(screen.getByLabelText('დრო საათებში'),{target:{value:'6'}});expect(screen.getByRole('status').textContent).toContain('30 კმ/სთ');
  rerender(<Grade8FunctionsLabs key="percent" kind="percent"/>);expect(screen.getByRole('img').getAttribute('aria-label')).toContain('25 შეფერილი');expect(screen.getByRole('status').textContent).toContain('90 ლარი');fireEvent.change(screen.getByLabelText('პროცენტი'),{target:{value:'50'}});expect(screen.getByRole('status').textContent).toContain('60 ლარი');
  rerender(<Grade8FunctionsLabs key="function" kind="function"/>);fireEvent.change(screen.getByLabelText('შეყვანა x'),{target:{value:'3'}});expect(screen.getByRole('status').textContent).toContain('y = 7');fireEvent.change(screen.getByLabelText('ფუნქციის წესი'),{target:{value:'quadratic'}});expect(screen.getByRole('status').textContent).toContain('y = 9');fireEvent.change(screen.getByLabelText('ფუნქციის წესი'),{target:{value:'reciprocal'}});fireEvent.change(screen.getByLabelText('შეყვანა x'),{target:{value:'0'}});expect(screen.getByRole('status').textContent).toContain('განსაზღვრული არ არის');
 });
 it('all 30 referenced subtopics generate a playable session with a valid answer',()=>{const refs=Object.keys(GRADE8_FUNCTIONS_DESIGNS).flatMap(id=>getLessonEntry(id)!.homeworkRefs!);expect(refs).toHaveLength(30);for(const ref of refs){const questions=generateBatch(ref,4,{seed:2026});expect(questions.length,ref.code).toBe(4);const session=startSession(ref,questions),q=session.questions[session.queue[0]];expect(submitAnswer(session,q.answer)?.result.correct,ref.code).toBe(true);}});
  it.each([['g8-u07-l1',0],['g8-u07-l1',1],['g8-u08-l5',0],['g8-u08-l5',1],['g8-u09-l5',0],['g8-u09-l5',1]] as const)('%s practice reference %i is a playable subtopic', async (id, index) => {
    const ref = getLessonEntry(id)!.homeworkRefs![index];
    expect(generateBatch(ref, 4, { seed: 2026 }).length, ref.code).toBe(4);
  });
 it('keeps completion and correct checks separate, and never replaces an unfinished practice session',()=>{
  const entry=getLessonEntry('g8-u09-l5')!,prior=getLessonEntry('g8-u07-l1')!.homeworkRefs![0];
  function ExistingSession(){const {startPractice,session}=usePractice();return <><button type="button" onClick={()=>startPractice(prior)}>დაწყებული ვარჯიში</button><p data-testid="active-ref">{session?.ref.subtopicId}</p></>;}
  render(<PracticeProvider mode="demo" studentId="student" initialGrade={8}><ExistingSession/><Grade8FirstLesson entry={entry} backTo="/student/lessons/g8-u09"/></PracticeProvider>);fireEvent.click(screen.getByRole('button',{name:'დაწყებული ვარჯიში'}));for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));const row=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(entry.id)];expect(row.grade8Pages.completed).toEqual([1,2,3,4,5,6,7,8]);expect(row.grade8Pages.checks).toEqual([]);for(const ref of entry.homeworkRefs!)expect(screen.getByRole('button',{name:new RegExp(ref.code.replace('.','\\.'))}).hasAttribute('disabled')).toBe(true);expect(screen.getByTestId('active-ref').textContent).toBe(prior.subtopicId);
 });
 it('guest preview is nonblocking and never records progress or creates homework',()=>{const id='g8-u09-l5';render(<PracticeProvider mode="guest" studentId="" initialGrade={1}><Grade8FirstLesson entry={getLessonEntry(id)!} backTo="/student/lessons/g8-u09" preview/></PracticeProvider>);expect(screen.getByRole('button',{name:'პასუხის შემოწმება'}).hasAttribute('disabled')).toBe(true);for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/სავარჯიშოების დასაწყებად საჭიროა ანგარიში/)).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();});
});
