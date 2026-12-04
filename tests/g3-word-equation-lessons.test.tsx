// @vitest-environment jsdom
import {afterEach,describe,it,expect} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {g3WordEquationLessons} from '../src/lessons/content/g3-word-equation-lessons';
import {Grade3ScheduleLab} from '../src/lessons/exercises/Grade3ScheduleTools';
import {getLessonEntry} from '../src/lessons/catalog';
import {parseLessonsRoute} from '../src/lessons/routes';
import {lessonHomework} from '../src/lessons/foundationSkills';
afterEach(cleanup);
describe('Grade 3 lessons 14 and 15',()=>{
 it('registers both lessons with six teaching screens plus finish and homework',()=>{for(const l of g3WordEquationLessons){expect(getLessonEntry(l.id)).toBeTruthy();expect(parseLessonsRoute(l.id).page).toBe('lesson');expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]);expect(l.activities.filter(a=>a.stage==='check').length).toBeGreaterThanOrEqual(4);expect(lessonHomework(l.id).length).toBeGreaterThan(0);}expect(parseLessonsRoute('g3-u03-l6').page).toBe('lesson');});
 it('keeps the word problem visible while knowns and question are selected',()=>{render(<Grade3ScheduleLab tool={{tool:'g3-schedule-lab',mode:'story-information'}}/>);for(const name of ['245','132','სულ რამდენი წიგნია?'])fireEvent.click(screen.getByRole('button',{name}));expect(screen.getByRole('status').textContent).toContain('ვიცით 245 და 132');expect(screen.getByRole('button',{name:'245'}).getAttribute('aria-pressed')).toBe('true');});
 it('tracks the three equation types separately',()=>{const checks=g3WordEquationLessons[1].activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(new Set(checks.map(a=>'skill' in a?a.skill:null))).toEqual(new Set(['g3UnknownAdd','g3UnknownMinuend','g3UnknownSubtrahend']));});
});
