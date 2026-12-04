// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LESSON_CONTENT } from '../src/lessons/content';
import { AdditionTable, AdditionWays, BuildDouble, JoiningGroups } from '../src/lessons/exercises/FoundationTools';
import { FoundationPractice } from '../src/lessons/FoundationPractice';
import { FOUNDATION_HOMEWORK, GRADE1_PRACTICE, REVIEW_ADDITION_SKILLS, foundationFollowupId } from '../src/lessons/grade1Foundations';
import { evaluateAnswer } from '../src/lessons/check';
import { generateQuestion, hasTemplates } from '../src/practice/generator';
import { hasLessonPracticeMapping } from '../src/lessons/followups';
vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode:'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ startPractice:vi.fn(), session:null,attempts:[] }) }));
beforeEach(()=>localStorage.clear());
afterEach(()=>{cleanup();localStorage.clear();});
const ids=['g1-u14-l1','g1-u14-l2','g1-u14-l5','g1-u15-l1','g1-u15-l2','g1-u15-l3','g1-u15-l4'];
describe('addition lessons',()=>{
 it('keeps unconfirmed lessons unpublished and checks all available mappings',()=>{
  expect(LESSON_CONTENT['g1-u14-l3']).toBeTruthy(); expect(LESSON_CONTENT['g1-u14-l4']).toBeTruthy();
  for(const id of ids){
   const l=LESSON_CONTENT[id]; expect(l).toBeTruthy(); expect(l.screenCount).toBe(id==='g1-u15-l4'?12:10);
   const checks=l.activities.filter(a=>a.kind==='question'&&a.stage==='check');
   if(id!=='g1-u15-l4') expect(checks).toHaveLength(2);
   for(const a of l.activities){if(a.kind!=='question'||!a.sourceTemplateId)continue; const ref=GRADE1_PRACTICE[a.skill as keyof typeof GRADE1_PRACTICE];
    const original=generateQuestion(ref,a.sourceSeed!,{templateId:a.sourceTemplateId})!;
    expect(original.templateId).toBe(a.sourceTemplateId); expect(a.prompt).toBe(original.prompt); expect(a.explanation).toBe(original.explanation);
    if(original.visual) expect(a.visual).toEqual({type:'bank-text',text:original.visual});
    const answer=a.response.type==='choice'?a.response.options.find(x=>x.text===original.answer)?.id:original.answer;
    expect(evaluateAnswer(a,answer??'').verdict,`${id}/${a.id}`).toBe('correct');
   }
   for(const skill of id==='g1-u15-l4'?REVIEW_ADDITION_SKILLS:FOUNDATION_HOMEWORK[id]) { expect(hasTemplates(GRADE1_PRACTICE[skill])).toBe(true);expect(hasLessonPracticeMapping(foundationFollowupId(id,skill))).toBe(true); }
  }
  const review=LESSON_CONTENT['g1-u15-l4'].activities.filter(a=>a.kind==='question'&&a.stage==='check');
  expect(review).toHaveLength(2);
 });
 it('moves objects one at a time and handles empty groups',()=>{
  render(<JoiningGroups groups={[2,0,1]} />);expect(screen.getByRole('button',{name:'ჯგუფი ბ: ერთის გაერთიანება'}).hasAttribute('disabled')).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'ჯგუფი ა: ერთის გაერთიანება'}));expect(screen.getByRole('status').textContent).toContain('1');
  fireEvent.click(screen.getByRole('button',{name:'ჯგუფი ა: ერთის გაერთიანება'}));fireEvent.click(screen.getByRole('button',{name:'ჯგუფი გ: ერთის გაერთიანება'}));expect(screen.getByRole('status').textContent).toContain('2 + 0 + 1 = 3');
 });
 it('accepts new combinations but rejects an identical or reversed pair',()=>{
  render(<AdditionWays target={3} />);
  fireEvent.click(screen.getByRole('button',{name:'ბ ჯგუფში ერთის დამატება'}));fireEvent.click(screen.getByRole('button',{name:'ბ ჯგუფში ერთის დამატება'}));fireEvent.click(screen.getByRole('button',{name:'ბ ჯგუფში ერთის დამატება'}));
  fireEvent.click(screen.getByRole('button',{name:'შეამოწმე წყვილი'})); expect(screen.getByRole('status').textContent).toContain('ახალი');
  for(let i=0;i<3;i++){fireEvent.click(screen.getByRole('button',{name:'ბ ჯგუფიდან ერთის ამოღება'}));fireEvent.click(screen.getByRole('button',{name:'ა ჯგუფში ერთის დამატება'}));}
  fireEvent.click(screen.getByRole('button',{name:'შეამოწმე წყვილი'}));expect(screen.getByRole('status').textContent).toContain('უკვე');
 });
 it('requires matching groups for a double and reveals selected table cells',()=>{
  const view=render(<BuildDouble amount={2}/>); const join=screen.getByRole('button',{name:'ტოლი ჯგუფების გაერთიანება'});expect(join.hasAttribute('disabled')).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'+ ერთი ბ ჯგუფში'}));fireEvent.click(screen.getByRole('button',{name:'+ ერთი ბ ჯგუფში'}));fireEvent.click(join);expect(screen.getByRole('status').textContent).toContain('2 + 2 = 4');
  view.unmount();render(<AdditionTable />);fireEvent.click(screen.getByRole('button',{name:'მწკრივი 2, სვეტი 3'}));expect(screen.getByRole('status').textContent).toContain('2 + 3 = 5');
 });
 it('adds fixed practice alongside weak and insufficient skills',async()=>{
  const all=Object.fromEntries(REVIEW_ADDITION_SKILLS.map(s=>[s,{firstCorrect:2,total:2}]));all.addTruth={firstCorrect:0,total:2};all.addTable={firstCorrect:1,total:1};
  render(<FoundationPractice lessonId="g1-u15-l4" results={all} />);
  await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]')).toHaveLength(3));
  const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(rows.map((r:{lessonId:string})=>r.lessonId)).toEqual([foundationFollowupId('g1-u15-l4','addMeaning'),foundationFollowupId('g1-u15-l4','addTruth'),foundationFollowupId('g1-u15-l4','addTable')]);
  expect(screen.getByText(/არასაკმარისი პასუხი/)).toBeTruthy();
 });
});
