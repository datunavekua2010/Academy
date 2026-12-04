// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LESSON_CONTENT } from '../src/lessons/content';
import { GuidedOrder, PairGroups } from '../src/lessons/exercises/FoundationTools';
import { FoundationPractice } from '../src/lessons/FoundationPractice';
import { GRADE1_PRACTICE, REVIEW_COMPARE_SKILLS, reviewSkills } from '../src/lessons/grade1Foundations';
import { generateQuestion, hasTemplates } from '../src/practice/generator';
vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode:'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ startPractice:vi.fn(),session:null,attempts:[] }) }));
beforeEach(()=>localStorage.clear());
afterEach(()=>{cleanup();localStorage.clear();});
describe('comparison lessons 21–23',()=>{
 it('provides checks, reviewed banks, and two observations per review skill',()=>{
  for (const id of ['g1-u13-l3','g1-u13-l4','g1-u13-l5']) {
   const lesson=LESSON_CONTENT[id]; const checks=lesson.activities.filter(a=>a.stage==='check');
   expect(lesson.screenCount).toBe(id.endsWith('l5')?12:10);
   if(!id.endsWith('l5')) expect(checks).toHaveLength(2);
   for (const a of lesson.activities) if(a.kind==='question' && a.sourceTemplateId) {
    const ref=GRADE1_PRACTICE[a.skill as keyof typeof GRADE1_PRACTICE]; expect(hasTemplates(ref)).toBe(true);
    const original=generateQuestion(ref,a.sourceSeed!,{templateId:a.sourceTemplateId})!;
    expect(a.prompt).toBe(original.prompt); expect(a.explanation).toBe(original.explanation);
   }
  }
  const checks=LESSON_CONTENT['g1-u13-l5'].activities.filter(a=>a.kind==='question'&&a.stage==='check');
  expect(checks).toHaveLength(2);
  expect(reviewSkills({compare100:{firstCorrect:1,total:3},orderUpDown:{firstCorrect:1,total:2},difference:{firstCorrect:0,total:1}},REVIEW_COMPARE_SKILLS)).toEqual(['compare100','orderUpDown']);
 });
 it('checks each guided card and retains the order on an incorrect choice',()=>{
  render(<GuidedOrder items={[7,2,5]} direction="asc" />);
  fireEvent.click(screen.getByRole('button',{name:'7'}));expect(screen.getByRole('status').textContent).toContain('ჯერ არა');
  fireEvent.click(screen.getByRole('button',{name:'მინიშნება'}));expect(screen.getByText('მოძებნე დარჩენილთაგან უმცირესი.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'2'}));fireEvent.click(screen.getByRole('button',{name:'5'}));fireEvent.click(screen.getByRole('button',{name:'7'}));
  expect(screen.getByRole('status').textContent).toContain('მზადაა');
 });
 it('pairs one at a time and shows only the leftovers at the end',()=>{
  render(<PairGroups a={5} b={3} />);
  const pair=screen.getByRole('button',{name:'ერთი წყვილის შექმნა'});
  fireEvent.click(pair); expect(screen.getByRole('status').textContent).toContain('1');
  fireEvent.click(pair); fireEvent.click(pair);
  expect(screen.getByRole('status').textContent).toContain('დარჩა 2');
  expect(pair.hasAttribute('disabled')).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'თავიდან'})); expect(pair.hasAttribute('disabled')).toBe(false);
 });
 it('offers only weak and insufficient review skills',async()=>{
  render(<FoundationPractice lessonId="g1-u13-l5" results={{compare100:{firstCorrect:1,total:3},orderUpDown:{firstCorrect:2,total:2},difference:{firstCorrect:0,total:1}}} />);
  await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]')).toHaveLength(2));
  const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');
  expect(rows.map((r:{lessonId:string})=>r.lessonId)).toEqual(['g1-u13-l5@grade1-foundations-v1:compare100','g1-u13-l5@grade1-foundations-v1:difference']);
  expect(screen.getByText(/არასაკმარისი პასუხი/)).toBeTruthy();
 });
});
