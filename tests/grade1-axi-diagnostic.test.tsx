// @vitest-environment jsdom
import {afterEach,beforeEach,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen,within,waitFor} from '@testing-library/react';
import {GRADE1_PLANS,grade1Plan,grade1Diagnose,grade1Recommendation,parseGrade1Finding,readGrade1Finding,saveGrade1Finding} from '../src/adaptive/grade1-diagnostic';
import {getGrade} from '../src/practice/curriculum';
import {hasTemplates} from '../src/practice/generator';
import {topicSubtopics} from '../src/practice/types';
import {PracticeProvider,usePractice} from '../src/practice/PracticeProvider';
import {PracticeSession} from '../src/practice/components/PracticeSession';
import {Grade1DiagnosticDialog} from '../src/adaptive/Grade1DiagnosticDialog';
import {grade1Followup} from '../src/adaptive/grade1-followup';
import {createAdaptiveState,nextAdaptiveQuestion,answerAdaptive,selectAdaptiveCandidate} from '../src/adaptive/grade1-adaptive';
import {ConnectedPracticeMemory} from '../src/practice/connectedMemory';
import {AdaptivePath} from '../src/adaptive/AdaptivePath';
import {loadAttempts,loadDraft} from '../src/practice/store';

beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();localStorage.clear();});
it('validates all authored Grade 1 plans, answer keys, targets and existing-bank prerequisite links',()=>{
 expect(GRADE1_PLANS.map(p=>p.id)).toEqual(['count','addition','subtraction','place','shapes','patterns','clock','money','equal-parts','numbers','compare']);
 const targets=GRADE1_PLANS.flatMap(p=>p.targets.map(t=>`${t.topicId}/${t.subtopicId}`));expect(new Set(targets).size).toBe(targets.length);
 for(const p of GRADE1_PLANS){expect(p.questions).toHaveLength(4);expect(new Set(p.questions.map(q=>q.id)).size).toBe(4);
  for(const t of p.targets){expect(hasTemplates(t)).toBe(true);expect(grade1Plan(t)).toBe(p);}
  for(const q of p.questions){expect(hasTemplates(q.ref)).toBe(true);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);expect(new Set(q.options).size).toBe(q.options.length);expect(q.steps.length).toBeGreaterThanOrEqual(2);}
 }
});
it('keeps unrelated Grade 1 topics unsupported and never claims a false finding',()=>{
 const grade=getGrade(1);const all=grade.topics.flatMap(t=>topicSubtopics(t).map(s=>({grade:1 as const,topicId:t.id,subtopicId:s.id})));
 expect(all.length).toBeGreaterThan(100);expect(grade1Plan({grade:1,topicId:'dro',subtopicId:'kviris-dgeebi'})).toBeNull();
 const p=GRADE1_PLANS[1], target=p.targets[0];
 const allCorrect=Object.fromEntries(p.questions.map(q=>[q.id,q.answer]));expect(grade1Diagnose(target,allCorrect)).toMatchObject({skill:'application',confidence:'inconclusive'});
 expect(grade1Diagnose(target,{[p.questions[0].id]:'not-an-option'})).toMatchObject({skill:'application',confidence:'inconclusive',outcomes:{[p.questions[0].id]:null}});
 const bad={...allCorrect,[p.questions[1].id]:p.questions[1].options.find(x=>x!==p.questions[1].answer)!,[p.questions[3].id]:p.questions[3].options.find(x=>x!==p.questions[3].answer)!};
 expect(grade1Diagnose(target,bad)).toMatchObject({skill:p.questions[1].id,confidence:'possible'});
});
it('validates storage, isolates owners and expires recommendations',()=>{
 const p=GRADE1_PLANS[1], f=grade1Diagnose(p.targets[0],{[p.questions[0].id]:p.questions[0].options[0]})!;
 expect(saveGrade1Finding('a',f)).toBe(true);expect(readGrade1Finding('b')).toBeNull();expect(readGrade1Finding('a')).toEqual(f);
 expect(parseGrade1Finding({...f,skill:'made-up'})).toBeNull();expect(grade1Recommendation(f,Date.parse(f.at)+31*86400000)).toBeNull();
});
it('runs an unscored diagnostic inside the real practice runner without touching the draft or attempts',async()=>{
 const plan=GRADE1_PLANS[1],target=plan.targets[1];
 function Runner(){const p=usePractice();return <><button onClick={()=>p.startPractice(target)}>start</button><div data-testid="snapshot">{p.session&&JSON.stringify({id:p.session.id,queue:p.session.queue,score:p.session.score,answers:p.session.answers,stats:p.stats})}</div>{p.session&&<PracticeSession onExit={()=>p.stop()}/>}</>;}
 render(<PracticeProvider mode="demo" studentId="one" initialGrade={1}><Runner/></PracticeProvider>);
 fireEvent.click(screen.getByText('start'));const before=screen.getByTestId('snapshot').textContent,draft=JSON.stringify(loadDraft());
 fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));fireEvent.click(screen.getByText('სირთულის გარკვევა'));fireEvent.click(screen.getByText('დაწყება'));
 let state=createAdaptiveState({target,originalQuestionId:JSON.parse(before!).queue[0],originalCorrect:null})!;
 for(let i=0;i<2;i++){const q=nextAdaptiveQuestion(state)!;const wrong=q.options.find(o=>o!==q.answer)!;fireEvent.click(within(screen.getByRole('dialog')).getByLabelText(wrong));fireEvent.click(screen.getByText('შემდეგი'));state=answerAdaptive(state,wrong)!;}
 expect(screen.getByText(/დამატებით ვარჯიშს საჭიროებს/)).toBeTruthy();expect(screen.getByTestId('snapshot').textContent).toBe(before);expect(JSON.stringify(loadDraft())).toBe(draft);expect(loadAttempts()).toHaveLength(0);await waitFor(()=>expect(readGrade1Finding('one')?.skill).toBe(plan.questions[0].id));
 fireEvent.click(screen.getByText('პასუხის ნახვა'));expect(screen.getByText(plan.questions[0].answer,{selector:'strong'})).toBeTruthy();
 const guided=selectAdaptiveCandidate(state,plan.questions[0].id,1)!;fireEvent.click(within(screen.getByRole('dialog')).getByLabelText(guided.answer));fireEvent.click(within(screen.getByRole('dialog')).getByText('შემოწმება'));expect(screen.getByRole('status').textContent).toContain('სწორია');
 const follow=grade1Followup(plan.id,plan.questions[0].id)!;const field=screen.getByText(follow.prompt).closest('fieldset')!;fireEvent.click(within(field).getByLabelText(follow.answer));fireEvent.click(screen.getByText('პასუხის შემოწმება'));expect(screen.getAllByRole('status').at(-1)?.textContent).toContain('სწორია');expect(screen.getByTestId('snapshot').textContent).toBe(before);expect(loadAttempts()).toHaveLength(0);
 fireEvent.click(screen.getByText('ჩემს სავარჯიშოზე დაბრუნება'));expect(screen.getByTestId('snapshot').textContent).toBe(before);expect(screen.queryByRole('dialog')).toBeNull();
});
it('uses the recent Grade 1 finding for an existing-bank recommendation',()=>{
 const p=GRADE1_PLANS[1],q=p.questions[0];saveGrade1Finding('one',grade1Diagnose(p.targets[0],{[q.id]:q.options.find(x=>x!==q.answer)!})!);
 render(<PracticeProvider mode="demo" studentId="one" initialGrade={1}><AdaptivePath/></PracticeProvider>);expect(screen.getByText(/მოკლე შემოწმებაში ეს საკითხი/)).toBeTruthy();
});
it('has independently specified correct choices for all eleven reviewed question sets',()=>{
 const expected:Record<string,string[]>={
  count:['3','4','5','5'],addition:['3','6','ვაერთიანებთ ჯგუფებს','6'],subtraction:['4','4','ვაკლებთ','4'],place:['10','20','2 ათეული და 3 ერთეული','24'],
  shapes:['△','3','4','კვადრატს'],patterns:['○ □','○','ყოველ ჯერზე 1 ემატება','5'],clock:['4','მოკლე ისარი','3 საათი','4 საათი'],
  money:['5 თეთრი','7 თეთრი','7 თეთრი','კი'],'equal-parts':['2','ორივე ერთნაირი ზომისაა','ნახევარი','2'],numbers:['3','5','3','4'],compare:['3','5','3','ტოლია'],
 };
 for(const plan of GRADE1_PLANS) expect(plan.questions.map(q=>q.answer)).toEqual(expected[plan.id]);
});
it('never stores the exercise prompt or unrelated fields in a diagnostic finding',()=>{
 const target={...GRADE1_PLANS[0].targets[0],prompt:'private exercise text',answer:'secret'};
 const finding=grade1Diagnose(target,{})!;expect(Object.keys(finding.target).sort()).toEqual(['grade','subtopicId','topicId']);expect(JSON.stringify(finding)).not.toContain('private exercise text');
});
it('has an exact, auditable boundary rather than classifying the rest of Grade 1',()=>{
 const all=getGrade(1).topics.flatMap(topic=>topicSubtopics(topic).map(sub=>({grade:1 as const,topicId:topic.id,subtopicId:sub.id})));
 expect(all).toHaveLength(116);expect(all.filter(ref=>grade1Plan(ref))).toHaveLength(34);expect(all.filter(ref=>!grade1Plan(ref))).toHaveLength(82);
});

it('all Grade 1 check dialogs handle four skips without inventing a gap',async()=>{
 for(const plan of GRADE1_PLANS){let result:ReturnType<typeof grade1Diagnose>=null;
  const view=render(<Grade1DiagnosticDialog target={plan.targets[0]} storage="device" onClose={()=>{}} onSave={f=>{result=f;return true;}} onPractise={()=>false}/>);
  fireEvent.click(screen.getByText('დაწყება'));for(let i=0;i<4;i++)fireEvent.click(screen.getByText('გამოტოვება'));
  await waitFor(()=>expect(result).toMatchObject({skill:'application',confidence:'inconclusive'}));expect(screen.queryByText('ამ უნარის ვარჯიში')).toBeNull();view.unmount();
 }
});
it('connected Grade 1 findings remain per-user memory, not browser storage',()=>{
 const first=new ConnectedPracticeMemory(),second=new ConnectedPracticeMemory();first.grade1Finding=grade1Diagnose(GRADE1_PLANS[0].targets[0],{});
 expect(first.grade1Finding).not.toBeNull();expect(second.grade1Finding).toBeNull();expect(localStorage.length).toBe(0);
});

it('provides a separately keyed independent follow-up for every supported skill',()=>{
 const expected:Record<string,string[]>={count:['6','6','9','6'],addition:['6','7','ვაერთიანებთ ჯგუფებს','7'],subtraction:['5','8','ვაკლებთ','6'],place:['1','40','4 ათეული და 2 ერთეული','43'],shapes:['△','3','4','კვადრატს'],patterns:['● ▲','●','ყოველ ჯერზე 1 ემატება','10'],clock:['9','მოკლე ისარი','7 საათი','8 საათი'],money:['5 თეთრი','5 თეთრი','7 თეთრი','კი'],'equal-parts':['4','არა','ნახევარი','4'],numbers:['6','9','8','8'],compare:['6','8','3','ტოლია']};
 for(const plan of GRADE1_PLANS){
  const state=createAdaptiveState({target:plan.targets[0],originalQuestionId:'original~1',originalCorrect:null})!;
  expect(plan.questions.map(q=>grade1Followup(plan.id,q.id)?.answer)).toEqual(expected[plan.id]);
  for(const q of plan.questions){const f=grade1Followup(plan.id,q.id)!;expect(f.options.filter(o=>o===f.answer)).toHaveLength(1);expect(f.prompt).not.toBe(q.prompt);expect(f.prompt).not.toBe(selectAdaptiveCandidate(state,q.id,1)?.prompt);}
 }
});
