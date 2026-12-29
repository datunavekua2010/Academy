// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {useState} from 'react';
import {readFileSync} from 'node:fs';
import {LESSON_CONTENT} from '../src/lessons/content';
import {allLessonEntries} from '../src/lessons/catalog';
import {GRADE7_HOMEWORK,GRADE7_REVIEW_SETS,GRADE7_PRACTICE,GRADE7_TERM1_SKILLS,grade7FollowupId,type Grade7Skill} from '../src/lessons/grade7Foundations';
import {lessonHomework,type LessonSkill} from '../src/lessons/foundationSkills';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {lessonProgressKey} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';
import {bank7} from '../src/lessons/content/g7-bank';
import {selectTerm2,term2Activities} from '../src/lessons/grade7Term2';
import {Grade7GeometryLab} from '../src/lessons/exercises/Grade7GeometryLab';
import {Grade7Term2Game} from '../src/lessons/exercises/Grade7Term2Tools';
afterEach(cleanup);
describe('Grade 7 lessons 43–57',()=>{
 it('registers the sequence with ten screens, answerable questions and mapped homework',()=>{
  expect(allLessonEntries().filter(e=>e.unitId==='g7-u20').map(e=>e.id)).toEqual(Array.from({length:57},(_,i)=>`g7-u20-l${i+1}`));
  for(let n=43;n<=57;n++){const id=`g7-u20-l${n}`,l=LESSON_CONTENT[id];expect(l.screenCount).toBe(10);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9,10]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(lessonProgressKey(id)).toBe(`${id}@grade7-foundations-v1`);if(n<57)expect(l.nextPreview?.lessonId).toBe(`g7-u20-l${n+1}`);else expect(l.nextPreview).toBeUndefined();expect(lessonHomework(id)).toEqual(GRADE7_HOMEWORK[id]??[]);
   expect(l.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='explain').map(a=>a.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
   expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check').every(a=>a.screen===10)).toBe(true);expect(l.completion.minCheckCorrect).toBe(2);
   const first=l.activities[0];expect(first.kind).toBe('explain');if(first.kind==='explain')expect(first.blocks.some(b=>b.type==='demo'&&b.src===`/lessons/g7/${id}.svg`)).toBe(true);
   for(const s of GRADE7_HOMEWORK[id]??[])expect(hasLessonPracticeMapping(grade7FollowupId(id,s))).toBe(true);
   for(const a of l.activities)if(a.kind==='question'){const r=a.response;const input=r.type==='choice'?r.answer:r.type==='coordinate-point'?`${r.x},${r.y}`:r.type==='numeric'?String(r.answer):'';expect(evaluateAnswer(a,input).verdict,`${id}:${a.id}`).toBe('correct');if(a.stage==='check')expect(a.hints).toHaveLength(0)}
  }
  expect(GRADE7_TERM1_SKILLS.every(s=>!/^g7U(?:08|09|10|11|12|13|14|15|16)_/.test(s))).toBe(true);
 });
 it('assesses each review skill and connects its follow-up to the existing bank',()=>{
  const sql=readFileSync('supabase/migrations/202702090001_grade7_lessons_43_57_followups.sql','utf8');
  for(const n of [43,52,57]){const id=`g7-u20-l${n}`,l=LESSON_CONTENT[id];expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);for(const skill of GRADE7_REVIEW_SETS[id]){const ref=GRADE7_PRACTICE[skill];expect(sql).toContain(`('${grade7FollowupId(id,skill)}',7,'${ref.topicId}','${ref.subtopicId}')`);for(let seed=0;seed<20;seed++){const a=bank7(skill,seed,'check','x');if(a.response.type!=='choice')throw Error('choice');expect(new Set(a.response.options.map(o=>o.text)).size).toBe(a.response.options.length);expect(evaluateAnswer(a,a.response.answer).verdict).toBe('correct')}}}
  const l=LESSON_CONTENT['g7-u20-l55'];expect(l.activities.some(a=>a.kind==='explain'&&a.prompt.includes('დიამეტრის'))).toBe(true);expect(l.activities.some(a=>a.kind==='explain'&&a.prompt.includes('DE∥BC'))).toBe(true);
 });
 it('prioritizes unfinished work before below-full results and does not fabricate a weakness',()=>{
  const none={scores:{},progress:{},assigned:[]};expect(selectTerm2(none).priorities).toEqual([]);expect(selectTerm2(none).leastSecure).toBeUndefined();expect(term2Activities(45,none).filter(a=>a.kind==='question')).toHaveLength(0);
  const snapshot={scores:{g7U12_2:{attempts:1,bestScore:80,lastScore:80}},progress:{[lessonProgressKey('g7-u20-l29')]:{status:'started' as const},[lessonProgressKey('g7-u20-l33')]:{status:'completed' as const,skills:{g7U10_3:{firstCorrect:0,total:1}}}},assigned:[GRADE7_PRACTICE.g7U13_2]};const r=selectTerm2(snapshot);expect(r.priorities.slice(0,3)).toEqual(['g7U08_7','g7U08_8','g7U08_9']);expect(r.priorities).toContain('g7U13_2');expect(r.below).toContain('g7U12_2');expect(r.missed).toContain('g7U10_3');const resolved=selectTerm2({...snapshot,scores:{...snapshot.scores,g7U10_3:{attempts:1,bestScore:100,lastScore:100}}});expect(resolved.missed).toContain('g7U10_3');expect(resolved.priorities).not.toContain('g7U10_3');const tasks=term2Activities(45,snapshot,'g7U13_2');expect(tasks.find(a=>a.id==='step'&&a.kind==='question')?.skill).toBe('g7U13_2');expect(tasks.find(a=>a.id==='personal-a'&&a.kind==='question')?.skill).toBe('g7U13_2');
 });
 it('supports adjustable accessible geometry and chosen game order with first-attempt recording',()=>{
  const view=render(<Grade7GeometryLab mode="area"/>);fireEvent.change(screen.getByLabelText(/ფუძე/),{target:{value:'6'}});expect(screen.getByRole('status').textContent).toContain('6 × 3 / 2 = 9');view.unmount();
  const record=vi.fn();function Harness(){const [results,setResults]=useState<Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>>({});return <Grade7Term2Game results={results} onRecord={(skill,correct)=>{record(skill,correct);setResults(r=>({...r,[skill]:{firstCorrect:correct?1:0,total:1}}))}}/>}render(<Harness/>);
  const skill:'g7U12_2'='g7U12_2',item=bank7(skill,44002,'check','game-choice');if(item.response.type!=='choice')throw Error('choice');const group=screen.getByRole('group',{name:'გამოწვევები'});fireEvent.click(within(group).getByRole('button',{name:/ალბათობა/}));const radios=screen.getAllByRole('radio');const correct=Number(item.response.answer);fireEvent.click(radios[(correct+1)%radios.length]);fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(record).toHaveBeenCalledWith(skill,false);fireEvent.click(radios[correct]);fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(record).toHaveBeenCalledTimes(1);expect(screen.getByRole('status').textContent).toContain('სწორია');
 });
});
