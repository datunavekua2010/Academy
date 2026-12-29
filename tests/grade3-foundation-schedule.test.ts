import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {g3FoundationScheduleLessons} from '../src/lessons/content/g3-foundation-schedule';
import {LESSON_CONTENT} from '../src/lessons/content';
import {GRADE3_HOMEWORK,GRADE3_PRACTICE,grade3FollowupId,type Grade3Skill} from '../src/lessons/grade3Foundations';
import {getLessonEntry} from '../src/lessons/catalog';
import {getLessonProgress,lessonProgressKey} from '../src/lessons/progress';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {getSubtopic} from '../src/practice/curriculum';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {columnSteps} from '../src/lessons/exercises/Grade3ScheduleTools';
const ids=['g3-u01-l1','g3-u01-l2','g3-u01-l3','g3-u01-l4','g3-u02-l1','g3-u02-l2','g3-u02-l3','g3-u03-l1','g3-u03-l2','g3-u03-l3','g3-u03-l4','g3-u03-l5','g3-u03-l6'];
describe('Grade 3 lessons 1–13',()=>{
 it('registers the redesigned sequence with isolated progress and topic-aligned practice',()=>{
  expect(g3FoundationScheduleLessons.map(l=>l.id)).toEqual(ids);
  const sql=readFileSync('supabase/migrations/202612290001_grade3_foundation_followups.sql','utf8');
  for(const [i,id] of ids.entries()){
   const l=LESSON_CONTENT[id];expect(getLessonEntry(id)).toBeTruthy();expect(l.screenCount).toBe(10);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9,10]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(l.nextPreview?.lessonId).toBe(ids[i+1]??'g3-u03-l7');expect(lessonProgressKey(id)).toBe(`${id}@grade3-foundations-v1`);expect(getLessonProgress({[id]:{status:'completed'}},id)).toBeUndefined();
   const checks=l.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(checks.length).toBe(3);
   for(const a of l.activities)if(a.kind==='question'&&a.stage==='practice')expect(a.hints?.length).toBeGreaterThan(0);
   for(const skill of GRADE3_HOMEWORK[id]){const ref=GRADE3_PRACTICE[skill];expect(getSubtopic(3,ref.topicId,ref.subtopicId)).toBeTruthy();expect(hasTemplates(ref)).toBe(true);expect(hasLessonPracticeMapping(grade3FollowupId(id,skill))).toBe(true);expect(sql).toContain(`('${grade3FollowupId(id,skill)}', 3, '${ref.topicId}', '${ref.subtopicId}')`);}
  }
 });
 it('retains actual source-bank questions and scores their keys',()=>{for(const l of g3FoundationScheduleLessons)for(const a of l.activities){if(a.kind!=='question'||!a.sourceTemplateId)continue;const item=generateQuestion(GRADE3_PRACTICE[a.skill as Grade3Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(item.prompt);expect(a.explanation).toBe(item.explanation);if(a.response.type==='numeric')expect(evaluateAnswer(a,item.answer).verdict).toBe('correct');else if(a.response.type==='choice')expect(evaluateAnswer(a,a.response.options.find(o=>o.text===item.answer)!.id).verdict).toBe('correct');else throw Error(a.id);}});
 it('calculates each written column including chained borrowing',()=>{for(const [a,b,op] of [[278,146,'add'],[532,178,'subtract'],[1000,1,'subtract'],[604,278,'subtract'],[2478,1364,'add'],[5421,2178,'subtract']] as const){const digits=columnSteps(a,b,op).map(s=>s.digit).reverse().join('');expect(Number(digits)).toBe(op==='add'?a+b:a-b);}});
 it('does not mark changed homework as the old mismatched codes',()=>{expect(GRADE3_PRACTICE.g3Mean.subtopicId).toBe('u02-arithmetic-mean');expect(GRADE3_PRACTICE.g3Words.subtopicId).toBe('u01-number-words-1000');expect(GRADE3_PRACTICE.g3HundredsThousands.subtopicId).toBe('u03-hundreds-thousands');});
});
