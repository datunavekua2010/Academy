// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LESSON_CONTENT } from '../src/lessons/content';
import { getLessonEntry } from '../src/lessons/catalog';
import { parseLessonsRoute } from '../src/lessons/routes';
import { FOUNDATION_HOMEWORK, GRADE1_PRACTICE, foundationFollowupId, type FoundationSkill } from '../src/lessons/grade1Foundations';
import { generateQuestion, hasTemplates } from '../src/practice/generator';
import { evaluateAnswer } from '../src/lessons/check';
import { hasLessonPracticeMapping } from '../src/lessons/followups';
import { EqualHalves, RemoveObjects, SubtractionTable, SubtractionWays, TensWork } from '../src/lessons/exercises/FoundationSubtractionTools';
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();localStorage.clear();});
const ids=[...Array.from({length:6},(_,i)=>`g1-u16-l${i+1}`),...Array.from({length:4},(_,i)=>`g1-u17-l${i+1}`)];
const expected=[['ra-aris-Gamokleba','SuratiT-10-gamokleba'],['teqsti-gamokleba','xazze-gamokleba'],['nuli-taviT-gamokleba','cxrili-20-gamokleba'],['uknobi-ricxvi','martalia-tu-ara-gamokleba'],['gamoakeli-raodenoba','ramdenit-naklebi'],['Cevrebi-arCevani','gamokleba-cxrili-Sevseba'],['ateulebi-ateulebi','ateulebis-gamokleba'],['orcifra-ertcifra','gadajgufebiT'],['esveTis-chamowerTa','nulidan-9-mde'],['aszeulSi','Sedareba-10Tan']];
describe('Grade 1 lessons 33–42',()=>{
 it('uses requested homework addresses, attached catalog entries and grouped screens',()=>{
  ids.forEach((id,i)=>{const lesson=LESSON_CONTENT[id];expect(getLessonEntry(id)).toBeTruthy();expect(parseLessonsRoute(id)).toMatchObject({page:'lesson'});const redesigned=true;expect(lesson.screenCount).toBe(redesigned?10:7);
   expect([...new Set(lesson.activities.map(a=>a.screen))]).toEqual(redesigned?[1,2,3,4,5,6,7,8,9]:[1,2,3,4,5,6]);
   const checks=lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check');if(redesigned) expect(checks).toHaveLength(2);else {expect(checks.length).toBeGreaterThanOrEqual(4);expect(checks.length).toBeLessThanOrEqual(6);}
   const skills=FOUNDATION_HOMEWORK[id];expect(skills.map(s=>GRADE1_PRACTICE[s].subtopicId)).toEqual(expected[i]);
   for(const s of skills){expect(hasTemplates(GRADE1_PRACTICE[s])).toBe(true);expect(hasLessonPracticeMapping(foundationFollowupId(id,s))).toBe(true);}
  });
 });
 it('retains each verified bank prompt, diagram and key',()=>{
  let count=0;for(const id of ids)for(const a of LESSON_CONTENT[id].activities){if(a.kind!=='question'||!a.sourceTemplateId)continue;count++;
   const original=generateQuestion(GRADE1_PRACTICE[a.skill as FoundationSkill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;
   expect(original.templateId).toBe(a.sourceTemplateId);expect(a.prompt).toBe(original.prompt);expect(a.explanation).toBe(original.explanation);
   if(original.visual)expect(a.visual).toEqual({type:'bank-text',text:original.visual});
   const input=a.response.type==='choice'?a.response.options.find(o=>o.text===original.answer)?.id:original.answer;
   expect(evaluateAnswer(a,input??'').verdict,`${id}/${a.id}`).toBe('correct');
  }expect(count).toBeGreaterThanOrEqual(20);
 });
 it('moves and restores individual objects and reports remaining',()=>{
  render(<RemoveObjects total={5} goal={2}/>);fireEvent.click(screen.getByRole('button',{name:/ვაშლი 1: ჯგუფშია/}));fireEvent.click(screen.getByRole('button',{name:/ვაშლი 2: ჯგუფშია/}));
  expect(screen.getByText(/5 − 2 = 3/)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:/ვაშლი 1: გამოტანილია/}));expect(screen.getByText(/5 − 1 = 4/)).toBeTruthy();
 });
 it('recognizes equal halves using tap controls',()=>{
  render(<EqualHalves total={4}/>);expect(screen.getByText(/ჯერ არ არის ტოლი/)).toBeTruthy();
  for(let i=0;i<2;i++)fireEvent.click(screen.getAllByRole('button',{name:/კუბიკი პირველ ყუთში/})[0]);
  expect(screen.getByText(/ნახევარია 2/)).toBeTruthy();
 });
 it('keeps tens arithmetic accurate while adding, removing and resetting',()=>{
  render(<TensWork start={2}/>);fireEvent.click(screen.getByRole('button',{name:'ათეულის დამატება'}));fireEvent.click(screen.getByRole('button',{name:'ათეულის გამოკლება'}));
  expect(screen.getByRole('status').textContent).toContain('20 + 10 − 10 = 20');fireEvent.click(screen.getByRole('button',{name:'თავიდან'}));expect(screen.getByRole('status').textContent).toContain('20 + 0 − 0 = 20');
 });
 it('restricts subtraction tables to non-negative cells',()=>{
  render(<SubtractionTable />);expect(screen.getByRole('button',{name:'მწკრივი 2, სვეტი 3'}).hasAttribute('disabled')).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'მწკრივი 5, სვეტი 3'}));expect(screen.getByRole('status').textContent).toContain('5 − 3 = 2');
 });
 it('accepts new ways and rejects duplicate ways',()=>{
  render(<SubtractionWays target={5}/>);fireEvent.click(screen.getByRole('button',{name:'შეამოწმე გზა'}));expect(screen.getByRole('status').textContent).toContain('ახალი');
  fireEvent.click(screen.getByRole('button',{name:'შეამოწმე გზა'}));expect(screen.getByRole('status').textContent).toContain('უკვე');
  fireEvent.click(screen.getByRole('button',{name:'+ საწყისი'}));fireEvent.click(screen.getByRole('button',{name:'+ გამოტანილი'}));fireEvent.click(screen.getByRole('button',{name:'შეამოწმე გზა'}));expect(screen.getByRole('status').textContent).toContain('ახალი');
 });
});
