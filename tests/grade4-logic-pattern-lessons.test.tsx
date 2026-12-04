// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {g4LogicPatternLessons} from '../src/lessons/content/g4-logic-pattern-lessons';
import {LESSON_CONTENT} from '../src/lessons/content';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {GRADE4_PRACTICE,grade4FollowupId,type Grade4Skill} from '../src/lessons/grade4Foundations';
import {lessonProgressKey} from '../src/lessons/progress';
import {hasTemplates,generateQuestion} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
const ids=['g4-u26-l1','g4-u26-l2','g4-u26-l3','g4-u27-l1'];
const skills=[[1,2,3,4].map(i=>`g4U17_${i}`),[5,6,7,8,9].map(i=>`g4U17_${i}`),[10,11,12,13,14,15].map(i=>`g4U17_${i}`),[1,2,3].map(i=>`g4U18_${i}`)];
describe('Grade 4 logic and pattern lessons',()=>{
 it('registers seven-screen lessons with exact bank homework and checked skills',()=>{const sql=readFileSync('supabase/migrations/202701180001_grade4_logic_patterns_followups.sql','utf8');for(const [i,l] of g4LogicPatternLessons.entries()){expect(l.id).toBe(ids[i]);expect(LESSON_CONTENT[l.id].id).toBe(l.id);expect(LESSON_CONTENT[l.id].screenCount).toBe(10);expect(l.screenCount).toBe(7);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade4-foundations-v1`);expect(lessonHomework(l.id)).toEqual(skills[i]);for(const k of lessonHomework(l.id)){const r=GRADE4_PRACTICE[k];expect(hasTemplates(r)).toBe(true);expect(sql).toContain(`('${grade4FollowupId(l.id,k)}', 4, '${r.topicId}', '${r.subtopicId}')`);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===k)).toBe(true);}}});
 it('evaluates the intended correct answers and preserves selected bank prompts',()=>{for(const l of g4LogicPatternLessons)for(const a of l.activities){if(a.kind!=='question')continue;expect(a.hints.length).toBeGreaterThanOrEqual(2);const r=a.response;const ans=r.type==='choice'?r.answer:r.type==='numeric'?String(r.answer):r.type==='order'?[...r.items].sort((a,b)=>a-b).join(','):r.type==='number-bins'?r.answers.join(','):undefined;expect(ans,`${l.id}/${a.id}`).toBeDefined();expect(evaluateAnswer(a,ans!).verdict,`${l.id}/${a.id}`).toBe('correct');if(a.sourceTemplateId){const original=generateQuestion(GRADE4_PRACTICE[a.skill as Grade4Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(original.prompt);expect(a.explanation).toBe(original.explanation);}}});
 it('uses actual symbol-equation and map-scale bank topics',()=>{const shape=g4LogicPatternLessons[1].activities.find(a=>a.kind==='question'&&a.sourceTemplateId==='g4-u17-25');expect(shape?.kind==='question'&&shape.prompt).toContain('★');expect(GRADE4_PRACTICE.g4U17_10.subtopicId).toBe('u17-scale');});
});
