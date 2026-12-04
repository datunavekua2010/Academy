// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {g7Lessons16to24} from '../src/lessons/content/g7-lessons-16-24';
import {g7CatchupLessons} from '../src/lessons/grade7Catchup';
// Preserve coverage of the complete original question bank.
const LESSON_CONTENT=Object.fromEntries([...g7Lessons16to24,...g7CatchupLessons].map(l=>[l.id,l]));
import {allLessonEntries} from '../src/lessons/catalog';
import {GRADE7_HOMEWORK,GRADE7_REVIEW_SETS,GRADE7_PRACTICE,GRADE7_TERM1_SKILLS,grade7FollowupId,type Grade7Skill} from '../src/lessons/grade7Foundations';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {lessonProgressKey} from '../src/lessons/progress';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {evaluateAnswer} from '../src/lessons/check';
import {selectGrade7Catchup,grade7CatchupActivities} from '../src/lessons/grade7Catchup';
import {Grade7AlgebraLab} from '../src/lessons/exercises/Grade7AlgebraLab';
import {bank7} from '../src/lessons/content/g7-bank';
afterEach(cleanup);
describe('Grade 7 lessons 16–26',()=>{
 it('registers complete, sequenced screens and exact instructional homework',()=>{
 expect(allLessonEntries().filter(e=>e.unitId==='g7-u20').slice(0,26).map(e=>e.id)).toEqual(Array.from({length:26},(_,i)=>`g7-u20-l${i+1}`));
 const expected:Record<number,Grade7Skill[]>={16:['g7U05_7','g7U06_1'],17:['g7U06_2','g7U06_3','g7U06_4'],18:['g7U06_5','g7U06_6','g7U06_7'],20:['g7U07_1','g7U07_2','g7U07_3'],21:['g7U07_4','g7U07_5','g7U07_6'],22:['g7U07_7','g7U07_8','g7U07_9'],23:['g7U07_10']};
 for(let n=16;n<=26;n++){const id=`g7-u20-l${n}`,l=LESSON_CONTENT[id];expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(lessonProgressKey(id)).toBe(`${id}@grade7-foundations-v1`);if(n<26)expect(l.nextPreview?.lessonId).toBe(`g7-u20-l${n+1}`);expect(lessonHomework(id)).toEqual(expected[n]??[]);
 for(const skill of expected[n]??[]){expect(GRADE7_HOMEWORK[id]).toContain(skill);expect(hasLessonPracticeMapping(grade7FollowupId(id,skill))).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill)).toBe(true)}
 for(const a of l.activities)if(a.kind==='question'){expect(evaluateAnswer(a,a.response.type==='choice'?a.response.answer:'').verdict,`${id}:${a.id}`).toBe('correct');if([19,24].includes(n)&&a.stage==='check'){expect(a.maxAttempts).toBe(1);expect(a.revealOnExhaust).toBe(false)}else expect(a.hints.length).toBeGreaterThanOrEqual(2)}
 }
 });
 it('assesses each quiz concept and distinct calculation, signs, method and operation diagnostics',()=>{
 for(const n of [19,24]){const id=`g7-u20-l${n}`,l=LESSON_CONTENT[id];for(const k of [2,3,4,5])expect(l.activities.some(a=>a.screen===k&&a.kind==='question'&&a.stage==='check')).toBe(true);for(const skill of GRADE7_REVIEW_SETS[id]){expect(l.activities.some(a=>a.kind==='question'&&a.skill===skill&&a.stage==='check'),skill).toBe(true);expect(hasLessonPracticeMapping(grade7FollowupId(id,skill))).toBe(true)}expect(l.activities.find(a=>a.id==='review-remediation')?.screen).toBe(6);expect(l.activities.find(a=>a.id==='review-summary')?.screen).toBe(7)}
 for(const skill of ['g7D_polyAdd','g7D_polySubtract','g7D_identity','g7D_sign','g7D_calculation'])expect(GRADE7_REVIEW_SETS['g7-u20-l19']).toContain(skill);
 });
 it('uses actual lesson, assignment, and last practice results without calling no evidence a weakness',()=>{
 const empty={scores:{},progress:{},assigned:[]};expect(selectGrade7Catchup(empty).evidence).toBe(false);expect(selectGrade7Catchup(empty).priorities).toEqual([]);
 const progress={[lessonProgressKey('g7-u20-l20')]:{status:'completed' as const,skills:{g7U07_3:{firstCorrect:0,total:1}}},[lessonProgressKey('g7-u20-l17')]:{status:'started' as const}};
 const snap={scores:{g7U07_7:{attempts:2,bestScore:100,lastScore:70}},progress,assigned:[GRADE7_PRACTICE.g7U06_7]};const result=selectGrade7Catchup(snap);
 expect(result.selected[0]).toBe('g7U06_7');expect(result.incomplete).toContain('g7U06_2');expect(result.below).toContain('g7U07_7');expect(result.missed.g7U07_3).toBe(1);expect(result.priorities).not.toContain('g7U01_1');
 const tasks=grade7CatchupActivities(26,snap);expect(tasks.find(a=>a.id==='guided-a'&&a.kind==='question')?.skill).toBe('g7U06_7');expect(tasks.find(a=>a.id==='personal-a'&&a.kind==='question')?.skill).toBe('g7U06_7');expect(GRADE7_TERM1_SKILLS.every(s=>hasLessonPracticeMapping(grade7FollowupId('g7-u20-l26',s)))).toBe(true);
 });
 it('generates supported new bank questions across seeds',()=>{for(const s of [...Array.from({length:7},(_,i)=>`g7U06_${i+1}`),...Array.from({length:10},(_,i)=>`g7U07_${i+1}`),'g7U05_7'] as Grade7Skill[])for(let seed=0;seed<50;seed++){const a=bank7(s,seed,'check','a');if(a.response.type!=='choice')throw Error('not choice');expect(evaluateAnswer(a,a.response.answer).verdict).toBe('correct');expect(GRADE7_PRACTICE[s].grade).toBe(7)}});
 it('supports touch/keyboard-accessible grid, balance, and endpoint models',()=>{const a=render(<Grade7AlgebraLab mode="grid"/>);expect(screen.getByRole('table',{name:'გამრავლების ბადე'})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'3x'}));expect(screen.getByRole('status').textContent).toContain('სწორია');a.unmount();const b=render(<Grade7AlgebraLab mode="balance"/>);fireEvent.click(screen.getByRole('button',{name:'მხოლოდ მარცხნივ −3'}));expect(screen.getByRole('status').textContent).toContain('ორივე მხარეს');b.unmount();render(<Grade7AlgebraLab mode="interval"/>);expect(screen.getByRole('img',{name:/ღია წერტილი/})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'3'}));expect(screen.getByRole('status').textContent).toContain('სწორია')});
});
