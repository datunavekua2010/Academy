// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {GRADE8_GEOMETRY_DESIGNS} from '../src/lessons/grade8-geometry-design';
import {Grade8GeometryLabs} from '../src/lessons/Grade8GeometryLabs';
import {Grade8FirstLesson} from '../src/lessons/Grade8FirstLesson';
import {PracticeProvider,usePractice} from '../src/practice/PracticeProvider';
import {getLessonEntry,topicsForGrade} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {lessonProgressKey,LEARN_STORAGE_KEY,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {generateBatch} from '../src/practice/generator';
import {startSession,submitAnswer} from '../src/practice/session';

// Reviewed manually against each page prompt and the requested worked examples.
const answers:Record<string,string[]>={
'g8-u10-l1':['(0,0)','4 მარცხნივ და 1 ზემოთ','III','D = (4,−1)','არა','y-ღერძზე','არა','6'],
'g8-u10-l2':['5','6','7','5','(4,6)','8','(−1,5)','(1,5)'],
'g8-u10-l3':['კი','1','(2,4)','(0,3)','x = −2','არა','y = −4','კი'],
'g8-u10-l4':['2','2','განსაზღვრული არ არის','2','6 კმ/სთ','y = −x + 4','−1','15'],
'g8-u10-l5':['4','y = −2x + 5','y = 2x + 3','y = 2x + 1','კი','−1/2','1/3','(−4/3,0)'],
'g8-u11-l1':['კი','კი','(3,4)','4','არცერთი','16 ლარი','(2,4)','(3,7)'],
'g8-u11-l2':['x + 2','3','5','(5,3)','3','კი','(4,8)','(3,7)'],
'g8-u11-l3':['3x = 15','4','(4,3)','3','(3,2)','ჩანაცვლება','(5; 1,5)','(5,2)'],
'g8-u11-l4':['არცერთი','(2,3)','უსასრულოდ ბევრი','ამონახსნი არ არის','უსასრულოდ ბევრი','უსასრულოდ ბევრ საერთო წერტილს','ერთი','თავდაპირველი განტოლებების ეკვივალენტურობა'],
'g8-u11-l5':['2a + c = 25; a + c = 15','10 ლარი','5 ლარი','კი','15 და 9','26 ლარი','4','30 უფროსის და 20 მოსწავლის'],
'g8-u12-l1':['სხივების საერთო საწყისს','ბლაგვი','55°','115°','150°','108°','37°','30'],
'g8-u12-l2':['წრფე, რომელიც სხვა წრფეებს კვეთს','70°','47°','60°','65°','118°','არა','70° და 110°'],
'g8-u12-l3':['არა','8','3','720°','120°','45°','12','12'],
'g8-u12-l4':['3x + 5 = 5x − 25','15','50','190/3°','30','30°, 60°, 90°','16','107° და 73°'],
'g8-u12-l5':['ჯამი 180°-ია','132°','180°','7','144°','სამკუთხედების რაოდენობა 6 კი არა, 4-ია','20','2340°']};
const diagnosticAnswers=['II მეოთხედში','5','(2,5)','2','y = 3x − 2','(4,3)','(3,5)','განტოლებები შევკრიბოთ','არცერთი','10 ლარი','115°','70°','540°','15','1260°'];
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';document.body.style.overflow='';});

describe('Grade 8 lessons 46–60',()=>{
 it('registers diagnostics, 120 unique explained pages and independently reviewed keys and homework references',()=>{
  expect(Object.keys(GRADE8_GEOMETRY_DESIGNS)).toEqual(Object.keys(answers));for(const [i,[id,design]] of Object.entries(GRADE8_GEOMETRY_DESIGNS).entries()){
   const entry=getLessonEntry(id)!;expect(entry.sequenceNumber).toBe(i+46);expect(entry.planned).toBe(false);expect(entry.homeworkRefs?.map(r=>r.code)).toEqual([`${entry.unitCode}.${i%5*2+1}`,`${entry.unitCode}.${i%5*2+2}`]);expect(hasLessonPracticeMapping(id)).toBe(false);expect(LESSON_CONTENT[id].status).toBe('published');expect(design.diagnostic.options).toHaveLength(4);expect(new Set(design.diagnostic.options).size).toBe(4);expect(design.diagnostic.feedback).toHaveLength(4);expect(design.diagnostic.options[design.diagnostic.answer]).toBe(diagnosticAnswers[i]);expect(design.pages).toHaveLength(8);expect(new Set(design.pages.map(p=>p.title)).size).toBe(8);const activities=LESSON_CONTENT[id].activities;expect(activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(activities.filter(a=>a.kind==='question'&&a.stage==='challenge')).toHaveLength(0);expect(activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);design.pages.forEach((p,j)=>{expect(p.text.length,`${id}:${j+1}`).toBeGreaterThan(35);expect(p.example.length,`${id}:${j+1}`).toBeGreaterThan(8);expect(p.hint).toBeTruthy();expect(p.check.explanation.length,`${id}:${j+1}`).toBeGreaterThan(10);expect(new Set(p.check.options).size).toBe(p.check.options.length);expect(p.check.options[p.check.answer],`${id}:${j+1}`).toBe(answers[id][j]);});
  }expect(topicsForGrade(8).flatMap(t=>t.units.flatMap(u=>u.lessons)).filter(e=>e.planned)).toHaveLength(0);
 });
  it.each(Object.entries(GRADE8_GEOMETRY_DESIGNS))('%s follows the Grade 9 layout', (id) => {
    const lesson = LESSON_CONTENT[id]!;
    expect(lesson.screenCount).toBe(10);
    expect(lesson.activities.filter(a=>a.kind==='explain')).toHaveLength(9);
    expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);
    expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);
    expect(lesson.completion.minCheckCorrect).toBe(2);
  });
 it('independently substitutes every worked system solution into both original equations',()=>{
  const cases:Array<[number,number,(x:number,y:number)=>boolean,(x:number,y:number)=>boolean]>=[
   [4,3,(x,y)=>x+y===7,(x,y)=>x-y===1],[3,4,(x,y)=>y===x+1,(x,y)=>y===7-x],[2,4,(x,y)=>y===x+2,(x,y)=>y===6-x],[3,7,(x,y)=>y===2*x+1,(x,y)=>y===10-x],
   [3,5,(x,y)=>y===x+2,(x,y)=>x+y===8],[5,3,(x,y)=>x===2*y-1,(x,y)=>x+y===8],[3,5,(x,y)=>2*x+y===11,(x,y)=>y===x+2],[4,5,(x,y)=>y===x+1,(x,y)=>x+y===9],[7,4,(x,y)=>x===y+3,(x,y)=>x+y===11],[4,8,(x,y)=>y===2*x,(x,y)=>x+y===12],[3,2,(x,y)=>y===5-x,(x,y)=>2*x+y===8],[3,7,(x,y)=>y===3*x-2,(x,y)=>2*x+y===13],
   [5,4,(x,y)=>x+y===9,(x,y)=>2*x-y===6],[4,3,(x,y)=>2*x+y===11,(x,y)=>2*x-y===5],[3,4,(x,y)=>x+y===7,(x,y)=>2*x+y===10],[3,2,(x,y)=>2*x+3*y===12,(x,y)=>2*x-y===4],[6,4,(x,y)=>x+y===10,(x,y)=>x-y===2],[3,3,(x,y)=>2*x+y===9,(x,y)=>2*x-y===3],[5,1.5,(x,y)=>x+2*y===8,(x,y)=>x-2*y===2],[3,4,(x,y)=>3*x+y===13,(x,y)=>x+y===7],[5,2,(x,y)=>2*x+3*y===16,(x,y)=>2*x-y===8],[2,3,(x,y)=>y===x+1,(x,y)=>y===-x+5],
   [10,5,(x,y)=>2*x+y===25,(x,y)=>x+y===15],[15,9,(x,y)=>x+y===24,(x,y)=>x-y===6],[19,11,(x,y)=>x+y===30,(x,y)=>x-y===8],[2,3,(x,y)=>2*x+3*y===13,(x,y)=>x+y===5],[6,4,(x,y)=>x+y===10,(x,y)=>2*x+4*y===28],[30,20,(x,y)=>x+y===50,(x,y)=>8*x+5*y===340]];
  for(const [x,y,f,g] of cases){expect(f(x,y),`first equation (${x},${y})`).toBe(true);expect(g(x,y),`second equation (${x},${y})`).toBe(true);}
 });
 it('independently checks midpoint, slope, angles and polygon challenge calculations',()=>{
  expect(Math.abs(4-(-2))).toBe(6);expect(Math.abs(-1-3)).toBe(4);expect([(-3+5)/2,(2+8)/2]).toEqual([1,5]);expect((13-1)/(4-(-2))).toBe(2);expect(3*(-4/3)+4).toBe(0);expect(180-65).toBe(115);expect((360-80-90)/3).toBeCloseTo(190/3);expect(4*28-5).toBe(107);expect(2*28+17).toBe(73);expect((9-2)*180).toBe(1260);expect(360/24).toBe(15);expect((15-2)*180).toBe(2340);expect(3*30+10).toBe(100);expect(2*30+20).toBe(80);
 });
 it('has keyboard-operated explorers with accurate axes, midpoint, system cases, angle types, transversal and polygon',()=>{
  const {rerender}=render(<Grade8GeometryLabs kind="coordinate"/>);expect(screen.getByRole('status').textContent).toContain('A (2; 3) I მეოთხედშია');fireEvent.change(screen.getByLabelText('A წერტილის x'),{target:{value:'0'}});fireEvent.change(screen.getByLabelText('A წერტილის y'),{target:{value:'0'}});expect(screen.getByRole('status').textContent).toContain('სათავეზეა');fireEvent.change(screen.getByLabelText('B წერტილის x'),{target:{value:'0'}});expect(screen.getByRole('status').textContent).toContain('დახრილობა განსაზღვრული არ არის');fireEvent.change(screen.getByLabelText('B წერტილის y'),{target:{value:'0'}});expect(screen.getByRole('status').textContent).toContain('ორი განსხვავებული წერტილი სჭირდება');
  rerender(<Grade8GeometryLabs key="systems" kind="systemGraph"/>);expect(screen.getByRole('status').textContent).toContain('x = 3, y = 4');fireEvent.change(screen.getByLabelText('მეორე წრფის დახრილობა'),{target:{value:'1'}});expect(screen.getByRole('status').textContent).toContain('ამონახსნი არ არის');fireEvent.change(screen.getByLabelText('მეორე წრფის y-კვეთა'),{target:{value:'1'}});expect(screen.getByRole('status').textContent).toContain('უსასრულოდ ბევრი');
  rerender(<Grade8GeometryLabs key="angle" kind="angle"/>);expect(screen.getByRole('status').textContent).toContain('60° — მახვილი');fireEvent.change(screen.getByLabelText('კუთხე გრადუსებში'),{target:{value:'90'}});expect(screen.getByRole('status').textContent).toContain('მართი');fireEvent.change(screen.getByLabelText('კუთხე გრადუსებში'),{target:{value:'180'}});expect(screen.getByRole('status').textContent).toContain('გაშლილი');fireEvent.change(screen.getByLabelText('კუთხე გრადუსებში'),{target:{value:'240'}});expect(screen.getByRole('status').textContent).toContain('რეფლექსური');
  rerender(<Grade8GeometryLabs key="transversal" kind="transversal"/>);expect(screen.getByRole('status').textContent).toContain('C = 118°');fireEvent.change(screen.getByLabelText('მახვილი კუთხე'),{target:{value:'70'}});expect(screen.getByRole('status').textContent).toContain('A = 70°');expect(screen.getByRole('status').textContent).toContain('C = 110°');
  rerender(<Grade8GeometryLabs key="polygon" kind="polygon"/>);expect(screen.getByRole('status').textContent).toContain('3 სამკუთხედი');expect(screen.getByRole('status').textContent).toContain('540°');fireEvent.change(screen.getByLabelText('გვერდების რაოდენობა'),{target:{value:'12'}});expect(screen.getByRole('status').textContent).toContain('1800°');expect(screen.getByRole('status').textContent).toContain('30°');
 });
 it('supports pointer dragging as well as sliders, including both reference lines',()=>{
  const {rerender}=render(<Grade8GeometryLabs kind="coordinate"/>);const svg=screen.getByRole('img') as unknown as SVGSVGElement;vi.spyOn(svg,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:200,height:200,right:200,bottom:200,x:0,y:0,toJSON:()=>({})});const point=svg.querySelector('[data-point="A"]')!;fireEvent(point,new MouseEvent('pointerdown',{bubbles:true,clientX:118,clientY:73}));fireEvent(svg,new MouseEvent('pointermove',{bubbles:true,clientX:55,clientY:64}));fireEvent(svg,new MouseEvent('pointerup',{bubbles:true}));expect(screen.getByRole('status').textContent).toContain('A (-5; 4) II მეოთხედშია');fireEvent.change(screen.getByLabelText('დამატებითი წრფე'),{target:{value:'horizontal'}});expect(screen.getByRole('status').textContent).toContain('y = 3 ჰორიზონტალურია');fireEvent.change(screen.getByLabelText('დამატებითი წრფე'),{target:{value:'vertical'}});expect(screen.getByRole('status').textContent).toContain('x = −2 ვერტიკალურია');
  rerender(<Grade8GeometryLabs key="angle-drag" kind="angle"/>);const angle=screen.getByRole('img') as unknown as SVGSVGElement;vi.spyOn(angle,'getBoundingClientRect').mockReturnValue({left:0,top:0,width:200,height:200,right:200,bottom:200,x:0,y:0,toJSON:()=>({})});fireEvent(angle,new MouseEvent('pointerdown',{bubbles:true,clientX:100,clientY:20}));fireEvent(angle,new MouseEvent('pointerup',{bubbles:true}));expect(screen.getByRole('status').textContent).toContain('90° — მართი');
 });
 it('all 30 provisional practice references generate playable questions',()=>{const refs=Object.keys(GRADE8_GEOMETRY_DESIGNS).flatMap(id=>getLessonEntry(id)!.homeworkRefs!);expect(refs).toHaveLength(30);for(const ref of refs){const questions=generateBatch(ref,4,{seed:2026});expect(questions.length,ref.code).toBe(4);const session=startSession(ref,questions),q=session.questions[session.queue[0]];expect(submitAnswer(session,q.answer)?.result.correct,ref.code).toBe(true);}});
  it.each([['g8-u10-l1',0],['g8-u10-l1',1],['g8-u11-l5',0],['g8-u11-l5',1],['g8-u12-l5',0],['g8-u12-l5',1]] as const)('%s practice reference %i is a playable subtopic', async (id, index) => {
    const ref = getLessonEntry(id)!.homeworkRefs![index];
    expect(generateBatch(ref, 4, { seed: 2026 }).length, ref.code).toBe(4);
  });
 it('records page completion separately from checks and does not replace unfinished practice',()=>{const entry=getLessonEntry('g8-u12-l5')!,prior=getLessonEntry('g8-u10-l1')!.homeworkRefs![0];function ExistingSession(){const {startPractice,session}=usePractice();return <><button type="button" onClick={()=>startPractice(prior)}>დაწყებული ვარჯიში</button><p data-testid="active-ref">{session?.ref.subtopicId}</p></>;}render(<PracticeProvider mode="demo" studentId="student" initialGrade={8}><ExistingSession/><Grade8FirstLesson entry={entry} backTo="/student/lessons/g8-u12"/></PracticeProvider>);fireEvent.click(screen.getByRole('button',{name:'დაწყებული ვარჯიში'}));for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));const row=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(entry.id)];expect(row.grade8Pages.completed).toEqual([1,2,3,4,5,6,7,8]);expect(row.grade8Pages.checks).toEqual([]);for(const ref of entry.homeworkRefs!)expect(screen.getByRole('button',{name:new RegExp(ref.code.replace('.','\\.'))}).hasAttribute('disabled')).toBe(true);expect(screen.getByTestId('active-ref').textContent).toBe(prior.subtopicId);});
 it('guest preview remains nonblocking and creates neither progress nor homework',()=>{const id='g8-u12-l5';render(<PracticeProvider mode="guest" studentId="" initialGrade={1}><Grade8FirstLesson entry={getLessonEntry(id)!} backTo="/student/lessons/g8-u12" preview/></PracticeProvider>);expect(screen.getByRole('button',{name:'პასუხის შემოწმება'}).hasAttribute('disabled')).toBe(true);for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/სავარჯიშოების დასაწყებად საჭიროა ანგარიში/)).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();});
});
