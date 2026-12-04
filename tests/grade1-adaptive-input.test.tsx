// @vitest-environment jsdom
import {afterEach,beforeEach,expect,it} from 'vitest';
import {useState, type ComponentType} from 'react';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {PracticeProvider} from '../src/practice/PracticeProvider';
import {Practice} from '../src/student/pages/Practice';
import {Homework} from '../src/student/pages/Homework';
import {StudentSessionProvider} from '../src/student/session';
import {generateQuestion} from '../src/practice/generator';
import {startSession} from '../src/practice/session';
import {loadAttempts,saveDraft} from '../src/practice/store';
import {createAdaptiveState,nextAdaptiveQuestion,answerAdaptive} from '../src/adaptive/grade1-adaptive';
function Toggle({Page}:{Page:ComponentType}){const [shown,setShown]=useState(true);return <><button onClick={()=>setShown(!shown)}>change page</button>{shown?<Page/>:<p>other page</p>}</>;}
const ref={grade:1 as const,topicId:'Sekreba',subtopicId:'SuratiT-10'};
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();localStorage.clear();});
it.each([['practice',Practice],['homework',Homework]] as const)('keeps the original unsubmitted input through diagnostics and targeted %s practice',(_name,Page)=>{
 const question=generateQuestion(ref,123,{templateId:'g1-u06-2-animals'})!;expect(question.answerMode).toBe('number');
 const original=startSession(ref,[question]);saveDraft(original);
 render(<StudentSessionProvider previewOnly><PracticeProvider mode="demo" studentId="owner" initialGrade={1}><Toggle Page={Page}/></PracticeProvider></StudentSessionProvider>);
 const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;fireEvent.change(input,{target:{value:'73'}});
 fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));fireEvent.click(screen.getByText('სირთულის გარკვევა'));expect(input.value).toBe('73');fireEvent.click(screen.getByText('დაწყება'));
 let state=createAdaptiveState({target:ref,originalQuestionId:question.id,originalSessionId:original.id,originalCorrect:null})!;
 for(let i=0;i<2;i++){const item=nextAdaptiveQuestion(state)!;const wrong=item.options.find(x=>x!==item.answer)!;fireEvent.click(within(screen.getByRole('dialog')).getByLabelText(wrong));fireEvent.click(screen.getByText('შემდეგი'));state=answerAdaptive(state,wrong)!;}
 expect(loadAttempts()).toHaveLength(0);fireEvent.click(screen.getByText('ამ უნარის ვარჯიში'));
 expect(document.querySelector('[hidden] #answer-entry-input')).toBe(input);expect(input.value).toBe('73');
 fireEvent.click(screen.getByText('change page'));expect(input.isConnected).toBe(false);fireEvent.click(screen.getByText('change page'));expect(document.querySelector('[hidden] #answer-entry-input')).toBe(input);expect(input.value).toBe('73');
 fireEvent.click(screen.getByRole('button',{name:/სესიიდან გასვლა/}));
 expect(screen.getByLabelText('ჩაწერე პასუხი')).toBe(input);expect(input.value).toBe('73');
 expect(loadAttempts()).toHaveLength(1);expect(loadAttempts()[0].assignmentId).toBeNull();
});
it('restores submitted-question feedback after targeted practice',()=>{
 const question=generateQuestion(ref,124,{templateId:'g1-u06-2-animals'})!;const original=startSession(ref,[question]);saveDraft(original);
 render(<StudentSessionProvider previewOnly><PracticeProvider mode="demo" studentId="owner" initialGrade={1}><Practice/></PracticeProvider></StudentSessionProvider>);
 const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;fireEvent.change(input,{target:{value:'999'}});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));
 expect(screen.getByText('ჯერ არ გამოვიდა.')).toBeTruthy();expect(input.disabled).toBe(true);
 fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));fireEvent.click(screen.getByText('სირთულის გარკვევა'));fireEvent.click(screen.getByText('დაწყება'));
 let state=createAdaptiveState({target:ref,originalQuestionId:question.id,originalSessionId:original.id,originalCorrect:false})!;
 const probe=nextAdaptiveQuestion(state)!;const wrong=probe.options.find(x=>x!==probe.answer)!;fireEvent.click(within(screen.getByRole('dialog')).getByLabelText(wrong));fireEvent.click(screen.getByText('შემდეგი'));state=answerAdaptive(state,wrong)!;
 fireEvent.click(screen.getByText('შემოწმების დასრულება'));fireEvent.click(screen.getByText('ამ უნარის ვარჯიში'));
 fireEvent.click(screen.getByRole('button',{name:/სესიიდან გასვლა/}));
 expect(screen.getByLabelText('ჩაწერე პასუხი')).toBe(input);expect(input.disabled).toBe(true);expect(screen.getByText('ჯერ არ გამოვიდა.')).toBeTruthy();
});
it('closes a diagnostic overlay when navigating away without losing the exercise input',()=>{
 const question=generateQuestion(ref,125,{templateId:'g1-u06-2-animals'})!;saveDraft(startSession(ref,[question]));
 render(<StudentSessionProvider previewOnly><PracticeProvider mode="demo" studentId="owner" initialGrade={1}><Toggle Page={Practice}/></PracticeProvider></StudentSessionProvider>);
 const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;fireEvent.change(input,{target:{value:'42'}});
 fireEvent.click(screen.getByText('Axi-ს ჰკითხე'));fireEvent.click(screen.getByText('სირთულის გარკვევა'));expect(screen.getByRole('dialog')).toBeTruthy();
 fireEvent.click(screen.getByText('change page'));expect(screen.queryByRole('dialog')).toBeNull();expect(document.body.style.overflow).toBe('');
 fireEvent.click(screen.getByText('change page'));expect(screen.getByLabelText('ჩაწერე პასუხი')).toBe(input);expect(input.value).toBe('42');
});
