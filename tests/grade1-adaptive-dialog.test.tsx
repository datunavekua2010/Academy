// @vitest-environment jsdom
import {afterEach,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {Grade1DiagnosticDialog} from '../src/adaptive/Grade1DiagnosticDialog';
import {GRADE1_PLANS} from '../src/adaptive/grade1-diagnostic';
import {answerAdaptive,createAdaptiveState,nextAdaptiveQuestion} from '../src/adaptive/grade1-adaptive';
afterEach(()=>cleanup());
const target=GRADE1_PLANS[1].targets[1];
function run(firstCorrect:boolean){
 let state=createAdaptiveState({target,originalQuestionId:'original~34',originalCorrect:null})!;
 const renderResult=render(<Grade1DiagnosticDialog target={target} originalQuestionId="original~34" storage="account" onSave={()=>true} onClose={()=>{}} onPractise={()=>false}/>);
 fireEvent.click(screen.getByText('დაწყება'));
 for(let i=0;i<(firstCorrect?3:2);i++){
  const q=nextAdaptiveQuestion(state)!;const choice=i===0&&firstCorrect?q.answer:q.options.find(o=>o!==q.answer)!;
  fireEvent.click(within(screen.getByRole('dialog')).getByLabelText(choice));fireEvent.click(screen.getByText('შემდეგი'));state=answerAdaptive(state,choice)!;
 }
 return renderResult;
}
it('different answers lead to different skill-specific explanations',()=>{
 const first=run(false);expect(screen.getByText(/„დათვლა“/)).toBeTruthy();first.unmount();
 run(true);expect(screen.getByText(/„დათვლის გაგრძელება“/)).toBeTruthy();
});
it('reports a failed account save truthfully while keeping the explanation usable',async()=>{
 render(<Grade1DiagnosticDialog target={target} storage="account" onSave={()=>{throw new Error('offline');}} onClose={()=>{}} onPractise={()=>false}/>);
 fireEvent.click(screen.getByText('დაწყება'));fireEvent.click(screen.getByText('შემოწმების დასრულება'));
 await waitFor(()=>expect(screen.getByText(/შედეგის შენახვა ვერ მოხერხდა/)).toBeTruthy());expect(screen.getByText('ჩემს სავარჯიშოზე დაბრუნება')).toBeTruthy();
});
