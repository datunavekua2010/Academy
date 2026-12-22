// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Grade1Diagnostic } from '../src/learning-path/Grade1Diagnostic';
import { GRADE1_ITEMS, evaluateGrade1, orderGrade1Topics } from '../src/learning-path/grade1-test';
import { getGrade } from '../src/practice/curriculum';
beforeEach(()=>sessionStorage.clear());afterEach(()=>{cleanup();sessionStorage.clear();});
it('has 25 fixed items with four unique choices and consistent corrected answers',()=>{
 expect(GRADE1_ITEMS).toHaveLength(25);
 for(const [i,q] of GRADE1_ITEMS.entries()){expect(q.id).toBe(i+1);expect(new Set(q.options).size).toBe(4);expect(q.answer).toBeGreaterThanOrEqual(0);expect(q.answer).toBeLessThan(4);}
 expect(GRADE1_ITEMS[3].options[GRADE1_ITEMS[3].answer]).toBe('67');
 expect(GRADE1_ITEMS[10].options[GRADE1_ITEMS[10].answer]).toBe('2');
 expect(GRADE1_ITEMS[14].options[GRADE1_ITEMS[14].answer]).toBe('26');
});
it('orders developing sections first and strong ones last; all strong keeps curriculum order',()=>{
 const topics=getGrade(1).topics, perfect=GRADE1_ITEMS.map(q=>q.answer);
 expect(evaluateGrade1(perfect).points).toBe(100); expect(evaluateGrade1(Array(25).fill(4)).points).toBe(0);
 expect(orderGrade1Topics(topics,perfect).map(x=>x.id)).toEqual(topics.map(x=>x.id));
 const weak=[...perfect]; for(let i=0;i<5;i++)weak[i]=4;
 const ranked=orderGrade1Topics(topics,weak).map(x=>x.id);
 expect(ranked.indexOf('ricxvebi20')).toBeLessThan(ranked.indexOf('Sekreba'));
 expect(ranked.indexOf('mdebareoba')).toBeGreaterThan(ranked.indexOf('ricxvebi20'));
 expect(ranked.indexOf('mdebareoba')).toBeLessThan(ranked.indexOf('Sekreba'));
 expect(()=>orderGrade1Topics(topics,weak.slice(1))).toThrow();
});
it('asks 25 questions, then the two preference questions, and never displays the results',()=>{
 render(<Grade1Diagnostic preview/>);fireEvent.click(screen.getByRole('button',{name:'დაწყება'}));
 for(const item of GRADE1_ITEMS){
  const group=screen.getByRole('group');expect(within(group).getAllByRole('radio')).toHaveLength(5);
  fireEvent.click(within(group).getByRole('radio',{name:'არ ვიცი'}));
  expect(screen.queryByText(/სწორია|არასწორია|100 ქულა/)).toBeNull();fireEvent.click(screen.getByRole('button',{name:'შემდეგი'}));
 }
 fireEvent.click(screen.getByRole('radio',{name:'ახალი თემების აღმოჩენა'}));fireEvent.click(screen.getByRole('button',{name:'შემდეგი'}));
 fireEvent.click(screen.getByRole('radio',{name:'მათემატიკა'}));fireEvent.click(screen.getByRole('button',{name:'ტესტის დასრულება'}));
 expect(screen.getByText(/შეფასება დასრულებულია/)).toBeTruthy();expect(screen.queryByText(/სასწავლო გზა შეიქმნა|შენი სასწავლო გზა შექმნილია/)).toBeNull();
 expect(screen.queryByRole('list')).toBeNull();expect(screen.queryByText(/სწორია|არასწორია|100 ქულა/)).toBeNull();
 const saved=sessionStorage.getItem('axiom.preview.grade1.diagnostic.v1')!;expect(saved).toBe('done');expect(saved).not.toContain('არ ვიცი');expect(saved).not.toContain('მათემატიკა');expect(sessionStorage.getItem('axiom.preview.grade1.path.v1')).toBeNull();
});
it('does not pretend account purchase or server persistence exists',()=>{
 render(<Grade1Diagnostic preview={false}/>);expect(screen.getByText(/ანგარიშით საწყისი შეფასება ამჟამად მიუწვდომელია/)).toBeTruthy();expect(screen.queryByRole('button',{name:'დაწყება'})).toBeNull();
});
