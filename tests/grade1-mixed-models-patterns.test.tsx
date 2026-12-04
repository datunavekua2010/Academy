// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { LESSON_CONTENT } from '../src/lessons/content';
import { getLessonEntry } from '../src/lessons/catalog';
import { parseLessonsRoute } from '../src/lessons/routes';
import { FOUNDATION_HOMEWORK, GRADE1_PRACTICE, foundationFollowupId, type FoundationSkill } from '../src/lessons/grade1Foundations';
import { generateQuestion, hasTemplates } from '../src/practice/generator';
import { evaluateAnswer } from '../src/lessons/check';
import { hasLessonPracticeMapping } from '../src/lessons/followups';
import { FoundationSolidShapes, FoundationShapeSort } from '../src/lessons/exercises/FoundationSolidShapes';
import { PlaceLab } from '../src/lessons/exercises/PlaceValueTools';
afterEach(cleanup);
const ids=['g1-u17-l5',...Array.from({length:4},(_,i)=>`g1-u18-l${i+1}`),'g1-u19-l1','g1-u19-l2','g1-u20-l1','g1-u20-l2','g1-u21-l1'];
const expected=[['aszeulSi','Sedareba-10Tan'],['Tvisebebi','romeli-moqmedeba'],['20-mde','ori-nabiji'],['martali-tolobebi','jami-sxvaoba'],['Sedareba-jamebi','Sekreba-gamokleba-Tavsatexi'],['ateuli-erteuli-modeli','modelidan-ricxvi','ricxvidan-modeli'],['ateulidan-erteulebamde','sawyisi-raodenoba'],['gameorebadi','mzardi'],['wesis-agwera','ricxviTi-mimdevroba'],['brtyeli-formebi','moculobiti-formebi']];
describe('Grade 1 lessons 43–52',()=>{
 it('registers 7 conceptual screens and exactly the verified homework addresses',()=>ids.forEach((id,i)=>{
  const lesson=LESSON_CONTENT[id];expect(getLessonEntry(id)).toBeTruthy();expect(parseLessonsRoute(id)).toMatchObject({page:'lesson'});expect(lesson.screenCount).toBe(10);
  expect([...new Set(lesson.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9]);
  const checks=lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check');
  expect(checks).toHaveLength(2);
  expect(new Set(checks.map(a=>JSON.stringify([a.prompt,a.visual]))).size,id).toBe(2);
  expect(FOUNDATION_HOMEWORK[id].map(s=>GRADE1_PRACTICE[s].subtopicId)).toEqual(expected[i]);
  for(const s of FOUNDATION_HOMEWORK[id]) { expect(hasTemplates(GRADE1_PRACTICE[s])).toBe(true);expect(hasLessonPracticeMapping(foundationFollowupId(id,s))).toBe(true); }
 }));
 it('preserves the actual generated bank text, visual, options and answer',()=>{
  let count=0; for(const id of ids)for(const a of LESSON_CONTENT[id].activities){if(a.kind!=='question'||!a.sourceTemplateId)continue;count++;
   const original=generateQuestion(GRADE1_PRACTICE[a.skill as FoundationSkill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;
   expect(original.templateId).toBe(a.sourceTemplateId);expect(a.prompt).toBe(original.prompt);expect(a.explanation).toBe(original.explanation);
   if(original.visual)expect(a.visual).toEqual({type:'bank-text',text:original.visual});
   if(a.response.type==='choice')expect(a.response.options.map(o=>o.text)).toEqual(original.options);
   const input=a.response.type==='choice'?a.response.options.find(o=>o.text===original.answer)?.id:original.answer;
   expect(evaluateAnswer(a,input??'').verdict,`${id}/${a.id}`).toBe('correct');
  }expect(count).toBeGreaterThan(15);
 });
 it('rotates a named solid with keyboard-friendly controls',()=>{
  render(<FoundationSolidShapes/>);fireEvent.click(screen.getByRole('button',{name:'კუბი'}));
  expect(screen.getByRole('img',{name:'კუბი, მობრუნება 0 გრადუსით'})).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'მოაბრუნე ფორმა'}));
  expect(screen.getByRole('img',{name:'კუბი, მობრუნება 30 გრადუსით'})).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'კონუსი'}));expect(screen.getByRole('status').textContent).toContain('ერთი წვერო');
 });
 it('sorts with feedback and permits correcting an error',()=>{
  render(<FoundationShapeSort/>);const row=screen.getByRole('group',{name:'კუბი: აირჩიე ჯგუფი'});
  fireEvent.click(within(row).getByRole('button',{name:'ბრტყელი'}));expect(screen.getByText(/სცადე კიდევ/)).toBeTruthy();
  fireEvent.click(within(row).getByRole('button',{name:'მოცულობითი'}));expect(screen.getByText('სწორია!')).toBeTruthy();
 });
 it('preserves the unrestricted place-value tool defaults for other grades',()=>{
  render(<PlaceLab tool={{tool:'place-lab',start:{hundreds:1,tens:2,ones:5},max:12}}/>);
  const hundred=screen.getByRole('button',{name:/დაამატე 1.*\(100\)/});
  fireEvent.click(hundred);expect(screen.getByText('სულ: 225')).toBeTruthy();
 });
 it('keeps the Grade 1 model within one hundred',()=>{
  render(<PlaceLab tool={{tool:'place-lab',start:{hundreds:0,tens:9,ones:9},max:12,allowRegroup:true,tensAndOnesOnly:true,maxValue:100}}/>);
  expect((screen.getByRole('button',{name:'დაამატე 1 ჩხირი (10)'}) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'დაამატე 1 კუბიკი (1)'}));
  expect((screen.getByRole('button',{name:'დაამატე 1 კუბიკი (1)'}) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'10 ერთეულები გახადე 1 ათეული'}));
  expect(screen.getByText('10 ათეული = 100.')).toBeTruthy();
 });
 it('exchanges a ten for ten ones and back without changing value',()=>{
  render(<PlaceLab tool={{tool:'place-lab',start:{hundreds:0,tens:2,ones:3},max:12,allowRegroup:true,tensAndOnesOnly:true,maxValue:100}}/>);
  expect(screen.queryByRole('button',{name:/დაამატე 1 ფირფიტა/})).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'1 ათეული დაშალე 10 ერთეულად'}));
  expect(screen.getByText(/მნიშვნელობა იგივეა — 23/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'10 ერთეულები გახადე 1 ათეული'}));
  expect(screen.getByText(/მნიშვნელობა იგივეა — 23/)).toBeTruthy();
 });
});

it('registers the subsequently supplied Lesson 53 design',()=>{
 expect(LESSON_CONTENT['g1-u21-l2']).toBeDefined();
 expect(getLessonEntry('g1-u21-l2')).toBeDefined();
});
