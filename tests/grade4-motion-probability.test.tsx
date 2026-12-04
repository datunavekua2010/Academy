// @vitest-environment jsdom
import {REDESIGNED_G4_IDS} from '../src/lessons/content/g4-redesign';
import {afterEach,describe,it,expect} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g4MotionProbability} from '../src/lessons/content/g4-motion-probability';
import {LESSON_CONTENT} from '../src/lessons/content';
import {allLessonEntries} from '../src/lessons/catalog';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {GRADE4_PRACTICE,grade4FollowupId,type Grade4Skill} from '../src/lessons/grade4Foundations';
import {lessonProgressKey} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {Grade4MotionProbability} from '../src/lessons/exercises/Grade4MotionProbability';
afterEach(cleanup);
const ids=['g4-u22-l1','g4-u23-l1'];const skills=[['g4U13_1','g4U13_2','g4U13_3','g4U13_4'],['g4U14_1','g4U14_2','g4U14_3','g4U14_4','g4U14_5']];
describe('Grade 4 motion and probability',()=>{
 it('links after geometry, assigns exact homework and isolates progress',()=>{const sql=readFileSync('supabase/migrations/202701140001_grade4_motion_probability_followups.sql','utf8');expect(sql).toContain('REVIEW ONLY');expect(allLessonEntries().filter(e=>e.grade===4).slice(45,47).map(e=>e.id)).toEqual(ids);for(const [i,l] of g4MotionProbability.entries()){expect(l.id).toBe(ids[i]);if(REDESIGNED_G4_IDS.includes(l.id)){expect(LESSON_CONTENT[l.id]).toMatchObject({id:l.id,objective:l.objective,screenCount:10});expect(LESSON_CONTENT[l.id].activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(2);}else expect(LESSON_CONTENT[l.id]).toBe(l);expect(l.screenCount).toBe(7);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade4-foundations-v1`);expect(lessonHomework(l.id)).toEqual(skills[i]);for(const skill of skills[i] as Grade4Skill[]){const r=GRADE4_PRACTICE[skill];expect(hasTemplates(r)).toBe(true);expect(sql).toContain(`('${grade4FollowupId(l.id,skill)}', 4, '${r.topicId}', '${r.subtopicId}')`);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill)).toBe(true);}}});
 it('preserves bank questions and accepts correct responses with hints and retries',()=>{for(const l of g4MotionProbability)for(const a of l.activities){if(a.kind!=='question')continue;expect(a.hints.length).toBeGreaterThanOrEqual(2);const r=a.response;const answer=r.type==='choice'?r.answer:r.type==='numeric'?String(r.answer):undefined;expect(answer).toBeDefined();expect(evaluateAnswer(a,answer!).verdict).toBe('correct');if(r.type==='numeric')expect(evaluateAnswer(a,String(r.answer+1)).verdict).toBe('incorrect');if(a.sourceTemplateId){const q=generateQuestion(GRADE4_PRACTICE[a.skill as Grade4Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(q.prompt);expect(a.explanation).toBe(q.explanation);}}});
 it('updates likelihood correctly without calling likely outcomes certain',()=>{render(<Grade4MotionProbability mode="likelihood"/>);expect(screen.getByRole('status').textContent).toContain('თანაბრად');fireEvent.click(screen.getByRole('button',{name:'წითლის დამატება'}));expect(screen.getByRole('status').textContent).toContain('უფრო სავარაუდოა');expect(screen.getByRole('status').textContent).toContain('არ ნიშნავს გარანტირებულს');fireEvent.click(screen.getByRole('button',{name:'ლურჯის ამოღება'}));fireEvent.click(screen.getByRole('button',{name:'ლურჯის ამოღება'}));expect(screen.getByRole('status').textContent).toContain('აუცილებლად');});
 it('lists six different combinations and preserves selections',()=>{render(<Grade4MotionProbability mode="combinations"/>);const group=screen.getByRole('group',{name:'შესაძლო წყვილები'});for(const button of group.querySelectorAll('button'))fireEvent.click(button);expect(screen.getByRole('status').textContent).toContain('2 × 3 = 6');});
 it('steps equal distance increments',()=>{render(<Grade4MotionProbability mode="motion"/>);for(let i=0;i<3;i++)fireEvent.click(screen.getByRole('button',{name:'დაამატე 1 საათი'}));expect(screen.getByRole('status').textContent).toContain('120 კმ');});
});
