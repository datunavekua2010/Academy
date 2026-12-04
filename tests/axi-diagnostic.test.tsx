// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { DiagnosticDialog } from '../src/adaptive/DiagnosticDialog';
import { diagnose, freshFinding, parseFinding, QUESTIONS, readFinding, REGROUPING, saveFinding, SKILL_REFS, validSkillRef } from '../src/adaptive/diagnostic';
import { PracticeProvider, usePractice } from '../src/practice/PracticeProvider';
import { PracticeSession } from '../src/practice/components/PracticeSession';
import { loadAttempts, loadDraft } from '../src/practice/store';
import { ConnectedPracticeMemory } from '../src/practice/connectedMemory';
import { AxiHelp } from '../src/adaptive/AxiHelp';
import { getSubtopic } from '../src/practice/curriculum';
import { generateQuestion } from '../src/practice/generator';
import { AdaptivePath } from '../src/adaptive/AdaptivePath';

beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();localStorage.clear();});
const allCorrect=Object.fromEntries(QUESTIONS.map(q=>[q.id,q.answer]));
const complete=(wrongFirst=true)=>{
 fireEvent.click(screen.getByText('დაწყება'));
 QUESTIONS.forEach((q,i)=>{fireEvent.click(screen.getByLabelText(i===0 && wrongFirst ? q.options[1] : q.answer));fireEvent.click(screen.getByText('შემდეგი'));});
};
it('validates four distinct reviewed questions and all practice-bank references',()=>{
 expect(new Set(QUESTIONS.map(q=>q.id)).size).toBe(4);
 expect(QUESTIONS.map(q=>q.answer)).toEqual(['4 ათეული და 2 ერთეული','10 ერთეულზე','3 ათეული და 12 ერთეული','5']);
 for(const q of QUESTIONS){expect(new Set(q.options).size).toBe(q.options.length);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);}
 Object.values(SKILL_REFS).forEach(ref=>expect(validSkillRef(ref)).toBe(true));
});
it('prioritizes earliest error, treats invalid or skipped answers as unknown and never asserts mastery',()=>{
 expect(diagnose({...allCorrect,exchange:'1 ერთეულზე',subtract:'6'})).toMatchObject({skill:'exchange',confidence:'possible',outcomes:{exchange:false,subtract:false}});
 expect(diagnose(allCorrect)).toMatchObject({skill:'application',confidence:'inconclusive'});
 expect(diagnose({place:'invalid'})).toMatchObject({skill:'application',confidence:'inconclusive',outcomes:{place:null,exchange:null,regroup:null,subtract:null}});
 expect(parseFinding({...diagnose(allCorrect),skill:'place'})).toBeNull();
});
it('isolates device findings by owner and ignores stale recommendations',()=>{
 const f=diagnose({place:QUESTIONS[0].options[1]},new Date().toISOString());
 expect(saveFinding('one',f)).toBe(true);expect(readFinding('one')).toEqual(f);expect(readFinding('two')).toBeNull();
 expect(freshFinding(f,Date.parse(f.at)+31*86400000)).toBe(false);
});
it('popup provides adaptive scaffold, model, guided feedback, keyboard closure and focus restoration',()=>{
 function App(){return <><button onClick={()=>{}}>anchor</button><DiagnosticDialog storage="device" onSave={()=>true} onPractise={()=>false} onClose={()=>{}} /></>;}
 const {unmount}=render(<App/>);const dialog=screen.getByRole('dialog');expect(document.activeElement).toBe(dialog);
 fireEvent.click(screen.getByText('დაწყება'));fireEvent.click(screen.getByLabelText(QUESTIONS[0].options[1]));fireEvent.click(screen.getByText('შემდეგი'));
 fireEvent.click(screen.getByLabelText(QUESTIONS[1].answer));fireEvent.click(screen.getByText('შემდეგი'));expect(screen.getByText(/გაიხსენე/)).toBeTruthy();
 fireEvent.click(screen.getByLabelText(QUESTIONS[2].answer));fireEvent.click(screen.getByText('შემდეგი'));fireEvent.click(screen.getByLabelText(QUESTIONS[3].answer));fireEvent.click(screen.getByText('შემდეგი'));
 expect(screen.getByText(/შესაძლოა ათეულებისა/)).toBeTruthy();fireEvent.click(screen.getByText('1 ათეულის 10 ერთეულად გადაცვლა'));expect(screen.getByText('თავიდან')).toBeTruthy();
 fireEvent.change(screen.getByLabelText('პასუხი'),{target:{value:'8'}});fireEvent.click(screen.getByText('შემოწმება'));expect(screen.getByRole('status').textContent).toContain('სწორია');
 fireEvent.click(screen.getByText('ამ უნარის ვარჯიში'));expect(screen.getByRole('alert')).toBeTruthy();unmount();
});
it('returns to same question without scoring or saving a practice attempt; offers one help control',()=>{
 function Runner(){const p=usePractice();return <><button onClick={()=>p.startPractice(REGROUPING)}>start</button><div data-testid="state">{p.session && JSON.stringify({id:p.session.id,queue:p.session.queue,score:p.session.score,answers:p.session.answers,assignment:p.session.assignmentId,stats:p.stats})}</div>{p.session && <PracticeSession onExit={()=>p.stop()}/>}</>;}
 render(<PracticeProvider mode="demo" studentId="one" initialGrade={2}><Runner/></PracticeProvider>);fireEvent.click(screen.getByText('start'));
 const before=screen.getByTestId('state').textContent;const draft=JSON.stringify(loadDraft());
 expect(screen.getAllByRole('complementary',{name:'Axi-ს დახმარება'})).toHaveLength(1);
 fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));fireEvent.click(screen.getByText('სირთულის გარკვევა'));complete();
 expect(screen.getByTestId('state').textContent).toBe(before);expect(JSON.stringify(loadDraft())).toBe(draft);expect(loadAttempts()).toHaveLength(0);expect(readFinding('one')?.skill).toBe('place');
 fireEvent.click(screen.getByText('ჩემს სავარჯიშოზე დაბრუნება'));expect(screen.queryByRole('dialog')).toBeNull();expect(screen.getByTestId('state').textContent).toBe(before);
});
it('targeted ordinary practice preserves and restores the original homework draft',()=>{
 function Runner(){const p=usePractice();return <><button onClick={()=>p.startPractice(REGROUPING,{id:'hw',key:'hw',ref:REGROUPING,assignedAt:'2026-01-01',dueAt:'2026-01-02',assignedBy:'teacher',tracking:'assignment'})}>start</button><div data-testid="state">{p.session && JSON.stringify({id:p.session.id,ref:p.session.ref,assignment:p.session.assignmentId})}</div>{p.session && <PracticeSession onExit={()=>p.stop()}/>}</>;}
 render(<PracticeProvider mode="demo" studentId="one" initialGrade={2}><Runner/></PracticeProvider>);fireEvent.click(screen.getByText('start'));const before=screen.getByTestId('state').textContent;const draft=JSON.stringify(loadDraft());
 fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));fireEvent.click(screen.getByText('სირთულის გარკვევა'));complete();fireEvent.click(screen.getByText('ამ უნარის ვარჯიში'));
 expect(screen.getByTestId('state').textContent).not.toBe(before);expect(JSON.stringify(loadDraft())).toBe(draft);
 fireEvent.click(screen.getByText(/სესიიდან გასვლა/));expect(screen.getByTestId('state').textContent).toBe(before);expect(loadAttempts()[0].assignmentId).toBeNull();
});
it('shows saved recent finding as a recommendation, not as mastery',()=>{
 saveFinding('one',diagnose({exchange:QUESTIONS[1].options[1]}));
 render(<PracticeProvider mode="demo" studentId="one" initialGrade={2}><AdaptivePath/></PracticeProvider>);
 expect(screen.getByText(/მოკლე შემოწმებაში ეს საკითხი/)).toBeTruthy();
});
it('connected memory keeps findings separate from browser storage',()=>{
 const memory=new ConnectedPracticeMemory();expect(memory.diagnosticFinding).toBeNull();memory.diagnosticFinding=diagnose({place:QUESTIONS[0].options[1]});expect(localStorage.length).toBe(0);expect(new ConnectedPracticeMemory().diagnosticFinding).toBeNull();
});
it('Escape closes popup and restores trigger focus',()=>{
 function App(){const p=usePractice();return <><button onClick={()=>p.startPractice(REGROUPING)}>start</button>{p.session&&<PracticeSession onExit={()=>p.stop()}/>}</>;}
 render(<PracticeProvider mode="demo" studentId="one" initialGrade={2}><App/></PracticeProvider>);fireEvent.click(screen.getByText('start'));fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));const trigger=screen.getByText('სირთულის გარკვევა');trigger.focus();fireEvent.click(trigger);expect(within(screen.getByRole('dialog')).getByText('დაწყება')).toBeTruthy();fireEvent.keyDown(document,{key:'Escape'});expect(screen.queryByRole('dialog')).toBeNull();expect(document.activeElement).toBe(trigger);
});

it('keeps exactly one help control after repeated question transitions',()=>{
 function Runner(){const p=usePractice();return <><button onClick={()=>p.startPractice(REGROUPING)}>start</button><button onClick={()=>{const q=p.session?.questions[p.session.queue[0]];if(q)p.answer(q.answer);}}>submit</button><button onClick={p.next}>advance</button>{p.session&&<PracticeSession onExit={()=>p.stop()}/>}</>;}
 render(<PracticeProvider mode="demo" studentId="one" initialGrade={2}><Runner/></PracticeProvider>);fireEvent.click(screen.getByText('start'));
 for(let i=0;i<4;i++){expect(screen.getAllByRole('complementary',{name:'Axi-ს დახმარება'})).toHaveLength(1);fireEvent.click(screen.getByText('submit'));expect(screen.getAllByRole('complementary',{name:'Axi-ს დახმარება'})).toHaveLength(1);fireEvent.click(screen.getByText('advance'));}
 expect(screen.getAllByRole('complementary',{name:'Axi-ს დახმარება'})).toHaveLength(1);
});
it('makes unsupported topics explicit rather than inventing a check',()=>{
 const ref=SKILL_REFS.place;const q=generateQuestion(ref,31)!;
 render(<AxiHelp question={q} subtopic={getSubtopic(ref.grade,ref.topicId,ref.subtopicId)!} answered={false} repeatedMistakes={false} onHint={()=>{}} onSaveDiagnostic={()=>true} onPractiseDiagnostic={()=>true}/>);
 fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));expect(screen.getByText(/ამ თემისთვის ჯერ ხელმისაწვდომი არ არის/)).toBeTruthy();expect(screen.queryByText('სირთულის გარკვევა')).toBeNull();
});
it('allows a targeted practice after a submitted question while keeping the original draft',()=>{
 function Runner(){const p=usePractice();return <><button onClick={()=>p.startPractice(REGROUPING)}>start</button><button onClick={()=>{const q=p.session?.questions[p.session.queue[0]];if(q)p.answer(q.answer);}}>submit</button>{p.session&&<PracticeSession onExit={()=>p.stop()}/>}</>;}
 render(<PracticeProvider mode="demo" studentId="one" initialGrade={2}><Runner/></PracticeProvider>);fireEvent.click(screen.getByText('start'));fireEvent.click(screen.getByText('submit'));const original=JSON.stringify(loadDraft());fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));fireEvent.click(screen.getByText('სირთულის გარკვევა'));complete();fireEvent.click(screen.getByText('ამ უნარის ვარჯიში'));expect(screen.queryByRole('dialog')).toBeNull();expect(JSON.stringify(loadDraft())).toBe(original);expect(loadAttempts()).toHaveLength(0);
});
