// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {allLessonEntries} from '../src/lessons/catalog';
import {GRADE7_HOMEWORK,GRADE7_REVIEW_SETS,GRADE7_PRACTICE,GRADE7_TERM1_SKILLS,grade7FollowupId,type Grade7Skill} from '../src/lessons/grade7Foundations';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {lessonProgressKey} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';
import {bank7} from '../src/lessons/content/g7-bank';
import {Grade7AppliedLab} from '../src/lessons/exercises/Grade7AppliedLab';
import {readFileSync} from 'node:fs';
afterEach(cleanup);
describe('Grade 7 lessons 27–42',()=>{
 it('registers a ten-screen sequence with valid independent questions and exact followups',()=>{
  expect(allLessonEntries().filter(e=>e.unitId==='g7-u20').slice(0,42).map(e=>e.id)).toEqual(Array.from({length:42},(_,i)=>`g7-u20-l${i+1}`));
  for(let n=27;n<=42;n++){const id=`g7-u20-l${n}`,l=LESSON_CONTENT[id];expect(l.screenCount).toBe(10);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9,10]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(lessonProgressKey(id)).toBe(`${id}@grade7-foundations-v1`);if(n<42)expect(l.nextPreview?.lessonId).toBe(`g7-u20-l${n+1}`);expect(lessonHomework(id)).toEqual(GRADE7_HOMEWORK[id]??[]);
   expect(l.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='explain').map(a=>a.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
   expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check').map(a=>a.screen)).toEqual([10,10,10]);expect(l.completion.minCheckCorrect).toBe(2);
   const first=l.activities[0];expect(first.kind).toBe('explain');if(first.kind==='explain')expect(first.blocks.some(b=>b.type==='demo'&&b.src===`/lessons/g7/${id}.svg`)).toBe(true);
   for(const skill of GRADE7_HOMEWORK[id]??GRADE7_REVIEW_SETS[id])expect(hasLessonPracticeMapping(grade7FollowupId(id,skill)),`${id}:${skill}`).toBe(true);
   for(const a of l.activities){if(a.kind!=='question')continue;const r=a.response;const input=r.type==='choice'?r.answer:r.type==='coordinate-point'?`${r.x},${r.y}`:r.type==='numeric'?String(r.answer):'';expect(evaluateAnswer(a,input).verdict,`${id}:${a.id}`).toBe('correct');if(a.stage==='check')expect(a.hints).toHaveLength(0);else expect(a.hints.length).toBeGreaterThanOrEqual(1)}
  }
  expect(GRADE7_TERM1_SKILLS.every(s=>!/^g7U(08|09|10|11|12|13)_/.test(s))).toBe(true);
 });
 it('covers expected units and preserves precise review diagnostics',()=>{
  const expected:Record<number,string[]>={27:['g7U08_1','g7U08_2','g7U08_3'],28:['g7U08_4','g7U08_5','g7U08_6'],29:['g7U08_7','g7U08_8','g7U08_9'],30:['g7U09_1','g7U09_2','g7U09_3'],31:['g7U09_4','g7U10_1','g7U10_2'],33:['g7U10_3','g7U10_4','g7U10_5'],34:['g7U10_6','g7U10_7','g7U10_8'],35:['g7U11_1','g7U11_2','g7U11_3'],36:['g7U11_4','g7U11_5'],38:['g7U12_1','g7U12_2','g7U12_3'],39:['g7U12_4','g7U12_5','g7U12_6'],40:['g7U12_7','g7U12_8'],41:['g7U13_1','g7U13_2','g7U13_3'],42:['g7U13_4','g7U13_5','g7U13_6']};for(const [n,skills] of Object.entries(expected))expect(lessonHomework(`g7-u20-l${n}`)).toEqual(skills);
  for(const n of [32,37]){const l=LESSON_CONTENT[`g7-u20-l${n}`];expect(l.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check').every(a=>a.screen===10)).toBe(true)}
  for(const s of ['g7D_axial','g7D_central','g7D_arithMean','g7D_geomMean'])expect(GRADE7_REVIEW_SETS['g7-u20-l37']).toContain(s);
  expect(LESSON_CONTENT['g7-u20-l32'].activities.some(a=>a.kind==='question'&&a.visual?.type==='g7-interval-diagram')).toBe(true);
  expect(LESSON_CONTENT['g7-u20-l37'].activities.some(a=>a.kind==='question'&&a.response.type==='coordinate-point')).toBe(true);
 });
 it('generates playable, distinct bank options and migration rows for every linked skill',()=>{
  const sql=readFileSync('supabase/migrations/202702080001_grade7_lessons_27_42_followups.sql','utf8');for(const [id,skills] of Object.entries({...GRADE7_HOMEWORK,...GRADE7_REVIEW_SETS}).filter(([id])=>Number(id.split('-l')[1])>=27&&Number(id.split('-l')[1])<=42))for(const s of skills){const ref=GRADE7_PRACTICE[s];expect(sql).toContain(`('${grade7FollowupId(id,s)}',7,'${ref.topicId}','${ref.subtopicId}')`);for(let seed=0;seed<20;seed++){const a=bank7(s as Grade7Skill,seed,'check','x');if(a.response.type!=='choice')throw Error('expected choice');expect(new Set(a.response.options.map(o=>o.text)).size,`${s}:${seed}`).toBe(a.response.options.length);expect(evaluateAnswer(a,a.response.answer).verdict).toBe('correct')}}
 });
 it('lets learners interact with ratio, Venn and truth models via buttons',()=>{
  const ratio=render(<Grade7AppliedLab mode="ratio"/>);fireEvent.click(screen.getByRole('button',{name:'ნაწილი 1'}));fireEvent.click(screen.getByRole('button',{name:'ნაწილი 2'}));expect(screen.getAllByRole('status')[0].textContent).toContain('სულ 8');ratio.unmount();
  const venn=render(<Grade7AppliedLab mode="venn"/>);fireEvent.click(screen.getByRole('button',{name:'2'}));fireEvent.click(screen.getByRole('button',{name:'ორივე'}));expect(screen.getByRole('status').textContent).toContain('სწორია');venn.unmount();
  render(<Grade7AppliedLab mode="truth"/>);fireEvent.click(screen.getByRole('button',{name:/P: მცდარი/}));expect(screen.getByRole('status').textContent).toContain('P ან Q: ჭეშმარიტი');
 });
});
