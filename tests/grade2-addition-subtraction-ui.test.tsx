// @vitest-environment jsdom
import { afterEach,describe,it,expect } from 'vitest';
import { useState } from 'react';
import { cleanup,fireEvent,render,screen,within } from '@testing-library/react';
import { LESSON_CONTENT } from '../src/lessons/content';
import { ResponseInput } from '../src/lessons/exercises/ResponseInput';
import { HelpfulPair,OperationStrategy } from '../src/lessons/exercises/Grade2FoundationTools';
import { InteractionView } from '../src/practice/interactions/InteractionView';
import { generateQuestion } from '../src/practice/generator';
import { GRADE2_PRACTICE } from '../src/lessons/grade2Foundations';
import { evaluateAnswer } from '../src/lessons/check';
afterEach(cleanup);
describe('Grade 2 addition and subtraction interactions',()=>{
 it.each(['g2-u04-l5','g2-u05-l4'])('places bank answers in a real table with tap and retry: %s',id=>{
  const q=LESSON_CONTENT[id].activities.find(a=>a.kind==='question'&&a.stage==='check'&&a.response.type==='table-pick')!;
  if(q.kind!=='question'||q.response.type!=='table-pick')throw Error('table expected');const r=q.response;
  function Example(){const [value,setValue]=useState('');return <><ResponseInput response={r} value={value} onChange={v=>setValue(String(v))} onSubmit={()=>{}} disabled={false} label="პასუხი"/><output>{value?evaluateAnswer(q,value).verdict:'empty'}</output></>;}
  render(<Example/>); const group=screen.getByRole('group',{name:'რიცხვის ბარათები'});const wrong=r.options.find(o=>o.id!==r.answer)!,right=r.options.find(o=>o.id===r.answer)!;
  fireEvent.click(within(group).getByRole('button',{name:wrong.text}));fireEvent.click(screen.getByRole('button',{name:'ცარიელი უჯრა'}));expect(screen.getByText('incorrect')).toBeTruthy();
  fireEvent.click(within(group).getByRole('button',{name:right.text}));fireEvent.click(screen.getByRole('button',{name:'ცარიელი უჯრა'}));expect(screen.getByText('correct')).toBeTruthy();expect(screen.getByRole('table',{name:'შესავსები ცხრილი'})).toBeTruthy();
 });
 it('also accepts dragging a card to the table cell',()=>{
  const q=LESSON_CONTENT['g2-u04-l5'].activities.find(a=>a.kind==='question'&&a.stage==='check'&&a.response.type==='table-pick')!;if(q.kind!=='question'||q.response.type!=='table-pick')throw Error('table expected');const r=q.response;
  function Example(){const [v,setV]=useState('');return <><ResponseInput response={r} value={v} onChange={x=>setV(String(x))} onSubmit={()=>{}} disabled={false} label="პასუხი"/><output>{v}</output></>;}
  render(<Example/>);const data={setData:()=>{},getData:()=>r.answer};fireEvent.dragStart(screen.getByRole('button',{name:r.options.find(o=>o.id===r.answer)!.text}),{dataTransfer:data});fireEvent.drop(screen.getByRole('button',{name:'ცარიელი უჯრა'}),{dataTransfer:data});expect(screen.getByText(r.answer,{selector:'output'})).toBeTruthy();
 });
 it.each([['g2FillAddTable','g2-u04-table-interactive'],['g2FillSubTable','g2-u05-table-interactive']] as const)('supports an interactive homework table: %s', (skill,templateId)=>{
  const q=generateQuestion(GRADE2_PRACTICE[skill],45,{templateId})!;let submitted='';render(<InteractionView spec={q.interaction!} answer={q.answer} done={false} chosen={null} onSubmit={v=>{submitted=v;}}/>);
  fireEvent.click(within(screen.getByRole('group',{name:'რიცხვის ბარათები'})).getByRole('button',{name:q.answer}));fireEvent.click(screen.getByRole('button',{name:'ცარიელი უჯრა'}));fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(submitted).toBe(q.answer);
 });
 it('accepts different first pairs and marks a convenient ten',()=>{render(<HelpfulPair/>);fireEvent.click(screen.getByRole('button',{name:'6'}));fireEvent.click(screen.getByRole('button',{name:'3'}));expect(screen.getByRole('status').textContent).toContain('6 + 3 = 9');fireEvent.click(screen.getByRole('button',{name:'დაამატე დარჩენილი'}));expect(screen.getByRole('status').textContent).toContain('9 + 4 = 13');fireEvent.click(screen.getByRole('button',{name:'თავიდან'}));fireEvent.click(screen.getByRole('button',{name:'6'}));fireEvent.click(screen.getByRole('button',{name:'4'}));expect(screen.getByRole('status').textContent).toContain('ათეულს ქმნის');});
 it('allows mental, line and block strategies and a corrected answer',()=>{render(<OperationStrategy a={54} b={21} op="subtract"/>);fireEvent.click(screen.getByRole('button',{name:'გონებაში'}));fireEvent.change(screen.getByLabelText('პასუხი'),{target:{value:'31'}});fireEvent.click(screen.getByRole('button',{name:'შეამოწმე'}));expect(screen.getByRole('status').textContent).toContain('შეამოწმე');fireEvent.change(screen.getByLabelText('პასუხი'),{target:{value:'33'}});fireEvent.click(screen.getByRole('button',{name:'შეამოწმე'}));expect(screen.getByRole('status').textContent).toContain('სწორია');fireEvent.click(screen.getByRole('button',{name:'რიცხვითი ღერძი'}));expect(screen.getByText(/მიმდინარე რიცხვია/)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'ბლოკები'}));expect(screen.getByRole('group',{name:'გამოკლების დაფა'})).toBeTruthy();});
});
