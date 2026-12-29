// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {GRADE8_ALGEBRA_DESIGNS} from '../src/lessons/grade8-algebra-design';
import {Grade8AlgebraLabs} from '../src/lessons/Grade8AlgebraLabs';
import {Grade8FirstLesson} from '../src/lessons/Grade8FirstLesson';
import {PracticeProvider,usePractice} from '../src/practice/PracticeProvider';
import {generateBatch} from '../src/practice/generator';
import {startSession,submitAnswer} from '../src/practice/session';
import {getLessonEntry,topicsForGrade} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {lessonProgressKey,LEARN_STORAGE_KEY,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {parsePoly,polyEqual} from '../src/lessons/algebra';

const answers:Record<string,string[]>={
'g8-u04-l1':['3x + 2','4','−9','−11','3','კი','10','−4 და 9'],
'g8-u04-l2':['კი','11m','−4y','3a + 9','3a + 3b','9m + 3n','−7a − 3','წევრებს განსხვავებული ცვლადები აქვთ.'],
'g8-u04-l3':['4a + 12','6x + 21','6a − 12','−4a + 12','6a − 3b + 12','5a + 6','5(x + 3)','5 არ გამრავლდა მეორე წევრზე.'],
'g8-u04-l4':['კი','5a + 11','4a + 4','6x² + 2x + 5','4x² + 4x + 3','3x² − x + 7','კი','რადგან თითოეული წევრი −1-ზე მრავლდება.'],
'g8-u04-l5':['21','15','14','11','20','17','კი','ჩავსვათ −2 ფრჩხილებით: 3(−2)² + 2.'],
'g8-u05-l1':['5(x + 2)','5(3a + 4)','4y(2y − 3)','−4(2a − 3)','6x(2x + 3)','4(2a² + 3a + 5)','კი','უნდა ყოფდეს თითოეულ წევრს.'],
'g8-u05-l2':['კი','3 და 4','(x + 4)(x + 5)','(x − 4)(x − 5)','(x + 5)(x − 3)','(x − 4)(x + 3)','x² + 4x − 12','ჯამი უდრის x-ის კოეფიციენტს, ნამრავლი — მუდმივს.'],
'g8-u05-l3':['(x − 4)(x − 4)','x² + 10x + 25','x² − 12x + 36','9x² + 12x + 4','9x² − 24x + 16','10x','841','ის ნამდვილი რიცხვის კვადრატია.'],
'g8-u05-l4':['არა','(x − 7)(x + 7)','(5x − 3)(5x + 3)','32','(4a − 5b)(4a + 5b)','3(x − 5)(x + 5)','(x − 2y)(x + 2y)','იგივე წევრები აქვთ, მათ შორის ნიშნები კი საპირისპიროა.'],
'g8-u05-l5':['კვადრატების სხვაობა','(x + 5)²','3(x − 2)²','(x + 6)(x − 4)','x + 5, სადაც x ≠ 5','2401','კი','სტრუქტურა და ნიშნები შეესაბამება თუ არა იგივეობას.'],
'g8-u06-l1':['კი','x = 8','x = 10','x = 7','x = 35','x = 7','x = −6','ტოლობის შესანარჩუნებლად.'],
'g8-u06-l2':['4x + 12','x = 6','x = 7','x = −2','x = 3','x = 4','კი','როცა მთელი ფრჩხილი არანულოვან რიცხვზე მრავლდება.'],
'g8-u06-l3':['კი','5x + 4 = 4','x = 4','x = 5','x = 7','არცერთი','უსასრულოდ ბევრი','ცვლადები მოისპო და მცდარი ტოლობა დარჩა.'],
'g8-u06-l4':['x = 35','x = 32','x = 12','x = 19','x = 30','x = 6','კი','ტოლობის შესანარჩუნებლად და მნიშვნელების მოსაშორებლად.'],
'g8-u06-l5':['x + 7','20 და 21','16','3 ლარი','3 საათი','9 სმ','არა','განტოლება ზუსტი ხდება და პასუხის ინტერპრეტაცია მარტივდება.']};
const diagnosticAnswers=['7','7x','3x + 12','5x + 4','35','6(x + 2)','(x + 2)(x + 3)','x² + 6x + 9','(x − 5)(x + 5)','x² − 4','5','4','4','15','x + 8 = 21'];
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';document.body.style.overflow='';});

describe('Grade 8 lessons 16–30',()=>{
 it('registers the full structure, answer keys, practice IDs, and corrects diagnostic errors',()=>{
  expect(Object.keys(GRADE8_ALGEBRA_DESIGNS)).toEqual(Object.keys(answers));Object.entries(GRADE8_ALGEBRA_DESIGNS).forEach(([id,design],i)=>{const entry=getLessonEntry(id)!;expect(entry.sequenceNumber).toBe(i+16);expect(entry.planned).toBe(false);expect(entry.homeworkRefs?.map(r=>r.code)).toEqual([`${entry.unitCode}.${((i%5)*2)+1}`,`${entry.unitCode}.${((i%5)*2)+2}`]);expect(LESSON_CONTENT[id].status).toBe('published');expect(hasLessonPracticeMapping(id)).toBe(false);expect(design.diagnostic.options).toHaveLength(4);expect(new Set(design.diagnostic.options).size).toBe(4);expect(design.diagnostic.feedback).toHaveLength(4);expect(design.diagnostic.options[design.diagnostic.answer]).toBe(diagnosticAnswers[i]);expect(design.pages).toHaveLength(8);expect(new Set(design.pages.map(p=>p.title)).size).toBe(8);const content=LESSON_CONTENT[id];expect(content.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(content.activities.filter(a=>a.kind==='question'&&a.stage==='challenge')).toHaveLength(0);expect(content.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(content.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);design.pages.forEach((p,j)=>{expect(p.text.length,`${id} page ${j+1}`).toBeGreaterThan(45);expect(p.example.length).toBeGreaterThan(8);expect(p.hint).toBeTruthy();expect(p.check.explanation.length).toBeGreaterThan(10);expect(new Set(p.check.options).size).toBe(p.check.options.length);expect(p.check.options[p.check.answer]).toBe(answers[id][j]);});});expect(topicsForGrade(8).flatMap(t=>t.units.flatMap(u=>u.lessons)).filter(e=>e.planned)).toHaveLength(0);
 });
  it.each(Object.entries(GRADE8_ALGEBRA_DESIGNS))('%s follows the Grade 9 layout', (id) => {
    const lesson = LESSON_CONTENT[id]!;
    expect(lesson.screenCount).toBe(10);
    expect(lesson.activities.filter(a=>a.kind==='explain')).toHaveLength(9);
    expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);
    expect(lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);
    expect(lesson.completion.minCheckCorrect).toBe(2);
  });
 it('matches algebraic checks to independently expanded polynomial expressions',()=>{
  const expressions:Array<[string,number,string]>=[['g8-u04-l2',1,'8m+3m'],['g8-u04-l2',2,'6y-10y'],['g8-u04-l2',3,'4a+6-a+3'],['g8-u04-l2',4,'4a+3b-a'],['g8-u04-l2',5,'6m-2n+3m+5n'],['g8-u04-l2',6,'-2a+6-5a-9'],['g8-u04-l3',0,'4(a+3)'],['g8-u04-l3',1,'3(2x+7)'],['g8-u04-l3',2,'6(a-2)'],['g8-u04-l3',3,'-4(a-3)'],['g8-u04-l3',4,'3(2a-b+4)'],['g8-u04-l3',5,'3(a+2)+2a'],['g8-u04-l3',6,'5x+15'],['g8-u04-l4',1,'(3a+4)+(2a+7)'],['g8-u04-l4',2,'(7a+6)-(3a+2)'],['g8-u04-l4',3,'(2x²+3x-1)+(4x²-x+6)'],['g8-u04-l4',4,'(6x²+x+4)-(2x²-3x+1)'],['g8-u04-l4',5,'(x²+3)+(2x²-x+4)'],['g8-u05-l1',0,'5x+10'],['g8-u05-l1',1,'15a+20'],['g8-u05-l1',2,'8y²-12y'],['g8-u05-l1',3,'-8a+12'],['g8-u05-l1',4,'12x²+18x'],['g8-u05-l1',5,'8a²+12a+20'],['g8-u05-l2',2,'x²+9x+20'],['g8-u05-l2',3,'x²-9x+20'],['g8-u05-l2',4,'x²+2x-15'],['g8-u05-l2',5,'x²-x-12'],['g8-u05-l2',6,'(x-2)(x+6)'],['g8-u05-l3',0,'(x-4)²'],['g8-u05-l3',1,'(x+5)²'],['g8-u05-l3',2,'(x-6)²'],['g8-u05-l3',3,'(3x+2)²'],['g8-u05-l3',4,'(3x-4)²'],['g8-u05-l4',1,'x²-49'],['g8-u05-l4',2,'25x²-9'],['g8-u05-l4',4,'16a²-25b²'],['g8-u05-l4',5,'3x²-75'],['g8-u05-l4',6,'x²-4y²'],['g8-u05-l5',1,'x²+10x+25'],['g8-u05-l5',2,'3x²-12x+12'],['g8-u05-l5',3,'x²+2x-24'],['g8-u06-l2',0,'4(x+3)']];
  for(const [id,index,source] of expressions){const page=GRADE8_ALGEBRA_DESIGNS[id].pages[index],actual=page.check.options[page.check.answer];const expected=parsePoly(source),value=parsePoly(actual);expect(expected,source).toBeTruthy();expect(value,`${id}:${index+1}: ${actual}`).toBeTruthy();expect(polyEqual(expected!,value!),`${source} versus ${actual}`).toBe(true);for(let i=0;i<page.check.options.length;i++){if(i===page.check.answer)continue;const candidate=parsePoly(page.check.options[i]);if(candidate&&!(id==='g8-u05-l1'&&index===4))expect(polyEqual(expected!,candidate),`${id}:${index+1}: equivalent distractor ${page.check.options[i]}`).toBe(false);}}
 });
 it('checks equation solution values by substitution into the original equations',()=>{
  const eqs:Array<[string,number,(x:number)=>number,(x:number)=>number]>=[['g8-u06-l1',1,x=>x+9,()=>17],['g8-u06-l1',2,x=>x-7,()=>3],['g8-u06-l1',3,x=>8*x,()=>56],['g8-u06-l1',4,x=>x/7,()=>5],['g8-u06-l1',5,x=>2*x+7,()=>21],['g8-u06-l1',6,x=>-3*x,()=>18],['g8-u06-l2',1,x=>3*(x+1),()=>21],['g8-u06-l2',2,x=>5*(x-3),()=>20],['g8-u06-l2',3,x=>-3*(x-2),()=>12],['g8-u06-l2',4,x=>2*(3*x-4),()=>10],['g8-u06-l2',5,x=>3*(x+2),x=>2*(x+5)],['g8-u06-l3',2,x=>3*x+5,x=>x+13],['g8-u06-l3',3,x=>4*x+1,x=>6*x-9],['g8-u06-l3',4,x=>3*(x-2),x=>x+8],['g8-u06-l4',0,x=>x/5,()=>7],['g8-u06-l4',1,x=>x/4-3,()=>5],['g8-u06-l4',2,x=>x/2+x/4,()=>9],['g8-u06-l4',3,x=>(x-4)/5,()=>3],['g8-u06-l4',4,x=>0.2*x,()=>6],['g8-u06-l4',5,x=>0.5*x+1,()=>4]];
  for(const [id,i,left,right] of eqs){const q=GRADE8_ALGEBRA_DESIGNS[id].pages[i].check;q.options.forEach((option,j)=>{const raw=option.replace('x = ','').replace('−','-').replace(',','.');const parts=raw.split('/');const v=parts.length===2?Number(parts[0])/Number(parts[1]):Number(raw);expect(Number.isFinite(v),`${id}:${i+1} ${option}`).toBe(true);expect(Math.abs(left(v)-right(v))<1e-9,`${id}:${i+1} ${option}`).toBe(j===q.answer);});}
 });
 it('exposes functional algebra tools with correct values and balanced operations',()=>{
  const {rerender}=render(<Grade8AlgebraLabs kind="substitute"/>);fireEvent.change(screen.getByLabelText('x'),{target:{value:'-4'}});expect(screen.getByRole('status').textContent).toContain('= -5');rerender(<Grade8AlgebraLabs key="distribute" kind="distribute"/>);fireEvent.change(screen.getByLabelText('გარეთა მამრავლი'),{target:{value:'-3'}});expect(screen.getByRole('status').textContent).toContain('-9x');rerender(<Grade8AlgebraLabs key="factor" kind="factor"/>);fireEvent.change(screen.getByLabelText('პირველი რიცხვი'),{target:{value:'-5'}});fireEvent.change(screen.getByLabelText('მეორე რიცხვი'),{target:{value:'3'}});expect(screen.getByRole('status').textContent).toContain('= -15');rerender(<Grade8AlgebraLabs key="balance" kind="balance"/>);fireEvent.click(screen.getByRole('button',{name:'ორივე მხარეს −1'}));expect(screen.getByRole('status').textContent).toContain('1x + 6 = 0 + 11');fireEvent.change(screen.getByLabelText('განტოლება'),{target:{value:'both'}});fireEvent.click(screen.getByRole('button',{name:'ორივე მხარეს −x'}));expect(screen.getByRole('status').textContent).toContain('2x + 6 = 1x + 10');rerender(<Grade8AlgebraLabs key="rectangle" kind="rectangle"/>);fireEvent.change(screen.getByLabelText('სიგანე'),{target:{value:'4'}});fireEvent.change(screen.getByLabelText('სიგრძე'),{target:{value:'9'}});expect(screen.getByRole('status').textContent).toContain('= 26');
 });

 it('all 30 provisional practice references generate usable, correctly keyed sessions',()=>{
  const refs=Object.keys(GRADE8_ALGEBRA_DESIGNS).flatMap(id=>getLessonEntry(id)!.homeworkRefs!);expect(refs).toHaveLength(30);for(const ref of refs){const questions=generateBatch(ref,4,{seed:2026});expect(questions.length,ref.code).toBe(4);const state=startSession(ref,questions);const result=submitAnswer(state,state.questions[state.queue[0]].answer);expect(result?.result.correct,ref.code).toBe(true);}
 });
  it.each([['g8-u04-l1',0],['g8-u04-l1',1],['g8-u05-l3',0],['g8-u05-l3',1],['g8-u06-l5',0],['g8-u06-l5',1]] as const)('%s practice reference %i is a playable subtopic', async (id, index) => {
    const ref = getLessonEntry(id)!.homeworkRefs![index];
    expect(generateBatch(ref, 4, { seed: 2026 }).length, ref.code).toBe(4);
  });
 it('does not overwrite an unfinished practice session from a lesson transition',()=>{
  const entry=getLessonEntry('g8-u06-l5')!,prior=getLessonEntry('g8-u04-l1')!.homeworkRefs![0];
  function StartPrior(){const {startPractice,session}=usePractice();return <><button type="button" onClick={()=>startPractice(prior)}>დაწყებული ვარჯიშის შემოწმება</button><p data-testid="active-ref">{session?.ref.subtopicId}</p></>;}
  render(<PracticeProvider mode="demo" studentId="student" initialGrade={8}><StartPrior/><Grade8FirstLesson entry={entry} backTo="/student/lessons/g8-u06"/></PracticeProvider>);fireEvent.click(screen.getByRole('button',{name:'დაწყებული ვარჯიშის შემოწმება'}));expect(screen.getByTestId('active-ref').textContent).toBe(prior.subtopicId);for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));for(const ref of entry.homeworkRefs!)expect(screen.getByRole('button',{name:new RegExp(ref.code.replace('.','\\.'))}).hasAttribute('disabled')).toBe(true);expect(screen.getByTestId('active-ref').textContent).toBe(prior.subtopicId);
 });
 it('guest preview does not record progress or start an automatic assignment',()=>{const id='g8-u06-l5';window.location.hash=`#/preview/student/lessons/${id}`;render(<PracticeProvider mode="guest" studentId="" initialGrade={1}><Grade8FirstLesson entry={getLessonEntry(id)!} backTo="/student/lessons/g8-u06" preview/></PracticeProvider>);expect(screen.getByRole('button',{name:'პასუხის შემოწმება'}).hasAttribute('disabled')).toBe(true);for(let i=0;i<8;i++)fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));expect(screen.getByText(/სავარჯიშოების დასაწყებად საჭიროა ანგარიში/)).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();});
});
