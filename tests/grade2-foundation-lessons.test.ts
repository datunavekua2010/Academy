import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { g2FoundationLessons } from '../src/lessons/content/g2-foundation-lessons';
import { LESSON_CONTENT } from '../src/lessons/content';
import { REDESIGNED_G2_IDS } from '../src/lessons/content/g2-redesign';
import { GRADE2_HOMEWORK, GRADE2_PRACTICE, grade2FollowupId, type Grade2Skill } from '../src/lessons/grade2Foundations';
import { hasLessonPracticeMapping } from '../src/lessons/followups';
import { getLessonEntry } from '../src/lessons/catalog';
import { lessonProgressKey } from '../src/lessons/progress';
import { generateQuestion, hasTemplates } from '../src/practice/generator';
import { evaluateAnswer } from '../src/lessons/check';
describe('Grade 2 foundations', () => {
 it('registers eleven seven-screen lessons with independent checks and unique activity IDs', () => {
  expect(g2FoundationLessons).toHaveLength(11);
  for (const lesson of g2FoundationLessons) {
   expect(getLessonEntry(lesson.id)).toBeDefined();
   if (!REDESIGNED_G2_IDS.includes(lesson.id)) expect(LESSON_CONTENT[lesson.id]).toBe(lesson);
   else expect(LESSON_CONTENT[lesson.id].objective).toBe(lesson.objective);
   expect(lessonProgressKey(lesson.id)).toBe(`${lesson.id}@grade2-foundations-v1`);
   expect(new Set(lesson.activities.map(a=>a.id)).size).toBe(lesson.activities.length);
   expect([...new Set(lesson.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]); expect(lesson.screenCount).toBe(7);
   const questions=lesson.activities.filter(a=>a.kind==='question' && a.stage==='check');
   expect(questions.length).toBeGreaterThanOrEqual(4); expect(questions.length).toBeLessThanOrEqual(6);
   expect(new Set(questions.map(q=>q.kind==='question'?JSON.stringify([q.prompt,q.visual]):'')).size, lesson.id).toBe(questions.length);
   for(const skill of GRADE2_HOMEWORK[lesson.id]) { expect(hasTemplates(GRADE2_PRACTICE[skill])).toBe(true); expect(hasLessonPracticeMapping(grade2FollowupId(lesson.id,skill))).toBe(true); }
  }
 });
 it('keeps the reviewed migration aligned and links to the next lesson',()=>{
  const sql=readFileSync('supabase/migrations/202612240001_grade2_foundation_followups.sql','utf8');
  expect((sql.match(/grade2-foundations-v1:/g) ?? []).length).toBe(24);
  for(const [id, skills] of Object.entries(GRADE2_HOMEWORK).filter(([id])=>g2FoundationLessons.some(l=>l.id===id))) for(const skill of skills) { const ref=GRADE2_PRACTICE[skill]; expect(sql).toContain(`('${grade2FollowupId(id,skill)}', 2, '${ref.topicId}', '${ref.subtopicId}')`); }
  expect(LESSON_CONTENT['g2-u03-l4'].nextPreview?.lessonId).toBe('g2-u03-l5'); expect(LESSON_CONTENT['g2-u03-l5']).toBeTruthy();
 });
 it('preserves bank questions and checks their answers',()=>{
  for(const l of g2FoundationLessons)for(const a of l.activities){ if(a.kind!=='question'||!a.sourceTemplateId)continue;
   const original=generateQuestion(GRADE2_PRACTICE[a.skill as Grade2Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;
   expect(a.prompt).toBe(original.prompt);expect(a.explanation).toBe(original.explanation);
   expect(a.visual).toEqual(original.visual?{type:'bank-text',text:original.visual,...(original.clocks?.length?{clocks:original.clocks}:{})}:undefined);
   if(a.response.type==='place-build') { expect(evaluateAnswer(a,'0,1,8').verdict).toBe('correct'); expect(evaluateAnswer(a,'0,0,18').verdict).toBe('correct'); continue; }
   if(a.response.type==='choice')expect(a.response.options.map(o=>o.text)).toEqual(original.options);
   const input=a.response.type==='choice'?a.response.options.find(o=>o.text===original.answer)?.id:original.answer;
   expect(evaluateAnswer(a,input??'').verdict,`${l.id}/${a.id}`).toBe('correct');
  }
 });
});
