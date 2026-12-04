// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g3MultiplicationLessons} from '../src/lessons/content/g3-multiplication';
import {Grade3ScheduleLab} from '../src/lessons/exercises/Grade3ScheduleTools';
import {GRADE3_HOMEWORK,GRADE3_PRACTICE,grade3FollowupId,type Grade3Skill} from '../src/lessons/grade3Foundations';
import {lessonProgressKey} from '../src/lessons/progress';
import {getLessonEntry} from '../src/lessons/catalog';
import {parseLessonsRoute} from '../src/lessons/routes';
import {hasTemplates,generateQuestion} from '../src/practice/generator';
import {getSubtopic} from '../src/practice/curriculum';
import {evaluateAnswer} from '../src/lessons/check';
afterEach(cleanup);
describe('Grade 3 multiplication lessons 16–21',()=>{
 it('registers six seven-screen lessons and aligned follow-ups with isolated progress',()=>{const sql=readFileSync('supabase/migrations/202701020001_grade3_multiplication_followups.sql','utf8');expect(g3MultiplicationLessons).toHaveLength(6);for(const [i,l] of g3MultiplicationLessons.entries()){expect(l.id).toBe(`g3-u04-l${i+1}`);expect(getLessonEntry(l.id)).toBeTruthy();expect(parseLessonsRoute(l.id).page).toBe('lesson');expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade3-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]);expect(l.activities.filter(a=>a.stage==='check').length).toBeGreaterThanOrEqual(4);expect(l.activities.filter(a=>a.stage==='check').length).toBeLessThanOrEqual(6);for(const skill of GRADE3_HOMEWORK[l.id]){const ref=GRADE3_PRACTICE[skill];expect(getSubtopic(ref.grade,ref.topicId,ref.subtopicId)).toBeTruthy();expect(hasTemplates(ref)).toBe(true);expect(sql).toContain(`('${grade3FollowupId(l.id,skill)}', 3, '${ref.topicId}', '${ref.subtopicId}')`);}for(const a of l.activities)if(a.kind==='question'){expect(a.hints?.length).toBeGreaterThan(0);if(a.sourceTemplateId){const item=generateQuestion(GRADE3_PRACTICE[a.skill as Grade3Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(item.prompt);const value=a.response.type==='numeric'?item.answer:a.response.type==='choice'?a.response.options.find(o=>o.text===item.answer)!.id:null;expect(value).not.toBeNull();expect(evaluateAnswer(a,value!).verdict).toBe('correct');}}}});
 it('counts each selected group exactly once and allows deselecting',()=>{render(<Grade3ScheduleLab tool={{tool:'g3-schedule-lab',mode:'group-tap'}}/>);for(let i=1;i<=3;i++)fireEvent.click(screen.getByRole('button',{name:`${i} ჯგუფი: 4 საგანი`}));expect(screen.getByRole('status').textContent).toContain('12');fireEvent.click(screen.getByRole('button',{name:'1 ჯგუფი: 4 საგანი'}));expect(screen.getByRole('status').textContent).toContain('8');});
 it('shows zero and one as real groups',()=>{render(<Grade3ScheduleLab tool={{tool:'g3-schedule-lab',mode:'zero-one'}}/>);expect(screen.getByRole('status').textContent).toContain('4 × 0 = 0');fireEvent.click(screen.getByRole('button',{name:'თითო ჯგუფში 1'}));expect(screen.getByRole('status').textContent).toContain('4 × 1 = 4');});
 it('offers row-and-column feedback and retries in tables',()=>{render(<Grade3ScheduleLab tool={{tool:'g3-schedule-lab',mode:'multiply-table'}}/>);const cell=screen.getByLabelText('3 × 4');fireEvent.change(cell,{target:{value:'10'}});expect(cell.getAttribute('aria-invalid')).toBe('true');expect(screen.getByRole('status').textContent).toContain('3-ის მწკრივი');fireEvent.change(cell,{target:{value:'12'}});expect(cell.getAttribute('aria-invalid')).toBe('false');});
 it('highlights the selected row and column after a wrong table-check answer',()=>{render(<Grade3ScheduleLab tool={{tool:'g3-schedule-lab',mode:'table-error'}}/>);fireEvent.click(screen.getByRole('button',{name:'3 × 4: 12'}));expect(screen.getByRole('status').textContent).toContain('4-ის სვეტი');fireEvent.click(screen.getByRole('button',{name:'3 × 5: 20'}));expect(screen.getByRole('status').textContent).toContain('15');});
});
