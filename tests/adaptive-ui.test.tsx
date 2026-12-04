// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AxiHelp } from '../src/adaptive/AxiHelp';
import { AdaptivePath } from '../src/adaptive/AdaptivePath';
import { PracticeProvider, usePractice } from '../src/practice/PracticeProvider';
import { getSubtopic } from '../src/practice/curriculum';
import { generateQuestion } from '../src/practice/generator';
import { loadAttempts } from '../src/practice/store';
const ref={grade:2 as const,topicId:'g2-ornishna-gamokleba',subtopicId:'u05-with-regrouping'};
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();localStorage.clear();});
it('Axi uses an offline hint and authored explanation without revealing the answer before submission',()=>{
 const q=generateQuestion(ref,123)!;let hints=0;
 const {rerender}=render(<AxiHelp question={q} subtopic={getSubtopic(ref.grade,ref.topicId,ref.subtopicId)!} answered={false} repeatedMistakes={true} onHint={()=>hints++}/>);
 expect(screen.queryByText(/სხვა გზითაც/)).toBeNull();fireEvent.click(screen.getByText('დახმარება'));expect(screen.getByText(/სხვა გზითაც/)).toBeTruthy();fireEvent.click(screen.getByText('მინიშნება'));expect(hints).toBe(1);expect(screen.queryByText('რატომ არ იყო სწორი?')).toBeNull();
 fireEvent.click(screen.getByText('სხვაგვარად ამიხსენი'));expect(screen.getByRole('status').textContent).toContain(getSubtopic(ref.grade,ref.topicId,ref.subtopicId)!.summary);
 rerender(<AxiHelp question={q} subtopic={getSubtopic(ref.grade,ref.topicId,ref.subtopicId)!} answered correct={false} repeatedMistakes onHint={()=>hints++}/>);
 fireEvent.click(screen.getByText('რატომ არ იყო სწორი?'));expect(screen.getByRole('status').textContent).toBe(q.explanation);
});
it('does not allow the retired scored diagnostic mode to start',()=>{
 function Controls(){const {startPractice,session}=usePractice();return <><button onClick={()=>startPractice(ref,null,{diagnostic:true})}>start</button><p data-testid="state">{session?'active':'none'}</p></>;}
 render(<PracticeProvider mode="demo" studentId="student" initialGrade={2}><Controls/></PracticeProvider>);
 fireEvent.click(screen.getByText('start'));expect(screen.getByTestId('state').textContent).toBe('none');expect(loadAttempts()).toHaveLength(0);
});
it('offers a different reviewed example after repeated errors only after submission',()=>{
 const q=generateQuestion(ref,333)!;
 render(<AxiHelp question={q} subtopic={getSubtopic(ref.grade,ref.topicId,ref.subtopicId)!} answered correct={false} repeatedMistakes onHint={()=>{}}/>);
 fireEvent.click(screen.getByText('დახმარება'));fireEvent.click(screen.getByText('სხვა მაგალითი'));
 expect(screen.getByText(/42 → 32/)).toBeTruthy();expect(screen.getByText(/32 → 24/)).toBeTruthy();
});
it('shows a prerequisite recommendation from saved work and starts ordinary practice',()=>{
 const attempts=Array.from({length:2},(_,session)=>({id:`saved-${session}`,ref,key:'',score:0,correct:1,incorrect:3,startedAt:'2026-01-01T00:00:00Z',finishedAt:'2026-01-01T01:00:00Z',seconds:60,completed:false,answers:Array.from({length:4},(_,i)=>({questionId:`g2-u05-${i%2?'14':'13'}~${session*100+i}`,choice:'1',correct:i===3,at:`2026-01-0${session+1}T00:00:0${i}Z`,previousScore:0,scoreAfter:0,delta:0}))}));
 localStorage.setItem('axiom-academy.practice.v1',JSON.stringify({version:1,attempts}));
 function Status(){const {session}=usePractice();return <span data-testid="check">{session ? `${session.ref.subtopicId}:${Boolean(session.diagnostic)}`:'none'}</span>;}
 render(<PracticeProvider mode="demo" studentId="student" initialGrade={2}><AdaptivePath/><Status/></PracticeProvider>);
 expect(screen.getByText('ათეულები და ერთეულები')).toBeTruthy();expect(screen.getByText(/ჩვეულებრივი ვარჯიშია/)).toBeTruthy();fireEvent.click(screen.getByText('ვარჯიშის დაწყება'));
 expect(screen.getByTestId('check').textContent).toBe('u01-tens-and-ones:false');
});
it('does not replace an unfinished practice session when following a recommendation',()=>{
 const attempts=Array.from({length:2},(_,n)=>({id:`history-${n}`,ref,key:'',score:0,correct:0,incorrect:4,startedAt:'2026-01-01T00:00:00Z',finishedAt:'2026-01-01T01:00:00Z',seconds:60,completed:false,answers:Array.from({length:4},(_,i)=>({questionId:`g2-u05-${i%2?'14':'13'}~${n*100+i}`,choice:'1',correct:false,at:`2026-01-0${n+1}T00:00:0${i}Z`,previousScore:0,scoreAfter:0,delta:0}))}));
 localStorage.setItem('axiom-academy.practice.v1',JSON.stringify({version:1,attempts}));
 function Controls(){const {session,startPractice}=usePractice();return <><button onClick={()=>startPractice(ref)}>existing</button><span data-testid="current">{session?.id ?? 'none'}</span></>;}
 render(<PracticeProvider mode="demo" studentId="student" initialGrade={2}><AdaptivePath/><Controls/></PracticeProvider>);
 fireEvent.click(screen.getByText('existing'));const id=screen.getByTestId('current').textContent;fireEvent.click(screen.getByText('მიმდინარე ვარჯიშის გაგრძელება'));expect(screen.getByTestId('current').textContent).toBe(id);
});
