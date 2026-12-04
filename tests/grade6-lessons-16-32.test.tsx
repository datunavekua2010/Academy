// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {g6NextInstructionalLessons} from '../src/lessons/content/g6-lessons-16-32';
import {g6CatchupLessons} from '../src/lessons/grade6Catchup';
// Keep exhaustive checks for the original seven-screen source curriculum.
const LESSON_CONTENT = Object.fromEntries([...g6NextInstructionalLessons,...g6CatchupLessons].map(lesson=>[lesson.id,lesson]));
import {allLessonEntries} from '../src/lessons/catalog';
import {lessonProgressKey} from '../src/lessons/progress';
import {GRADE6_HOMEWORK,GRADE6_PRACTICE,GRADE6_REVIEW_SETS,GRADE6_TERM1_SKILLS,grade6FollowupId,type Grade6Skill} from '../src/lessons/grade6Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {rationalValue} from '../src/practice/templates/g5-helpers';
import {bank6} from '../src/lessons/content/g6-first-lessons';
import {selectGrade6Catchup,grade6CatchupActivities} from '../src/lessons/grade6Catchup';
const homework:Record<number,Grade6Skill[]>={16:['g6U04_17','g6U05_1','g6U05_2'],18:['g6U05_3','g6U05_4','g6U05_5'],19:['g6U05_6','g6U05_7','g6U05_8'],20:['g6U05_9','g6U05_10','g6U05_11'],21:['g6U05_12','g6U05_13','g6U05_14'],27:['g6U06_1','g6U06_2','g6U06_3'],28:['g6U06_4','g6U06_5','g6U06_6'],29:['g6U07_1','g6U07_2','g6U07_3'],30:['g6U07_4','g6U07_5','g6U07_6'],32:['g6U08_1','g6U08_2','g6U08_3']};
describe('Grade 6 lessons 16–32',()=>{
 it('registers 17 seven-screen lessons and maps each instructional check to homework',()=>{
  const ids=allLessonEntries().filter(x=>x.grade===6&&x.unitId==='g6-u20').map(x=>x.id);expect(ids.slice(0,32)).toEqual(Array.from({length:32},(_,i)=>`g6-u20-l${i+1}`));
  for(let n=16;n<=32;n++){
   const id=`g6-u20-l${n}`,l=LESSON_CONTENT[id];expect(l, id).toBeTruthy();expect(lessonProgressKey(id)).toBe(`${id}@grade6-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(x=>x.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(x=>x.id)).size,id).toBe(l.activities.length);
   if(n<32)expect(l.nextPreview?.lessonId).toBe(`g6-u20-l${n+1}`);
   if(homework[n]){expect(GRADE6_HOMEWORK[id]).toEqual(homework[n]);for(const skill of homework[n]){expect(hasTemplates(GRADE6_PRACTICE[skill]),skill).toBe(true);expect(hasLessonPracticeMapping(grade6FollowupId(id,skill))).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true)}}
   if([17,22,31].includes(n))for(const skill of GRADE6_REVIEW_SETS[id]){expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true);expect(hasLessonPracticeMapping(grade6FollowupId(id,skill))).toBe(true)}
   for(const a of l.activities){if(a.kind!=='question')continue;expect(a.response.type,`${id}:${a.id}`).toBe('choice');if(a.response.type!=='choice')continue;expect(evaluateAnswer(a,a.response.answer).verdict,`${id}:${a.id}`).toBe('correct');const correct=a.response.options.find(o=>o.id===a.response.answer)!;const value=rationalValue(correct.text);if(value!==null){const same=a.response.options.filter(o=>{const other=rationalValue(o.text);return other!==null&&Math.abs(other-value)<1e-9});
     const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
     for(const option of same.filter(o=>o.id!==correct.id)){const f=option.text.match(/(?:^|\s)(\d+)\/(\d+)$/);const unreduced=f&&gcd(Number(f[1]),Number(f[2]))>1;expect(Boolean(unreduced&&/გაამარტივე|შეკვეც|უმარტივეს/.test(a.prompt)),`${id}:${a.id}: ${a.prompt} (${option.text}, ${correct.text})`).toBe(true)}
    }
    if(a.sourceTemplateId){const q=generateQuestion(GRADE6_PRACTICE[a.skill as Grade6Skill],a.sourceSeed!,{templateId:a.sourceTemplateId});expect(q?.prompt,`${id}:${a.id}`).toBe(a.prompt);expect(q?.options).toContain(q?.answer)}
    if([17,22,31].includes(n)&&a.stage==='check'){expect(a.maxAttempts).toBe(1);expect(a.hints).toEqual([])}else expect(a.hints.length).toBeGreaterThanOrEqual(2);
   }
  }
 });
 it('can generate all selectable catch-up skills across multiple seeds',()=>{
  for(const skill of GRADE6_TERM1_SKILLS)for(let seed=0;seed<20;seed++){
   const item=bank6(skill,23000+seed,'practice','audit');expect(item.response.type,skill).toBe('choice');
   if(item.response.type==='choice')expect(evaluateAnswer(item,item.response.answer).verdict,`${skill}:${seed}`).toBe('correct');
   expect(item.hints[1],skill).toBeTruthy();
  }
 });
 it('uses pending assignments and observed results, not an invented diagnosis, for catch-up',()=>{
  const full=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,{attempts:1,bestScore:100}]));
  const noIssues=selectGrade6Catchup({scores:full,progress:{},assigned:[]});expect(noIssues.evidence).toBe(false);expect(noIssues.selected).toEqual(['g6U04_2','g6U05_4','g6U02_2']);
  const scores={...full,g6U05_7:{attempts:2,bestScore:80}};
  const history={[lessonProgressKey('g6-u20-l17')]:{status:'completed' as const,skills:{g6U04_5:{firstCorrect:0,total:2},g6U04_6:{firstCorrect:0,total:1}}}};
  const pending=GRADE6_PRACTICE.g6U02_2;const result=selectGrade6Catchup({scores,progress:history,assigned:[pending]});
  expect(result.selected).toEqual(['g6U02_2','g6U04_5','g6U05_7']);expect(result.missed.g6U04_5).toBe(2);expect(result.missed.g6U04_6).toBe(1);
  for(const n of [23,24,25,26]){const acts=grade6CatchupActivities(n,{scores,progress:history,assigned:[pending]});const checks=acts.filter(a=>a.kind==='question'&&a.stage==='check');expect(checks[0]).toMatchObject({skill:'g6U02_2'});expect(checks[1]).toMatchObject({skill:'g6U04_5'});}
 });
 it('retains mixed optional practice rather than inventing a weak topic when all scores are full',()=>{
  const scores=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,{attempts:1,bestScore:100}]));
  const activities=grade6CatchupActivities(26,{scores,progress:{},assigned:[]});const title=activities.find(a=>a.id==='challenge-title');expect(title?.kind==='explain'&&title.prompt).toContain('არასავალდებულო');
 });
});
