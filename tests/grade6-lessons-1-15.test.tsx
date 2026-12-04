// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g6FirstLessons} from '../src/lessons/content/g6-first-lessons';
import {allLessonEntries} from '../src/lessons/catalog';
import {lessonProgressKey} from '../src/lessons/progress';
import {parseLessonsRoute} from '../src/lessons/routes';
import {GRADE6_HOMEWORK,GRADE6_PRACTICE,GRADE6_REVIEW_SETS,grade6FollowupId,type Grade6Skill} from '../src/lessons/grade6Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {hasTemplates,generateQuestion} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {rationalValue} from '../src/practice/templates/g5-helpers';
import {Grade6Review} from '../src/lessons/exercises/Grade6Review';
const hw:Record<number,Grade6Skill[]>={1:['g6U01_1','g6U01_2','g6U01_3'],2:['g6U01_4','g6U01_5','g6U01_6'],3:['g6U01_7','g6U01_8','g6U01_9'],4:['g6U01_10','g6U02_1','g6U02_2'],5:['g6U02_3','g6U02_4','g6U02_5'],6:['g6U02_6','g6U02_7','g6U02_8'],7:['g6U02_9','g6U02_10','g6U02_11'],8:['g6U02_12','g6U03_1','g6U03_2'],9:['g6U03_3','g6U03_4','g6U04_1'],11:['g6U04_2','g6U04_3','g6U04_4'],12:['g6U04_5','g6U04_6','g6U04_7'],13:['g6U04_8','g6U04_9','g6U04_10'],14:['g6U04_11','g6U04_12','g6U04_13'],15:['g6U04_14','g6U04_15','g6U04_16']};
afterEach(cleanup);
describe('Grade 6 lessons 1–15',()=>{
 it('keeps the seven-screen source content and its checks mapped to the requested skills',()=>{
  const ids=allLessonEntries().filter(e=>e.grade===6&&e.unitId==='g6-u20').map(e=>e.id);expect(ids.slice(0,15)).toEqual(Array.from({length:15},(_,i)=>`g6-u20-l${i+1}`));
  for(let i=1;i<=15;i++){
   const id=`g6-u20-l${i}`,l=g6FirstLessons.find(lesson=>lesson.id===id)!;expect(parseLessonsRoute(id)).toEqual({page:'lesson',lessonId:id});expect(lessonProgressKey(id)).toBe(`${id}@grade6-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(a=>a.id)).size,id).toBe(l.activities.length);if(i<15)expect(l.nextPreview?.lessonId).toBe(`g6-u20-l${i+1}`);
   if(hw[i])expect(GRADE6_HOMEWORK[id]).toEqual(hw[i]);for(const s of hw[i]??GRADE6_REVIEW_SETS[id]){expect(hasTemplates(GRADE6_PRACTICE[s]),s).toBe(true);expect(hasLessonPracticeMapping(grade6FollowupId(id,s)),`${id}:${s}`).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===s),`${id}:${s}`).toBe(true)}
   for(const a of l.activities){if(a.kind!=='question')continue;const r=a.response;const answer=r.type==='choice'?r.answer:r.type==='line'?String(r.answer):r.type==='order'?[...r.items].sort((a,b)=>a-b).join(','):undefined;expect(answer,`${id}:${a.id}`).toBeDefined();expect(evaluateAnswer(a,answer!).verdict,`${id}:${a.id}`).toBe('correct');if(i!==10||a.stage!=='check')expect(a.hints.length).toBeGreaterThanOrEqual(2);if(a.sourceTemplateId){const item=generateQuestion(GRADE6_PRACTICE[a.skill as Grade6Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(item.prompt);expect(item.options).toContain(item.answer)}}
  }
 });
 it('does not offer equivalent numeric answers as distractors in actual lesson questions',()=>{
  for(let i=1;i<=15;i++)for(const a of LESSON_CONTENT[`g6-u20-l${i}`].activities){
   if(a.kind!=='question'||a.response.type!=='choice')continue;
   const right=a.response.options.find(o=>o.id===a.response.answer)!;const value=rationalValue(right.text);if(value===null)continue;
   const matching=a.response.options.filter(o=>{const n=rationalValue(o.text);return n!==null&&Math.abs(value-n)<1e-9});
   expect(matching.map(o=>o.text),`${i}:${a.id}: ${a.prompt}`).toEqual([right.text]);
  }
 });
 it('defers quiz answers and lets students revisit a missed item without overwriting the first result',()=>{
  const l=g6FirstLessons.find(l=>l.id==='g6-u20-l10')!;const item=l.activities.find(a=>a.kind==='question'&&a.id==='quiz-0-0')!;if(item.kind!=='question'||item.response.type!=='choice')throw Error('missing question');
  expect(item.maxAttempts).toBe(1);expect(item.hints).toEqual([]);
  render(<Grade6Review lessonId={l.id} mode="remediation" activities={l.activities} attempts={{[item.id]:{status:'exhausted',attempts:1,hintsShown:0,firstTry:false}}} results={{g6U01_1:{firstCorrect:0,total:1}}} preview={false}/>);
  const correct=item.response.options.findIndex(o=>o.id===item.response.answer);const radios=screen.getAllByRole('radio');fireEvent.click(radios[(correct+1)%radios.length]);fireEvent.click(screen.getByRole('button',{name:'ხელახლა შემოწმება'}));expect(screen.getByRole('status').textContent).not.toContain('undefined');fireEvent.click(radios[correct]);fireEvent.click(screen.getByRole('button',{name:'ხელახლა შემოწმება'}));expect(screen.getByRole('status').textContent).toContain('სწორია');
 });
 it('shows every missed question even when two cover the same skill',()=>{
  const lesson=g6FirstLessons.find(l=>l.id==='g6-u20-l10')!;
  const missed=lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check'&&a.skill==='g6U01_6');expect(missed).toHaveLength(2);
  const attempts=Object.fromEntries(missed.map(a=>[a.id,{status:'exhausted' as const,attempts:1,hintsShown:0,firstTry:false}]));
  render(<Grade6Review lessonId={lesson.id} mode="remediation" activities={lesson.activities} attempts={attempts} results={{g6U01_6:{firstCorrect:0,total:2}}} preview={false}/>);
  expect(screen.getAllByRole('button',{name:'ხელახლა შემოწმება'})).toHaveLength(2);
 });

});
