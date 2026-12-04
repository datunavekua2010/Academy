// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {Grade6YearSummary} from '../src/lessons/exercises/Grade6YearSummary';
import {LEARN_STORAGE_KEY,lessonProgressKey,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import {GRADE6_LABEL,GRADE6_PRACTICE} from '../src/lessons/grade6Foundations';
const start=vi.fn();
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({session:null,startPractice:start,progressFor:()=>({attempts:0,bestScore:0})})}));
vi.mock('../src/router',()=>({navigate:vi.fn()}));
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();start.mockClear()});
describe('Grade 6 year-end evidence',()=>{
 it('uses current first attempts rather than stale final results and counts the newly available lessons',()=>{
  localStorage.setItem(LEARN_STORAGE_KEY,JSON.stringify({[lessonProgressKey('g6-u20-l1')]:{status:'completed',skills:{g6U01_4:{firstCorrect:2,total:2}}},[lessonProgressKey('g6-u20-l67')]:{status:'completed'},[lessonProgressKey('g6-u20-l72')]:{status:'completed',skills:{g6U18_8:{firstCorrect:0,total:1}}}}));resetProgressCache();
  const view=render(<Grade6YearSummary mode="feedback" preview={false} results={{g6U04_6:{firstCorrect:0,total:1}}}/>);
  expect(screen.getByText(/დასრულებული გაკვეთილები 1–71: 2\/71/)).toBeTruthy();expect(screen.getByText(new RegExp(`${GRADE6_LABEL.g6U01_4} — 2/2`))).toBeTruthy();expect(screen.getByText(GRADE6_LABEL.g6U04_6)).toBeTruthy();expect(screen.queryByText(GRADE6_LABEL.g6U18_8)).toBeNull();expect(screen.getByText(/საკმარისად არ შეფასებულა/)).toBeTruthy();
  view.rerender(<Grade6YearSummary mode="plan" preview={false} results={{g6U04_6:{firstCorrect:0,total:1}}}/>);fireEvent.change(screen.getByRole('combobox',{name:'შემდეგი ნაბიჯი'}),{target:{value:'g6U04_6'}});fireEvent.click(screen.getByRole('button',{name:'ამ თემაზე ვარჯიში'}));expect(start).toHaveBeenCalledWith(GRADE6_PRACTICE.g6U04_6);
  view.rerender(<Grade6YearSummary mode="celebrate" preview={false} results={{}}/>);expect(screen.getByText(/სერტიფიკატი არ გაცემულა/)).toBeTruthy();expect(screen.getByText(/2\/71/)).toBeTruthy();
 });
 it('falls back to saved final evidence when no current attempts are available',()=>{
  localStorage.setItem(LEARN_STORAGE_KEY,JSON.stringify({[lessonProgressKey('g6-u20-l72')]:{status:'completed',skills:{g6U18_8:{firstCorrect:0,total:1}}}}));resetProgressCache();render(<Grade6YearSummary mode="feedback" preview={false} results={{}}/>);expect(screen.getByText(GRADE6_LABEL.g6U18_8)).toBeTruthy();
 });
});
