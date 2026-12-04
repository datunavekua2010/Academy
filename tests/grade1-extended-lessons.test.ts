import { describe, expect, it } from 'vitest';
import { LESSON_CONTENT } from '../src/lessons/content';
import { getLessonEntry } from '../src/lessons/catalog';
import { FOUNDATION_HOMEWORK, GRADE1_PRACTICE, REVIEW_100_SKILLS, foundationFollowupId, reviewSkills, type FoundationSkill } from '../src/lessons/grade1Foundations';
import { generateQuestion, hasTemplates } from '../src/practice/generator';
import { hasLessonPracticeMapping } from '../src/lessons/followups';
import { evaluateAnswer } from '../src/lessons/check';
import type { QuestionActivity } from '../src/lessons/types';

const ids = ['g1-u11-l1','g1-u11-l2','g1-u11-l3','g1-u12-l1','g1-u12-l2','g1-u12-l3','g1-u12-l4','g1-u12-l5','g1-u13-l1','g1-u13-l2'];
const refs: Record<string, string[]> = {
 'g1-u11-l1':['datvla/sruli-datvla','datvla/win-ukan'], 'g1-u11-l2':['datvla/100-mde','datvla/atobit-nabijebit'],
 'g1-u11-l3':['datvla/sagvnebamde','datvla/airCe-da-daTvale'], 'g1-u12-l1':['ricxvebi100/aseulis-cxrili','ricxvebi100/ateulebi-erteulebi'],
 'g1-u12-l2':['ricxvebi100/ricxvebi-sityvebiT','ricxvebi100/ricxviTi-xazi100'], 'g1-u12-l3':['ricxvebi100/mezoblebi','ricxvebi100/romaulti'],
 'g1-u12-l4':['ricxvebi100/luwi-kenti-danayi','ricxvebi100/cifrebi-asoebi'],
 'g1-u13-l1':['Sedareba/meti-naklebi-toli','Sedareba/Sedareba10'], 'g1-u13-l2':['Sedareba/Sedareba100','Sedareba/SeFaseba-aTeulamde'],
};
describe('Grade 1 lessons 11–20', () => {
 it('groups redesigned screens and retains the review assessment', () => {
  for (const id of ids) {
   const lesson=LESSON_CONTENT[id]; expect(lesson).toBeDefined(); expect(getLessonEntry(id)).toBeDefined();
   const groupCount=9;
   expect(lesson.screenCount).toBe(id==='g1-u12-l5'?12:10);
   expect([...new Set(lesson.activities.map(a=>a.screen))]).toEqual(Array.from({length:groupCount},(_,i)=>i+1));
   const checks=lesson.activities.filter((a): a is QuestionActivity=>a.kind==='question'&&a.stage==='check');
   expect(checks).toHaveLength(2);
   expect(checks.every(a=>a.hints.length===0)).toBe(true);
  }
 });
 it('maps homework to the specified existing banks, including confirmed Lesson 20', () => {
  for(const [id,expected] of Object.entries(refs)) {
   const skills=FOUNDATION_HOMEWORK[id]; expect(skills.map(skill=>`${GRADE1_PRACTICE[skill].topicId}/${GRADE1_PRACTICE[skill].subtopicId}`)).toEqual(expected);
   for (const skill of skills) { expect(hasTemplates(GRADE1_PRACTICE[skill])).toBe(true); expect(hasLessonPracticeMapping(foundationFollowupId(id,skill))).toBe(true); }
  }
 });
 it('keeps the existing exercise template, prompt, visual and correct answer intact', () => {
  let count=0;
  for(const id of ids) for(const a of LESSON_CONTENT[id].activities) {
   if(a.kind!=='question'||!a.sourceTemplateId||a.sourceSeed===undefined) continue;
   count++;
   const generated=generateQuestion(GRADE1_PRACTICE[a.skill as FoundationSkill],a.sourceSeed,{templateId:a.sourceTemplateId})!;
   expect(generated.templateId).toBe(a.sourceTemplateId); expect(a.prompt).toBe(generated.prompt); expect(a.explanation).toBe(generated.explanation);
   if(generated.visual) expect(a.visual).toEqual({type:'bank-text',text:generated.visual});
   const answer=a.response.type==='choice' ? a.response.options.find(x=>x.text===generated.answer)?.id : generated.answer;
   expect(evaluateAnswer(a,answer ?? '').verdict,`${id}/${a.id}`).toBe('correct');
  }
  expect(count).toBeGreaterThan(10);
 });
 it('requires multiple first attempts and orders weak skills by evidence, not mastery', () => {
  const checks=LESSON_CONTENT['g1-u12-l5'].activities.filter((a): a is QuestionActivity=>a.kind==='question'&&a.stage==='check');
  expect(checks).toHaveLength(2);
  const picked=reviewSkills({objectsU03:{total:2,firstCorrect:1},forwardBackU03:{total:2,firstCorrect:0},count100:{total:1,firstCorrect:0},skipTens:{total:2,firstCorrect:2}},REVIEW_100_SKILLS);
  expect(picked).toEqual(['forwardBackU03','objectsU03']);
 });
});
