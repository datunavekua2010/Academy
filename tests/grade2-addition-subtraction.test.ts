import { describe,it,expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { g2AddSubLessons } from '../src/lessons/content/g2-addition-subtraction';
import { LESSON_CONTENT } from '../src/lessons/content';
import { GRADE2_HOMEWORK,GRADE2_PRACTICE,grade2FollowupId,type Grade2Skill } from '../src/lessons/grade2Foundations';
import { getLessonEntry,getUnit } from '../src/lessons/catalog';
import { hasLessonPracticeMapping } from '../src/lessons/followups';
import { lessonProgressKey,getLessonProgress } from '../src/lessons/progress';
import { evaluateAnswer } from '../src/lessons/check';
import { generateQuestion,hasTemplates,generateBatch } from '../src/practice/generator';
const ids=[...Array.from({length:5},(_,i)=>`g2-u04-l${i+1}`),...Array.from({length:4},(_,i)=>`g2-u05-l${i+1}`)];
const subtopics=[['u04-adding-tens','u04-without-regrouping','u04-with-regrouping'],['u04-addition-table-100','u04-ways-to-make-number','u04-word-problems-expressions'],['u04-missing-addend','u04-comparing-examples'],['u04-adding-three-numbers','u04-missing-digits','u04-multi-digit-review'],['u04-filling-table','u04-three-digit-addition'],['u05-subtracting-tens','u05-without-regrouping','u05-with-regrouping'],['u05-expressions-from-pictures','u05-subtraction-table-100'],['u05-word-problems','u05-ways-to-make-number','u05-comparing-examples'],['u05-filling-table','u05-three-digit-numbers']];
describe('Grade 2 lessons 12–20',()=>{
 it('registers the new lessons, seven screens, unique checks and unambiguous previews',()=>{
  expect(g2AddSubLessons.map(l=>l.id)).toEqual(ids);
  ids.forEach((id,i)=>{const l=LESSON_CONTENT[id];expect(getLessonEntry(id)).toBeTruthy();expect(l.screenCount).toBe(10);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);
   const checks=l.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(checks.length).toBe(2);expect(new Set(checks.map(a=>a.kind==='question'?JSON.stringify([a.prompt,a.visual]):'')).size,id).toBe(checks.length);
   expect(lessonProgressKey(id)).toBe(`${id}@grade2-foundations-v1`);expect(getLessonProgress({[id]:{status:'completed'}},id)).toBeUndefined();
   expect(GRADE2_HOMEWORK[id].map(s=>GRADE2_PRACTICE[s].subtopicId)).toEqual(subtopics[i]);for(const s of GRADE2_HOMEWORK[id]){expect(hasTemplates(GRADE2_PRACTICE[s])).toBe(true);expect(hasLessonPracticeMapping(grade2FollowupId(id,s))).toBe(true);}
   expect(l.nextPreview?.lessonId).toBe(ids[i+1]??'g2-u05-l5');
  });
  expect(LESSON_CONTENT['g2-u05-l5']).toBeTruthy();expect(getUnit('g2-u05')?.lessons[4].title).toBe('გამოკლება ათეულის დაშლით');
 });
 it('keeps every check and guided question faithful to its source bank',()=>{
  for(const l of g2AddSubLessons)for(const a of l.activities){if(a.kind!=='question'||!a.sourceTemplateId)continue;
   const q=generateQuestion(GRADE2_PRACTICE[a.skill as Grade2Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;
   expect(a.prompt).toBe(q.prompt);expect(a.explanation).toBe(q.explanation);expect(q.pictures?.length??0).toBe(0);expect(q.interaction).toBeUndefined();
   if(a.response.type==='choice'||a.response.type==='table-pick'){expect(a.response.options.map(o=>o.text)).toEqual(q.options);const correct=a.response.options.find(o=>o.text===q.answer)!.id;const wrong=a.response.options.find(o=>o.text!==q.answer)!.id;expect(evaluateAnswer(a,correct).verdict,`${l.id}/${a.id}`).toBe('correct');expect(evaluateAnswer(a,wrong).verdict).toBe('incorrect');}
   else expect(evaluateAnswer(a,q.answer).verdict,`${l.id}/${a.id}`).toBe('correct');
  }
  for(const id of ['g2-u04-l5','g2-u05-l4'])expect(LESSON_CONTENT[id].activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.response.type==='table-pick')).toBe(true);
 });
 it('matches the 23 review-only followup mappings',()=>{
  const sql=readFileSync('supabase/migrations/202612250001_grade2_add_sub_followups.sql','utf8');expect((sql.match(/grade2-foundations-v1:/g)??[]).length).toBe(23);
  for(const id of ids)for(const s of GRADE2_HOMEWORK[id]){const r=GRADE2_PRACTICE[s];expect(sql).toContain(`('${grade2FollowupId(id,s)}', 2, '${r.topicId}', '${r.subtopicId}')`);}
 });
 it('new bank templates remain mathematically correct across 200 seeds',()=>{
  for(const [skill,templates] of [['g2FillAddTable',['g2-u04-table-a','g2-u04-table-b','g2-u04-table-c']],['g2ThreeAdd',['g2-u04-three-no-carry','g2-u04-three-carry','g2-u04-three-hundreds']]] as const)for(const templateId of templates)for(let seed=0;seed<200;seed++){
   const q=generateQuestion(GRADE2_PRACTICE[skill],seed,{templateId})!;expect(Number(q.answer)).toBe(Number(q.vars.a)+Number(q.vars.b));
   if(skill==='g2ThreeAdd'){expect(Number(q.answer)).toBeLessThan(1000);if(templateId==='g2-u04-three-no-carry')expect(Number(q.vars.a)%10+Number(q.vars.b)%10).toBeLessThan(10);if(templateId==='g2-u04-three-carry')expect(Number(q.vars.a)%10+Number(q.vars.b)%10).toBeGreaterThanOrEqual(10);}
  }
  for(const [skill,id] of [['g2FillAddTable','g2-u04-table-interactive'],['g2FillSubTable','g2-u05-table-interactive']] as const) for(let seed=0;seed<200;seed++){const q=generateQuestion(GRADE2_PRACTICE[skill],seed,{templateId:id})!;expect(q.interaction?.kind).toBe('table-cell');if(q.interaction?.kind==='table-cell'){expect(q.interaction.cards).toContain(q.answer);expect(new Set(q.interaction.cards).size).toBe(4);expect(q.interaction.rows.flat().filter(c=>c==='❓')).toHaveLength(1);if(skill==='g2FillSubTable'){const [a,b]=String(q.vars.e1).split(' − ').map(Number);expect(Number(q.answer)).toBe(a-b);}else expect(Number(q.answer)).toBe(Number(q.vars.a)+Number(q.vars.b));}}
  for(const skill of ['g2AddReview','g2FillAddTable','g2ThreeAdd'] as const)expect(generateBatch(GRADE2_PRACTICE[skill],10).length).toBe(10);
 });
});
