// @vitest-environment jsdom
import {afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {InteractionView} from '../src/practice/interactions/InteractionView';
import {parsePlanePoints,validateNumericFields,validatePlaneAnswer,validateSlider} from '../src/practice/graph-validation';
import type {InteractionSpec} from '../src/practice/interactions/types';
import {startSession,submitAnswer} from '../src/practice/session';
import type {Question} from '../src/practice/types';
afterEach(cleanup);
const plane:Extract<InteractionSpec,{kind:'plane'}>={kind:'plane',xmin:-5,xmax:5,ymin:-5,ymax:5,count:2,lineAnswer:{slope:2,intercept:1}};
const slider:Extract<InteractionSpec,{kind:'linear-slider'}>={kind:'linear-slider',min:-5,max:5,targetSlope:2,targetIntercept:1};
describe('graph and table controls',()=>{
 it('validates any two distinct in-bounds points, rejects invalid and repeated points',()=>{
  expect(validatePlaneAnswer('-2,-3;0,1','0,1;1,3',plane)).toBe(true);
  expect(validatePlaneAnswer('1,3;0,1','0,1;1,3',plane)).toBe(true);
  for(const input of ['0,1;0,1','0,1;1,2','0,1;10,21','0,1','0,1;1,3;2,5','bad'])expect(validatePlaneAnswer(input,'0,1;1,3',plane)).toBe(false);
  expect(parsePlanePoints('1,2;1,2')).toBeNull();
 });
 it('grades alternative line points through the normal session scoring flow',()=>{
  const q:Question={id:'test-line',grade:8,topicId:'u',subtopicId:'s',prompt:'plot',answerMode:'interactive',interaction:plane,answer:'0,1;1,3',options:[],explanation:'',difficulty:1};
  const state=startSession({grade:8,topicId:'u',subtopicId:'s'},[q]);
  expect(submitAnswer(state,'-2,-3;0,1')?.state.correct).toBe(1);
  expect(submitAnswer(state,'-2,-3;0,2')?.state.incorrect).toBe(1);
 });
 it('does not mark alternative valid points wrong after submission',()=>{
  render(<InteractionView spec={plane} answer="0,1;1,3" chosen="-2,-3;0,1" done onSubmit={()=>{}}/>);
  expect(screen.getByText('სწორია — ორივე წერტილი წრფეზეა.')).toBeTruthy();
  expect(screen.getByRole('button',{name:'(-2; -3)'}).getAttribute('class')).toContain('is-correct');
 });
 it('table accepts equivalent numeric values but not missing fields or variables',()=>{
  expect(validateNumericFields('1/2|-2','0.5|-2')).toBe(true);
  expect(validateNumericFields('1/2|','0.5|-2')).toBe(false);
  expect(validateNumericFields('x|-2','0.5|-2')).toBe(false);
  const submit=vi.fn();render(<InteractionView spec={{kind:'function-table',rows:[['x','y'],['2','']],blanks:[{row:1,col:1}]}} answer="4" chosen={null} done={false} onSubmit={submit}/>);
  fireEvent.change(screen.getByRole('textbox',{name:'ცხრილი: რიგი 2, სვეტი 2'}),{target:{value:'4'}});
  fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(submit).toHaveBeenCalledWith('4');
 });
 it('sliders submit the live graph values and accept parallel lines only when distinct',()=>{
  expect(validateSlider('2,1',slider)).toBe(true);expect(validateSlider('2,2',slider)).toBe(false);
  expect(validateSlider('2,2',{...slider,interceptNotEqual:1})).toBe(true);expect(validateSlider('2,1',{...slider,interceptNotEqual:1})).toBe(false);
  const submit=vi.fn();render(<InteractionView spec={slider} answer="2,1" chosen={null} done={false} onSubmit={submit}/>);
  fireEvent.change(screen.getByRole('slider',{name:/დახრილობა/}),{target:{value:'2'}});
  fireEvent.change(screen.getByRole('slider',{name:/გადაკვეთა/}),{target:{value:'1'}});
  expect(screen.getByRole('img',{name:/y = 2x \+ 1/})).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(submit).toHaveBeenCalledWith('2,1');
 });
});
it('function machine exposes an input/output control and submits the entered output',()=>{
 const submit=vi.fn();
 render(<InteractionView spec={{kind:'function-machine',input:4,multiplier:3,addend:2}} answer="14" chosen={null} done={false} onSubmit={submit}/>);
 expect(screen.getByText(/შესასვლელი: 4/)).toBeTruthy();
 fireEvent.change(screen.getByRole('textbox',{name:'გამოსავალი'}),{target:{value:'14'}});
 fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(submit).toHaveBeenCalledWith('14');
});
it('checks both the classifier and corrected numeric value',()=>{
 const submit=vi.fn();render(<InteractionView spec={{kind:'judgment-number',question:'სწორია?'}} answer="no|13" chosen={null} done={false} onSubmit={submit}/>);
 fireEvent.change(screen.getByRole('combobox',{name:'სწორია?'}),{target:{value:'no'}});
 fireEvent.change(screen.getByRole('textbox',{name:'სწორი მნიშვნელობა:'}),{target:{value:'13'}});
 fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(submit).toHaveBeenCalledWith('no|13');
});
it('provides keyboard-editable fields for both sets',()=>{
 const submit=vi.fn();render(<InteractionView spec={{kind:'set-fields',labels:['დომენი','არე']}} answer="1,2|3,4" chosen={null} done={false} onSubmit={submit}/>);
 fireEvent.change(screen.getByRole('textbox',{name:'დომენი:'}),{target:{value:'2,1'}});fireEvent.change(screen.getByRole('textbox',{name:'არე:'}),{target:{value:'4,3'}});
 fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(submit).toHaveBeenCalledWith('2,1|4,3');
});
it('supports typing coordinates as an alternative to tapping a dense plane',()=>{
 const submit=vi.fn();render(<InteractionView spec={{kind:'plane',xmin:-4,xmax:4,ymin:-4,ymax:4}} answer="-2,3" chosen={null} done={false} onSubmit={submit}/>);
 fireEvent.change(screen.getByRole('textbox',{name:'x კოორდინატი'}),{target:{value:'-2'}});fireEvent.change(screen.getByRole('textbox',{name:'y კოორდინატი'}),{target:{value:'3'}});fireEvent.click(screen.getByRole('button',{name:'წერტილის დამატება'}));fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(submit).toHaveBeenCalledWith('-2,3');
});
it('allows decimal and out-of-slider intercepts for distinct parallel lines',()=>{
 const parallel:Extract<InteractionSpec,{kind:'linear-slider'}>={kind:'linear-slider',min:-6,max:6,targetSlope:-1,targetIntercept:4,fixedSlope:true,interceptNotEqual:4,referenceLine:{slope:-1,intercept:4}};
 expect(validateSlider('-1,4',parallel)).toBe(false);expect(validateSlider('-1,2.5',parallel)).toBe(true);expect(validateSlider('-1,20',parallel)).toBe(true);
 const submit=vi.fn();render(<InteractionView spec={parallel} answer="-1,3" chosen={null} done={false} onSubmit={submit}/>);
 fireEvent.change(screen.getByRole('textbox',{name:'b-ის ზუსტი მნიშვნელობა'}),{target:{value:'-'}});expect(screen.getByRole('button',{name:'შემოწმება'})).toHaveProperty('disabled',true);fireEvent.change(screen.getByRole('textbox',{name:'b-ის ზუსტი მნიშვნელობა'}),{target:{value:'-2,5'}});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(submit).toHaveBeenCalledWith('-1,-2.5');
});
