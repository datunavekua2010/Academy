// @vitest-environment jsdom
import {REDESIGNED_G4_IDS} from '../src/lessons/content/g4-redesign';
import {describe,it,expect,afterEach} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g4FractionLessons} from '../src/lessons/content/g4-fraction-lessons';
import {LESSON_CONTENT} from '../src/lessons/content';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {GRADE4_PRACTICE,grade4FollowupId,type Grade4Skill} from '../src/lessons/grade4Foundations';
import {lessonProgressKey} from '../src/lessons/progress';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {Grade4FractionModels} from '../src/lessons/exercises/Grade4FractionModels';
afterEach(cleanup);
const groups=[[1,2,3],[4,5,6,7,8,9],[10,11,12,13,14]];
describe('Grade 4 fraction lessons',()=>{
 it('registers three lessons, exact existing bank homework, checks and progress',()=>{const sql=readFileSync('supabase/migrations/202701160001_grade4_fraction_followups.sql','utf8');for(const [i,l] of g4FractionLessons.entries()){expect(l.id).toBe(`g4-u24-l${i+1}`);if(REDESIGNED_G4_IDS.includes(l.id)){expect(LESSON_CONTENT[l.id]).toMatchObject({id:l.id,objective:l.objective,screenCount:10});expect(LESSON_CONTENT[l.id].activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(2);}else expect(LESSON_CONTENT[l.id]).toBe(l);expect(l.screenCount).toBe(7);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade4-foundations-v1`);expect(lessonHomework(l.id)).toEqual(groups[i].map(x=>`g4U15_${x}`));for(const k of lessonHomework(l.id)){const r=GRADE4_PRACTICE[k];expect(hasTemplates(r)).toBe(true);expect(sql).toContain(`('${grade4FollowupId(l.id,k)}', 4, '${r.topicId}', '${r.subtopicId}')`);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===k)).toBe(true);}}});
 it('keeps source content and accepts correct answers',()=>{for(const l of g4FractionLessons)for(const a of l.activities){if(a.kind!=='question')continue;expect(a.hints.length).toBeGreaterThanOrEqual(2);const r=a.response;const answer=r.type==='numeric'?String(r.answer):r.type==='choice'?r.answer:undefined;expect(answer).toBeDefined();expect(evaluateAnswer(a,answer!).verdict,`${l.id}/${a.id}`).toBe('correct');if(a.sourceTemplateId){const item=generateQuestion(GRADE4_PRACTICE[a.skill as Grade4Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(item.prompt);expect(a.explanation).toBe(item.explanation);}}});
 it('models numerator and denominator and changing equal parts',()=>{render(<Grade4FractionModels mode="parts"/>);fireEvent.click(screen.getByRole('button',{name:'ნაწილი 1'}));fireEvent.click(screen.getByRole('button',{name:'ნაწილი 2'}));expect(screen.getByRole('status').textContent).toContain('2/4');fireEvent.click(screen.getByRole('button',{name:'3 ნაწილი'}));expect(screen.getByRole('status').textContent).toContain('0/3');});
 it('models intersections and nonzero equivalent factors',()=>{const {unmount}=render(<Grade4FractionModels mode="multiply"/>);expect(screen.getByRole('status').textContent).toContain('4/16');fireEvent.change(screen.getByLabelText('რიგები:'),{target:{value:'3'}});expect(screen.getByRole('status').textContent).toContain('6/16');unmount();render(<Grade4FractionModels mode="equivalent"/>);fireEvent.click(screen.getByRole('button',{name:'× 3'}));expect(screen.getByRole('status').textContent).toContain('3/6');expect(screen.queryByRole('button',{name:'× 0'})).toBeNull();});
 it('supports wrong-then-correct placement on the number line',()=>{render(<Grade4FractionModels mode="line"/>);fireEvent.click(screen.getByRole('button',{name:'ნიშნული 2'}));expect(screen.getByRole('status').textContent).toContain('კიდევ სცადე');fireEvent.click(screen.getByRole('button',{name:'ნიშნული 3'}));expect(screen.getByRole('status').textContent).toContain('სწორია');});
});
