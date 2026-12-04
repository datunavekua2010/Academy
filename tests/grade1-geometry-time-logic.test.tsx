// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { LESSON_CONTENT } from '../src/lessons/content';
import { getLessonEntry } from '../src/lessons/catalog';
import { FOUNDATION_HOMEWORK, GRADE1_PRACTICE, foundationFollowupId, type FoundationSkill } from '../src/lessons/grade1Foundations';
import { pictorialize } from '../src/practice/pictures/parse';
import { VisualBare } from '../src/lessons/exercises/Visuals';
import { generateQuestion, hasTemplates } from '../src/practice/generator';
import { hasLessonPracticeMapping } from '../src/lessons/followups';
import { evaluateAnswer } from '../src/lessons/check';
import { geometryReviewActivities } from '../src/lessons/geometryReview';
import { ShapeDetective, OpenClosedLab, WeekOrder, ShapeTurns, SeasonMatch, RoutineOrder, ColorClues, NumberClues, DifferentClock, SymmetrySort } from '../src/lessons/exercises/FoundationNextTools';
import { isSymmetricAbout, middleVertical, reflectCells } from '../src/lessons/exercises/SymmetryGeometry';
import type { ExploreTool } from '../src/lessons/types';
afterEach(cleanup);
const ids=['g1-u21-l2','g1-u21-l3','g1-u21-l4','g1-u22-l1','g1-u22-l2','g1-u22-l3','g1-u23-l1','g1-u24-l1','g1-u24-l2'];
const refs=[['gverdebi-kutxebi','gverdebis-datvla','gaRia-daxuruli'],['msgavsi-formebi','formebi-cxovrebaSi','formebiT-agwera'],['simetria'],['saatis-wakitxva'],['kviris-dgeebi','Tveebi-seasonebi'],['drois-amocanebi','sxva-dro'],['monetebis-vertoba','tolzRvari-monetebi'],['ferebi-wesis-mixedviT','gamoricxva'],['sascori','Cafiqrebuli-ricxvi']];
describe('Grade 1 lessons 53–59 and 62–63',()=>{
 it('registers seven screens, independent bank checks and matching follow-ups',()=>ids.forEach((id,i)=>{
  const lesson=LESSON_CONTENT[id];expect(getLessonEntry(id)).toBeDefined();expect(lesson.screenCount).toBe(10);
  expect([...new Set(lesson.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9]);
  const checks=lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(checks).toHaveLength(2);
  expect(checks.every(a=>a.kind==='question'&&!!a.sourceTemplateId&&a.hints.length>0)).toBe(true);
  expect(new Set(checks.map(a=>JSON.stringify([a.kind==='question'&&a.prompt,a.kind==='question'&&a.visual]))).size).toBe(checks.length);
  expect(FOUNDATION_HOMEWORK[id].map(s=>GRADE1_PRACTICE[s].subtopicId)).toEqual(refs[i]);
  for(const s of FOUNDATION_HOMEWORK[id]){expect(hasTemplates(GRADE1_PRACTICE[s])).toBe(true);expect(hasLessonPracticeMapping(foundationFollowupId(id,s))).toBe(true);}
 }));
 it('retains each generated bank prompt, picture text, options, and key',()=>{
  let count=0;for(const id of ids)for(const a of LESSON_CONTENT[id].activities){if(a.kind!=='question'||!a.sourceTemplateId)continue;count++;
   const original=generateQuestion(GRADE1_PRACTICE[a.skill as FoundationSkill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;
   expect(original.templateId).toBe(a.sourceTemplateId);expect(original.pictures?.length??0).toBe(0);expect(original.interaction).toBeFalsy();
   expect(a.prompt).toBe(original.prompt);expect(a.explanation).toBe(original.explanation);expect(a.visual).toEqual(original.visual?{type:'bank-text',text:original.visual,...(original.clocks?.length ? {clocks:original.clocks}: {})}:undefined);
   if(original.clocks?.length){ const clocks=pictorialize(original.visual!,{isVisual:true,clocks:original.clocks}).filter(s=>s.type==='picture'&&s.picture.kind==='clock').map(s=>s.type==='picture'&&s.picture.kind==='clock'?s.picture.minutes:null);expect(clocks).toEqual(original.clocks); }
   if(a.response.type==='choice') expect(a.response.options.map(o=>o.text)).toEqual(original.options);
   const input=a.response.type==='choice'?a.response.options.find(o=>o.text===original.answer)?.id:original.answer;
   expect(evaluateAnswer(a,input??'').verdict,`${id}/${a.id}`).toBe('correct');
  }expect(count).toBeGreaterThan(20);
 });
 it('prioritizes observed previous errors without labeling them mastery and preserves symmetry',()=>{
  const lesson=LESSON_CONTENT['g1-u21-l4'];
  expect(geometryReviewActivities(lesson.activities,{})).toEqual(lesson.activities);
  const selected=geometryReviewActivities(lesson.activities,{'g1-u21-l2':{status:'completed',skills:{geometryCount:{firstCorrect:1,total:2},geometryOpen:{firstCorrect:0,total:2}}}});
  const checks=selected.filter(a=>a.kind==='question'&&a.stage==='check');
  expect(checks.map(a=>a.kind==='question'&&a.skill)).toEqual(['geometrySymmetry','geometryOpen']);
  expect(checks.map(a=>a.screen)).toEqual([8,9]);
  for(const skill of ['geometrySides','geometryDaily','geometryCount','geometryOpen','geometrySimilar','geometryDescribe','geometryFlat','geometrySolid']){
   expect(()=>geometryReviewActivities(lesson.activities,{'g1-u21-l2':{status:'completed',skills:{[skill]:{firstCorrect:0,total:1}}}}),skill).not.toThrow();
  }
 });
 it('sets the symmetry mirror through the middle of the four-column grid',()=>{
  const activities=LESSON_CONTENT['g1-u21-l4'].activities;
  const tools=activities.flatMap(a=>a.kind==='explain' && a.interactive ? [a.interactive.tool] : []);
  const mirror=tools.find((t): t is Extract<ExploreTool,{tool:'mirror-lab'}> => t.tool==='mirror-lab');
  if(!mirror)throw Error('missing mirror');
  expect(isSymmetricAbout(mirror.pictures[0].cells,middleVertical(4))).toBe(true);
  const half=tools.find((t): t is Extract<ExploreTool,{tool:'symmetry-lab'}> => t.tool==='symmetry-lab');
  if(!half)throw Error('missing half');
  expect(half.line).toEqual(middleVertical(4));expect(reflectCells(half.pictures[0].cells,half.line).every(c=>c.x>=2&&c.x<4)).toBe(true);
 });
 it('registers the supplied money lesson and does not fabricate the next curriculum item',()=>{
  expect(LESSON_CONTENT['g1-u23-l2']).toBeDefined();expect(LESSON_CONTENT['g1-u24-l2'].nextPreview).toBeUndefined();
  const t=LESSON_CONTENT['g1-u23-l1'].activities.flatMap(a=>a.kind==='explain'&&a.interactive?[a.interactive.tool]:[]).find((tool):tool is Extract<ExploreTool,{tool:'money-lab'}>=>tool.tool==='money-lab');
  expect(t?.tray).toEqual([1,2,5,10,20,50]);
 });
});
describe('accessible guided tools: corrections and retry',()=>{
 it('counts side taps and opens and closes a line',()=>{
  render(<ShapeDetective mode="side"/>);fireEvent.click(within(screen.getByRole('group',{name:'გვერდების არჩევა'})).getByRole('button',{name:'გვერდი 1'}));expect(screen.getByRole('status').textContent).toContain('1 / 3');cleanup();
  render(<OpenClosedLab/>);fireEvent.click(screen.getByRole('button',{name:'შეაერთე ბოლოები'}));expect(screen.getByRole('img',{name:'ხაზი დახურულია'})).toBeTruthy();
  const row=screen.getByRole('group',{name:'სამკუთხედი: აირჩიე'});fireEvent.click(within(row).getByRole('button',{name:'ღია'}));expect(screen.getByText(/სცადე ისევ/)).toBeTruthy();fireEvent.click(within(row).getByRole('button',{name:'დახურული'}));expect(screen.getByText('სწორია!')).toBeTruthy();
 });
 it('turns a shape',()=>{render(<ShapeTurns/>);fireEvent.click(screen.getByRole('button',{name:'მოაბრუნე პატარა ფიგურა'}));expect(screen.getByRole('status').textContent).toContain('45°');});
 it('matches all four seasons and corrects a wrong selection',()=>{render(<SeasonMatch/>);const g=screen.getByRole('group',{name:'❄️ აირჩიე სეზონი'});fireEvent.click(within(g).getByRole('button',{name:'ზაფხული'}));expect(screen.getByText(/კიდევ სცადე/)).toBeTruthy();fireEvent.click(within(g).getByRole('button',{name:'ზამთარი'}));expect(screen.getByText('სწორია!')).toBeTruthy();expect(screen.getAllByRole('group').length).toBe(5);});
 it('orders the days and routine with undo',()=>{render(<WeekOrder/>);for(const n of ['ორშაბათი','სამშაბათი','ოთხშაბათი','ხუთშაბათი','პარასკევი','შაბათი','კვირა'])fireEvent.click(screen.getByRole('button',{name:n}));fireEvent.click(screen.getByRole('button',{name:'შეამოწმე რიგი'}));expect(screen.getByRole('status').textContent).toContain('სწორია');cleanup();render(<RoutineOrder/>);for(const n of ['საუზმე 08:00','გაკვეთილი 09:00','გასეირნება 10:00'])fireEvent.click(screen.getByRole('button',{name:n}));fireEvent.click(screen.getByRole('button',{name:'ბოლო მოვლენის დაბრუნება'}));fireEvent.click(screen.getByRole('button',{name:'გასეირნება 10:00'}));fireEvent.click(screen.getByRole('button',{name:'შეამოწმე რიგი'}));expect(screen.getByRole('status').textContent).toContain('სწორია');});
 it('renders exact recorded clock hands with an accessible description',()=>{render(<VisualBare spec={{type:'bank-text',text:generateQuestion(GRADE1_PRACTICE.timeClock,510,{templateId:'g1-u13-1-read-oclock'})!.visual!,clocks:generateQuestion(GRADE1_PRACTICE.timeClock,510,{templateId:'g1-u13-1-read-oclock'})!.clocks}}/>);expect(screen.getByRole('img',{name:/მოკლე ისარი.*გრძელი ისარი/})).toBeTruthy();});
 it('checks clock and symmetry selections with retry',()=>{render(<DifferentClock/>);fireEvent.click(screen.getByRole('button',{name:/საათი 1/}));expect(screen.getByRole('status').textContent).toContain('სცადე');fireEvent.click(screen.getByRole('button',{name:/საათი 2/}));expect(screen.getByRole('status').textContent).toContain('3:30');cleanup();render(<SymmetrySort/>);const g=screen.getByRole('group',{name:'მეორე სურათი'});fireEvent.click(within(g).getByRole('button',{name:'არ არის სიმეტრიული'}));expect(screen.getByRole('status').textContent).toContain('სწორია');});
 it('reveals clues, eliminates candidates and permits a correction',()=>{render(<ColorClues/>);fireEvent.click(screen.getByRole('button',{name:'შემდეგი მინიშნება'}));fireEvent.click(screen.getByRole('button',{name:'აირჩიე ლურჯი წრე'}));fireEvent.click(screen.getByRole('button',{name:'შეამოწმე'}));expect(screen.getByRole('status').textContent).toContain('სცადე');fireEvent.click(screen.getByRole('button',{name:'აირჩიე წითელი კვადრატი'}));fireEvent.click(screen.getByRole('button',{name:'შეამოწმე'}));expect(screen.getByRole('status').textContent).toContain('სწორია');cleanup();render(<NumberClues/>);fireEvent.click(screen.getByRole('button',{name:'შემდეგი მინიშნება'}));fireEvent.click(screen.getByRole('button',{name:'შემდეგი მინიშნება'}));fireEvent.click(screen.getByRole('button',{name:'გამორიცხე 4'}));fireEvent.click(screen.getByRole('button',{name:'აირჩიე 5'}));fireEvent.click(screen.getByRole('button',{name:'შეამოწმე'}));expect(screen.getByRole('status').textContent).toContain('სწორია');});
});
