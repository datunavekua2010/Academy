import {describe,it,expect} from 'vitest';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g5DecimalsPercents} from '../src/lessons/content/g5-decimals-percents';
import {g5MeasurementMore} from '../src/lessons/content/g5-measurement-more';
import {allLessonEntries} from '../src/lessons/catalog';
import {parseLessonsRoute} from '../src/lessons/routes';
import {lessonProgressKey} from '../src/lessons/progress';
import {GRADE5_HOMEWORK,GRADE5_REVIEW_SETS,GRADE5_PRACTICE,type Grade5Skill} from '../src/lessons/grade5Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {grade5FollowupId} from '../src/lessons/grade5Foundations';
import {evaluateAnswer} from '../src/lessons/check';
import {generateQuestion} from '../src/practice/generator';
import {rationalValue} from '../src/practice/templates/g5-helpers';
const homework:Record<number,Grade5Skill[]>={37:['g5U11_3','g5U11_4','g5U11_5'],38:['g5U11_6','g5U11_7','g5U11_8'],39:['g5U12_1','g5U12_2','g5U12_3'],40:['g5U12_4','g5U12_5','g5U12_6'],41:['g5U12_7','g5U13_1','g5U13_2'],43:['g5U13_3','g5U13_4','g5U13_5'],44:['g5U13_6','g5U13_7','g5U13_8']};
describe('Grade 5 decimals, percents and measurement',()=>{
 it('registers seven screens with the intended practice mappings and answerable checks',()=>{
  const ids=allLessonEntries().filter(e=>e.grade===5&&e.unitId==='g5-u20').map(e=>e.id);
  for(let i=37;i<=44;i++){
   const id=`g5-u20-l${i}`,lesson=[...g5DecimalsPercents,...g5MeasurementMore].find(x=>x.id===id)!;expect(LESSON_CONTENT[id].screenCount).toBe(10);expect(ids).toContain(id);expect(parseLessonsRoute(id)).toEqual({page:'lesson',lessonId:id});expect(lessonProgressKey(id)).toContain('@grade5-foundations-v1');expect(lesson.screenCount).toBe(7);expect([...new Set(lesson.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(lesson.activities.map(a=>a.id)).size).toBe(lesson.activities.length);
   if(homework[i])expect(GRADE5_HOMEWORK[id]).toEqual(homework[i]);if(i<44)expect(lesson.nextPreview?.lessonId).toBe(`g5-u20-l${i+1}`);
   const skills=homework[i]??GRADE5_REVIEW_SETS[id];for(const skill of skills){expect(hasLessonPracticeMapping(grade5FollowupId(id,skill))).toBe(true);expect(lesson.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true)}
   for(const a of lesson.activities){if(a.kind!=='question')continue;const r=a.response;const answer=r.type==='numeric'?String(r.answer):r.type==='choice'?r.answer:undefined;expect(answer).toBeDefined();expect(evaluateAnswer(a,answer!).verdict,`${id}:${a.id}`).toBe('correct');expect(a.hints.length).toBeGreaterThanOrEqual(2)}
  }
 });
 it('makes hundred squares with exactly 100 cells and the described shading',()=>{
  const lesson=g5DecimalsPercents.find(x=>x.id==='g5-u20-l39')!;for(const [id,count] of [['warm',25],['hundred',40]] as const){const a=lesson.activities.find(a=>a.id===id);if(!a||a.kind!=='question'||a.visual?.type!=='bank-text')throw Error(id);expect((a.visual.text.match(/■/g)||[]).length).toBe(count);expect((a.visual.text.match(/[■□]/g)||[]).length).toBe(100)}
 });
 it('tests decimal arithmetic and equivalent distractors across bank seeds',()=>{
  const templates:[Grade5Skill,string][]=[['g5U11_3','g5-u11-q08'],['g5U11_3','g5-u11-q10'],['g5U11_4','g5-u11-q11'],['g5U11_4','g5-u11-q12'],['g5U11_5','g5-u11-q13'],['g5U11_5','g5-u11-q14'],['g5U11_6','g5-u11-q15'],['g5U11_6','g5-u11-q16'],['g5U11_7','g5-u11-q17'],['g5U11_7','g5-u11-q18']];
  for(const [skill,id] of templates)for(let seed=0;seed<200;seed++){
   const item=generateQuestion(GRADE5_PRACTICE[skill],seed,{templateId:id})!;const answer=rationalValue(item.answer);expect(answer,id).not.toBeNull();expect(item.options.filter(o=>{const v=rationalValue(o);return v!==null&&Math.abs(v-answer!)<1e-9}),`${id}: ${item.prompt}`).toEqual([item.answer]);
   const expr=item.prompt.match(/^გამოთვალე:\s*([\d,]+)\s*([+−×÷])\s*([\d,]+)/);if(expr){const a=Number(expr[1].replace(',','.')),b=Number(expr[3].replace(',','.'));const expected=expr[2]==='+'?a+b:expr[2]==='−'?a-b:expr[2]==='×'?a*b:a/b;expect(answer,`${id}: ${item.prompt}`).toBeCloseTo(expected,6)}
  }
 });
});
