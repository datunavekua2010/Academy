import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {allLessonEntries} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g1ConsolidatedLessons} from '../src/lessons/content/g1-consolidated';
import {g2ConsolidatedLessons} from '../src/lessons/content/g2-consolidated';
import {lessonHomework,PRACTICE_REFS,practiceFollowupId} from '../src/lessons/foundationSkills';
import {lessonProgressKey,getLessonProgress} from '../src/lessons/progress';
import {hasTemplates,generateQuestion} from '../src/practice/generator';
import {getSubtopic} from '../src/practice/curriculum';
import {evaluateAnswer} from '../src/lessons/check';
import {G1_LENGTH_EXTRA} from '../src/practice/templates/g1-length-extra';
import {G2_HUNDREDS_EXTRA} from '../src/practice/templates/g2-hundreds-extra';

describe('consolidated Grade 1 and 2 catalogs',()=>{
 it.each([1,2] as const)('has exactly 80 distinct, implemented, mapped lessons in Grade %i',grade=>{const entries=allLessonEntries().filter(e=>e.grade===grade);expect(entries).toHaveLength(80);expect(new Set(entries.map(e=>e.id)).size).toBe(80);for(const e of entries){expect(LESSON_CONTENT[e.id],e.id).toBeTruthy();expect(lessonHomework(e.id).length,e.id).toBeGreaterThan(0);for(const skill of lessonHomework(e.id)){const ref=PRACTICE_REFS[skill];expect(getSubtopic(ref.grade,ref.topicId,ref.subtopicId),e.id).toBeTruthy();expect(hasTemplates(ref),e.id).toBe(true);}}});
 it('keeps previous records separate for every replaced lesson',()=>{for(const l of [...g1ConsolidatedLessons,...g2ConsolidatedLessons]){const key=lessonProgressKey(l.id);expect(key).not.toBe(l.id);expect(getLessonProgress({[l.id]:{status:'completed'}},l.id)).toBeUndefined();expect(getLessonProgress({[key]:{status:'completed'}},l.id)?.status).toBe('completed');}});
 it('has six interactive teaching screens and a completion screen plus mapped homework',()=>{const sql=readFileSync('supabase/migrations/202701040001_grade1_consolidation_followups.sql','utf8')+readFileSync('supabase/migrations/202701050001_grade2_consolidation_followups.sql','utf8');for(const l of [...g1ConsolidatedLessons,...g2ConsolidatedLessons]){expect(l.screenCount,l.id).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))],l.id).toEqual([1,2,3,4,5,6]);expect(l.activities.filter(a=>a.stage==='check').length,l.id).toBeGreaterThanOrEqual(4);expect(l.activities.filter(a=>a.stage==='check').length,l.id).toBeLessThanOrEqual(6);const checks=l.activities.filter(a=>a.stage==='check'&&a.kind==='question');expect(new Set(checks.map(a=>JSON.stringify([a.prompt,a.kind==='question'?a.visual:null]))).size,l.id).toBe(checks.length);for(const skill of lessonHomework(l.id)){const ref=PRACTICE_REFS[skill];expect(sql).toContain(`('${practiceFollowupId(l.id,skill)}', ${ref.grade}, '${ref.topicId}', '${ref.subtopicId}')`);}}});
 it('generates varied valid new homework with matching lesson answers',()=>{for(const template of [...G1_LENGTH_EXTRA,...G2_HUNDREDS_EXTRA]){const ref={grade:template.grade,topicId:template.topicId,subtopicId:template.subtopicId};const prompts=new Set<string>();for(let seed=1;seed<=200;seed++){const q=generateQuestion(ref,seed,{templateId:template.id});expect(q,template.id).toBeTruthy();expect(q!.prompt).not.toMatch(/\{\w+\}/);expect(q!.explanation).not.toMatch(/\{\w+\}/);expect(q!.answer).not.toBe('NaN');prompts.add(q!.prompt);}expect(prompts.size,template.id).toBeGreaterThan(1);}});
 it('uses bank answers unchanged for new independent checks',()=>{for(const l of [...g1ConsolidatedLessons,...g2ConsolidatedLessons])for(const q of l.activities){if(q.kind!=='question'||!q.sourceTemplateId||!q.skill)continue;const ref=PRACTICE_REFS[q.skill as keyof typeof PRACTICE_REFS];const original=generateQuestion(ref,q.sourceSeed!,{templateId:q.sourceTemplateId})!;expect(q.prompt).toBe(original.prompt);const input=q.response.type==='numeric'?original.answer:q.response.type==='choice'?q.response.options.find(o=>o.text===original.answer)?.id:undefined;expect(input,q.id).toBeDefined();expect(evaluateAnswer(q,input!).verdict).toBe('correct');}});
});
