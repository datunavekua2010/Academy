// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g3DivisionQuantityLessons} from '../src/lessons/content/g3-division-quantity';
import {Grade3ScheduleLab} from '../src/lessons/exercises/Grade3ScheduleTools';
import {GRADE3_HOMEWORK,GRADE3_PRACTICE,grade3FollowupId,type Grade3Skill} from '../src/lessons/grade3Foundations';
import {lessonProgressKey} from '../src/lessons/progress';
import {getLessonEntry} from '../src/lessons/catalog';
import {parseLessonsRoute} from '../src/lessons/routes';
import {hasTemplates,generateQuestion} from '../src/practice/generator';
import {getSubtopic} from '../src/practice/curriculum';
import {evaluateAnswer} from '../src/lessons/check';
afterEach(cleanup);
describe('Grade 3 lessons 22–27',()=>{
 it('registers seven-screen lessons with bank-based checks and matching homework',()=>{const sql=readFileSync('supabase/migrations/202701030001_grade3_division_quantity_followups.sql','utf8');expect(g3DivisionQuantityLessons).toHaveLength(6);for(const [i,l] of g3DivisionQuantityLessons.entries()){expect(l.id).toBe(`g3-u0${i<3?5:6}-l${i%3+1}`);expect(getLessonEntry(l.id)).toBeTruthy();expect(parseLessonsRoute(l.id).page).toBe('lesson');expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade3-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]);const checks=l.activities.filter(a=>a.stage==='check');expect(checks.length).toBeGreaterThanOrEqual(4);expect(checks.length).toBeLessThanOrEqual(6);for(const skill of GRADE3_HOMEWORK[l.id]){const ref=GRADE3_PRACTICE[skill];expect(getSubtopic(ref.grade,ref.topicId,ref.subtopicId)).toBeTruthy();expect(hasTemplates(ref)).toBe(true);expect(sql).toContain(`('${grade3FollowupId(l.id,skill)}', 3, '${ref.topicId}', '${ref.subtopicId}')`);}for(const a of l.activities)if(a.kind==='question'){expect(a.hints?.length).toBeGreaterThan(0);if(a.sourceTemplateId){const item=generateQuestion(GRADE3_PRACTICE[a.skill as Grade3Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(item.prompt);const answer=a.response.type==='numeric'?item.answer:a.response.type==='choice'?a.response.options.find(o=>o.text===item.answer)!.id:null;expect(answer).not.toBeNull();expect(evaluateAnswer(a,answer!).verdict).toBe('correct');}}}});
 it('provides division-table errors and correction',()=>{render(<Grade3ScheduleLab tool={{tool:'g3-schedule-lab',mode:'division-table'}}/>);const cell=screen.getByLabelText('12 ÷ 3');fireEvent.change(cell,{target:{value:'5'}});expect(cell.getAttribute('aria-invalid')).toBe('true');expect(screen.getByRole('status').textContent).toContain('12-ის მწკრივი');fireEvent.change(cell,{target:{value:'4'}});expect(cell.getAttribute('aria-invalid')).toBe('false');});
 it('keeps the total fixed and equalizes through transfers',()=>{render(<Grade3ScheduleLab tool={{tool:'g3-schedule-lab',mode:'transfer-equal'}}/>);const button=screen.getByRole('button',{name:'ერთის გადატანა პირველიდან მეორეში'});fireEvent.click(button);expect(screen.getByRole('status').textContent).toContain('სულ 12');fireEvent.click(button);expect(screen.getByRole('status').textContent).toContain('გათანაბრდა');});
});
