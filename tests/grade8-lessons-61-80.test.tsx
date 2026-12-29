// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {GRADE8_YEAR_END_DESIGNS} from '../src/lessons/grade8-year-end-design';
import {Grade8YearEndLabs} from '../src/lessons/Grade8YearEndLabs';
import {Grade8FirstLesson} from '../src/lessons/Grade8FirstLesson';
import {PracticeProvider,usePractice} from '../src/practice/PracticeProvider';
import {getLessonEntry,topicsForGrade} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {lessonProgressKey,LEARN_STORAGE_KEY,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {generateBatch} from '../src/practice/generator';
import {startSession,submitAnswer} from '../src/practice/session';

// Reviewed separately against the prompts and the original specification.
const keys:Record<string,string[]>={
'g8-u13-l1':['3','ტოლფერდა','მართკუთხა','60°','30°','70°','68°','40°, 60°, 80°'],
'g8-u13-l2':['115°','115°','20','კი','არა','4 < x < 16','75°','6'],
'g8-u13-l3':['კი','DE','SSS','∠A','ASA','მართი კუთხის მოპირდაპირედ','არა','40°'],
'g8-u13-l4':['პირობით ან შესაბამისი წესით','DF','SSS','∠A','ორ მოცემულ კუთხეს შორის','5','6','30'],
'g8-u13-l5':['ტოლი','70°','AC და AB','არა','(8,3)','ზომები შეიძლება განსხვავდებოდეს','50°','9 სმ'],
'g8-u14-l1':['არა','3','10 სმ','4 სმ','40°','5','21 სმ','20 სმ და 25 სმ'],
'g8-u14-l2':['DE','15','8','ორი შესაბამისი კუთხე ტოლია','7,5 მ','კი','14 სმ','12 მ'],
'g8-u14-l3':['კი','(4,6)','(4,8)','(3,2)','(−6,3)','9','(6,−4)','(−3,4)'],
'g8-u14-l4':['ჰომოთეტია','(6,2)','(5,2)','(−3,2)','(3,0)','(1,3)','(−1,4)','(2,3)'],
'g8-u14-l5':['4','90°','გადატანა','არა','9','(−4,1)','(3,2)','(4,−1)'],
'g8-u15-l1':['მართი კუთხის მოპირდაპირე','a² + b² = c²','25','13 სმ','2√5','არა','17','30 სმ'],
'g8-u15-l2':['13','a = √(c² − b²)','12 სმ','არა','√21','12 მ','24','3√34 მ'],
'g8-u15-l3':['3,4,5','კი','6,8,10','არა','კი','17','29','26'],
'g8-u15-l4':['დიაგონალი','10 სმ','5','7√2 სმ','10 მ','50 სმ','25 სმ','29 მ'],
'g8-u15-l5':['კვადრატების გამოკლება','25','12','10','8 მ','დაახლოებით 10,30','10','18 მ'],
'g8-u16-l1':['3','4','4','2','4','3','6','6'],
'g8-u16-l2':['ლურჯი','6','1','ერთ დაკვირვებულ წყვილს','დადებითი','არა','10','6'],
'g8-u16-l3':['6','3','1/2','0','0,7','3/5','1/3','1/12'],
'g8-u16-l4':['0,7','2/10','კი','1/4','1/2','0','3/5','30%'],
'g8-u16-l5':['4','10','1/3','10 000','5','30','4','75%']};
const diagnostics=['60°','115°','ტოლია','ორი ტოლი გვერდი და მათ შორის ტოლი კუთხე','70°','3','15','(4,6)','(−2,3)','ჰომოთეტია','5 სმ','12 სმ','6,8,10','10 სმ','12 სმ','4','8','1/2','14/20','2'];
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';document.body.style.overflow='';});
describe('Grade 8 lessons 61–80',()=>{
 it('registers 20 diagnostics, 160 pages, reviewed answer keys and original 40 practice IDs',()=>{
  expect(Object.keys(GRADE8_YEAR_END_DESIGNS)).toEqual(Object.keys(keys));for(const [i,[id,design]] of Object.entries(GRADE8_YEAR_END_DESIGNS).entries()){
   const entry=getLessonEntry(id)!;expect(entry.sequenceNumber).toBe(i+61);expect(entry.planned).toBe(false);expect(entry.homeworkRefs?.map(r=>r.code)).toEqual([`${entry.unitCode}.${i%5*2+1}`,`${entry.unitCode}.${i%5*2+2}`]);expect(hasLessonPracticeMapping(id)).toBe(false);expect(LESSON_CONTENT[id].status).toBe('published');expect(design.diagnostic.options).toHaveLength(4);expect(new Set(design.diagnostic.options).size).toBe(4);expect(design.diagnostic.feedback).toHaveLength(4);expect(design.diagnostic.options[design.diagnostic.answer]).toBe(diagnostics[i]);expect(design.pages).toHaveLength(8);expect(new Set(design.pages.map(p=>p.title)).size).toBe(8);const activities=LESSON_CONTENT[id].activities;expect(activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(activities.filter(a=>a.kind==='question'&&a.stage==='challenge')).toHaveLength(0);expect(activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);design.pages.forEach((p,j)=>{expect(p.text.length,`${id}:${j+1}`).toBeGreaterThan(30);expect(p.example.length,`${id}:${j+1}`).toBeGreaterThan(8);expect(p.hint).toBeTruthy();expect(p.check.explanation.length,`${id}:${j+1}`).toBeGreaterThan(10);expect(new Set(p.check.options).size).toBe(p.check.options.length);expect(p.check.options[p.check.answer],`${id}:${j+1}`).toBe(keys[id][j]);});
  }expect(topicsForGrade(8).flatMap(t=>t.units.flatMap(u=>u.lessons)).filter(e=>e.planned)).toHaveLength(0);
 });
  it.each(Object.entries(GRADE8_YEAR_END_DESIGNS))('%s follows the Grade 9 layout', (id) => {
    const lesson = LESSON_CONTENT[id]!;
    expect(lesson.screenCount).toBe(10);
    expect(lesson.activities.filter(a=>a.kind==='explain')).toHaveLength(9);
    expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);
    expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);
    expect(lesson.completion.minCheckCorrect).toBe(2);
  });
 it('checks angle sums, similarity, rotations, Pythagorean results and statistics independently',()=>{
  expect(55+65+60).toBe(180);expect(40+60+80).toBe(180);expect(90+35+55).toBe(180);expect(44+2*68).toBe(180);expect(45+70).toBe(115);expect([6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].every(x=>x>13-8&&x<13+8)).toBe(true);expect(15/6).toBe(2.5);expect(8*2.5).toBe(20);expect(10*2.5).toBe(25);expect(1.6/2*15).toBe(12);expect([-3*2,4*2]).toEqual([-6,8]);expect([2,-3].map((n,i)=>i===0?n:-n)).toEqual([2,3]);expect(9**2+12**2).toBe(15**2);expect(13**2-5**2).toBe(12**2);expect(8**2+15**2).toBe(17**2);expect(20**2+21**2).toBe(29**2);expect(9**2+15**2).toBe(9*34);expect(36**2+27**2).toBe(45**2);expect(36+27-45).toBe(18);expect((2+3+4+5+100)/5).toBe(22.8);expect(14/20).toBe(.7);expect(6/8).toBe(.75);
  // The 5,7,9 SSS example cannot have an angle exactly 40°. It is a separate example.
  const angle=Math.acos((5**2+7**2-9**2)/(2*5*7))*180/Math.PI;expect(angle).not.toBeCloseTo(40,1);expect(GRADE8_YEAR_END_DESIGNS['g8-u13-l3'].pages[7].example).toContain('AB=DE, BC=EF, AC=DF');expect(GRADE8_YEAR_END_DESIGNS['g8-u13-l3'].pages[7].example).not.toContain('5,7,9');
 });
 it('supports valid and invalid triangles, labelled transformations, right triangles and real trial records',()=>{
  const {rerender}=render(<Grade8YearEndLabs kind="triangle"/>);expect(screen.getByRole('status').textContent).toContain('ტოლფერდა');fireEvent.change(screen.getByLabelText('გვერდი c'),{target:{value:'10'}});expect(screen.getByRole('status').textContent).toContain('სამკუთხედი არ არსებობს');fireEvent.change(screen.getByLabelText('გვერდი c'),{target:{value:'5'}});expect(screen.getByRole('status').textContent).toContain('ტოლგვერდა');
  rerender(<Grade8YearEndLabs key="transform" kind="transform"/>);expect(screen.getByRole('status').textContent).toContain('A′(3;4)');fireEvent.change(screen.getByLabelText('გარდაქმნა'),{target:{value:'cw'}});expect(screen.getByRole('status').textContent).toContain('წერტილი (2;3) → (3;-2)');fireEvent.change(screen.getByLabelText('გარდაქმნა'),{target:{value:'dilate'}});expect(screen.getByRole('status').textContent).toContain('ფართობისა 4');fireEvent.change(screen.getByLabelText('მასშტაბი'),{target:{value:'0.5'}});expect(screen.getByRole('status').textContent).toContain('A′(0,5;0,5)');
  rerender(<Grade8YearEndLabs key="pythagoras" kind="pythagoras"/>);expect(screen.getByRole('status').textContent).toContain('= 25');expect(screen.getByRole('status').textContent).toContain('= 5');fireEvent.change(screen.getByLabelText('კათეტი a'),{target:{value:'5'}});expect(screen.getByRole('status').textContent).toContain('≈ 6,4');
  rerender(<Grade8YearEndLabs key="data" kind="data"/>);expect(screen.getByRole('status').textContent).toContain('მედიანა 3');fireEvent.change(screen.getByLabelText('მონაცემი 1'),{target:{value:'10'}});expect(screen.getByRole('status').textContent).toContain('დიაპაზონი 7');
  rerender(<Grade8YearEndLabs key="chance" kind="chance"/>);expect(screen.getByRole('status').textContent).toContain('3/5');fireEvent.click(screen.getByRole('button',{name:'დაფიქსირდა წითელი'}));fireEvent.click(screen.getByRole('button',{name:'დაფიქსირდა სხვა შედეგი'}));expect(screen.getByRole('status').textContent).toContain('ექსპერიმენტული P = 1/2');fireEvent.change(screen.getByLabelText('წითელი ფიშკები'),{target:{value:'0'}});fireEvent.change(screen.getByLabelText('ლურჯი ფიშკები'),{target:{value:'0'}});expect(screen.getByRole('status').textContent).toContain('არ არის განსაზღვრული');
 });
 it('all 40 existing subtopics generate playable question batches',()=>{const refs=Object.keys(GRADE8_YEAR_END_DESIGNS).flatMap(id=>getLessonEntry(id)!.homeworkRefs!);expect(refs).toHaveLength(40);for(const ref of refs){const qs=generateBatch(ref,4,{seed:2026});expect(qs.length,ref.code).toBe(4);const session=startSession(ref,qs),q=session.questions[session.queue[0]];expect(submitAnswer(session,q.answer)?.result.correct,ref.code).toBe(true);}});
  it.each([['g8-u13-l1',0],['g8-u13-l1',1],['g8-u14-l5',0],['g8-u15-l5',1],['g8-u16-l5',0],['g8-u16-l5',1]] as const)('%s practice reference %i is a playable subtopic', async (id, index) => {
    const ref = getLessonEntry(id)!.homeworkRefs![index];
    expect(generateBatch(ref, 4, { seed: 2026 }).length, ref.code).toBe(4);
  });
 it('keeps completion separate from mastery and leaves unfinished practice untouched',()=>{const entry=getLessonEntry('g8-u16-l5')!,prior=getLessonEntry('g8-u13-l1')!.homeworkRefs![0];function Existing(){const {startPractice,session}=usePractice();return <><button type="button" onClick={()=>startPractice(prior)}>დაწყებული ვარჯიში</button><p data-testid="ref">{session?.ref.subtopicId}</p></>;}render(<PracticeProvider mode="demo" studentId="student" initialGrade={8}><Existing/><Grade8FirstLesson entry={entry} backTo="/student/lessons/g8-u16"/></PracticeProvider>);fireEvent.click(screen.getByRole('button',{name:'დაწყებული ვარჯიში'}));for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));const row=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(entry.id)];expect(row.grade8Pages.completed).toEqual([1,2,3,4,5,6,7,8]);expect(row.grade8Pages.checks).toEqual([]);for(const ref of entry.homeworkRefs!)expect(screen.getByRole('button',{name:new RegExp(ref.code.replace('.','\\.'))}).hasAttribute('disabled')).toBe(true);expect(screen.getByTestId('ref').textContent).toBe(prior.subtopicId);});
 it('guest preview remains nonblocking and does not create progress or homework',()=>{const id='g8-u16-l5';render(<PracticeProvider mode="guest" studentId="" initialGrade={1}><Grade8FirstLesson entry={getLessonEntry(id)!} backTo="/student/lessons/g8-u16" preview/></PracticeProvider>);expect(screen.getByRole('button',{name:'პასუხის შემოწმება'}).hasAttribute('disabled')).toBe(true);for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/სავარჯიშოების დასაწყებად საჭიროა ანგარიში/)).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();});
});
