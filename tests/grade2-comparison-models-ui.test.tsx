// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {useState} from 'react';
import {ResponseInput} from '../src/lessons/exercises/ResponseInput';
import {LESSON_CONTENT} from '../src/lessons/content';
import {evaluateAnswer} from '../src/lessons/check';
import {lessonReviewRecommendations} from '../src/lessons/foundationSkills';
import {GRADE2_REVIEW_SETS} from '../src/lessons/grade2Foundations';
afterEach(cleanup);
describe('sorting and review recommendations',()=>{
 it.each(['g2-u06-l4','g2-u08-l4'])('supports tap, correction and drag on %s',id=>{
  const q=LESSON_CONTENT[id].activities.find(a=>a.kind==='question'&&a.response.type==='number-bins')!;if(q.kind!=='question'||q.response.type!=='number-bins')throw Error('missing bins');const r=q.response;
  function Example(){const [v,setV]=useState('');return <><ResponseInput response={r} value={v} onChange={x=>setV(String(x))} onSubmit={()=>{}} disabled={false} label="პასუხი"/><output>{v?evaluateAnswer(q,v).verdict:'empty'}</output></>}
  const {container}=render(<Example/>);const group=screen.getByRole('group',{name:'დასალაგებელი ბარათები'});
  fireEvent.click(within(group).getByRole('button',{name:r.items[0]}));fireEvent.click(screen.getByRole('button',{name:r.bins[1]}));expect(screen.getByText('incomplete',{selector:'output'})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:`ამოღება: ${r.items[0]}`}));
  const transfer={setData:()=>{},getData:()=> '0'};fireEvent.dragStart(within(group).getByRole('button',{name:r.items[0]}),{dataTransfer:transfer});fireEvent.drop(container.querySelectorAll('.ix-bin')[0],{dataTransfer:transfer});
  for(let i=1;i<r.items.length;i++){fireEvent.click(within(group).getByRole('button',{name:r.items[i]}));fireEvent.click(screen.getByRole('button',{name:r.bins[r.answers[i]]}));}
  expect(screen.getByText('correct',{selector:'output'})).toBeTruthy();
 });
 it('recommends only first-attempt weak topics and marks insufficient evidence',()=>{
  const skills=GRADE2_REVIEW_SETS['g2-u07-l3'];const results=Object.fromEntries(skills.map(s=>[s,{firstCorrect:2,total:2}]));results.g2C100={firstCorrect:1,total:2};results.g2GreatLeast={firstCorrect:0,total:1};
  const {weak,insufficient}=lessonReviewRecommendations(results,skills);expect(weak).toEqual(['g2C100']);expect(insufficient).toEqual(['g2GreatLeast']);
 });
});
