// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { StudentApp } from '../src/student/StudentApp';
import { allLessonEntries, getLessonEntry, topicsForGrade } from '../src/lessons/catalog';
import { LESSON_CONTENT } from '../src/lessons/content';
import { markCompleted, markStarted, resetProgressCache, setLessonProgressOwner } from '../src/lessons/progress';
import { gradeFromLabel, gradeLibraryHref, parseLessonsRoute, ROMAN } from '../src/lessons/routes';
import type { GradeNumber } from '../src/lessons/types';
const grades:GradeNumber[]=[1,2,3,4,5,6,7,8,9];
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='#/student/lessons';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';});
describe('lessons are organized by their assigned grade',()=>{
 it('has one stable catalog placement per playable lesson, with consistent grade and unit IDs',()=>{
  const seen=new Set<string>();for(const grade of grades)for(const topic of topicsForGrade(grade)){expect(topic.grade).toBe(grade);for(const unit of topic.units){expect(unit.grade).toBe(grade);expect(unit.id.startsWith(`g${grade}-`)).toBe(true);for(const lesson of unit.lessons){expect(lesson.grade).toBe(grade);expect(lesson.id.startsWith(`${unit.id}-l`)).toBe(true);expect(lesson.unitId).toBe(unit.id);if(!lesson.planned)expect(LESSON_CONTENT[lesson.id]?.id).toBe(lesson.id);expect(getLessonEntry(lesson.id)).toEqual(lesson);expect(seen.has(lesson.id),lesson.id).toBe(false);seen.add(lesson.id);}}}expect(seen.size).toBe(allLessonEntries().length);
 });
 it('shows only the selected grade’s units, and every unit remains reachable',()=>{
  const {container}=render(<StudentApp/>);const library=()=>container.querySelector('.lib') as HTMLElement;const tabs=()=>within(library()).getByRole('group',{name:'კლასის არჩევა'});
  expect(within(tabs()).getByRole('button',{name:'V კლასი'}).getAttribute('aria-pressed')).toBe('true');
  for(const grade of grades){fireEvent.click(within(tabs()).getByRole('button',{name:`${ROMAN[grade]} კლასი`}));expect(within(tabs()).getByRole('button',{name:`${ROMAN[grade]} კლასი`}).getAttribute('aria-pressed')).toBe('true');const links=Array.from(library().querySelectorAll('a[href*="/student/lessons/g"]'));const expected=topicsForGrade(grade).flatMap(t=>t.units).map(u=>`#/student/lessons/${u.id}`);expect(links.map(l=>l.getAttribute('href'))).toEqual(expected);expect(links.every(l=>l.getAttribute('href')!.startsWith(`#/student/lessons/g${grade}-`))).toBe(true);}
 });
 it('limits continue shortcuts to started lessons in the selected grade and retains progress',()=>{
  const g1=topicsForGrade(1)[0]!.units[0]!.lessons[0]!,g6=topicsForGrade(6)[0]!.units[0]!.lessons[0]!,g6done=topicsForGrade(6)[0]!.units[0]!.lessons[1]!;markStarted(g1.id);markStarted(g6.id);markCompleted(g6done.id,3,3);const {container}=render(<StudentApp/>);const lib=container.querySelector('.lib') as HTMLElement;const tabs=within(lib).getByRole('group',{name:'კლასის არჩევა'});
  expect(lib.querySelector('.lib-ready')).toBeNull();fireEvent.click(within(tabs).getByRole('button',{name:'VI კლასი'}));let ready=within(lib).getByRole('region',{name:'VI კლასის დაწყებული გაკვეთილები'});expect(within(ready).getAllByRole('link').map(l=>l.getAttribute('href'))).toEqual([`#/student/lessons/${g6.id}`]);expect(lib.textContent).toContain('1 /');fireEvent.click(within(tabs).getByRole('button',{name:'I კლასი'}));ready=within(lib).getByRole('region',{name:'I კლასის დაწყებული გაკვეთილები'});expect(within(ready).getAllByRole('link').map(l=>l.getAttribute('href'))).toEqual([`#/student/lessons/${g1.id}`]);
 });
 it('restores the selected grade from a unit back link and supports deep links',async()=>{
  window.location.hash='#/student/lessons/grade/6';const unit=topicsForGrade(6)[0]!.units[0]!;render(<StudentApp/>);expect(screen.getByRole('button',{name:'VI კლასი'}).getAttribute('aria-pressed')).toBe('true');const link=document.querySelector(`a[href="#/student/lessons/${unit.id}"]`)!;fireEvent.click(link);await waitFor(()=>expect(screen.getByRole('heading',{name:`${unit.code}. ${unit.title}`})).toBeTruthy());const back=document.querySelector('a.back-link') as HTMLAnchorElement;expect(back.getAttribute('href')).toBe('#/student/lessons/grade/6');fireEvent.click(back);await waitFor(()=>expect(screen.getByRole('button',{name:'VI კლასი'}).getAttribute('aria-pressed')).toBe('true'));
 });
 it('places the Grade 4 time lessons under the authored time unit, not the colliding legacy geometry unit',()=>{
  const entry=getLessonEntry('g4-u12-l1')!;expect(entry.grade).toBe(4);expect(entry.topicTitle).toBe('დრო');expect(entry.unitTitle).toBe('დროის ამოცანები');expect(entry.title).toBe('დროის მიმდევრობა და გასული დრო');window.location.hash='#/student/lessons/g4-u12';render(<StudentApp/>);expect(screen.getByRole('heading',{name:'U12. დროის ამოცანები'})).toBeTruthy();expect(screen.getByRole('heading',{name:'დროის მიმდევრობა და გასული დრო'})).toBeTruthy();expect(screen.queryByText('Identifying Lines, Rays, and Line Segments')).toBeNull();
 });
 it('recognizes both current numeric and legacy Roman student grade labels',()=>{for(const grade of grades){expect(gradeFromLabel(`${grade} კლასი`)).toBe(grade);expect(gradeFromLabel(`${ROMAN[grade]} კლასი`)).toBe(grade);}expect(gradeFromLabel(undefined)).toBe(5);expect(gradeFromLabel('8 კლასი')).toBe(8);});
 it('validates grade library routes without changing lesson URLs',()=>{for(const grade of grades)expect(parseLessonsRoute(gradeLibraryHref(grade).replace('/student/lessons/',''))).toEqual({page:'library',grade});expect(parseLessonsRoute('grade/8')).toEqual({page:'library',grade:8});expect(parseLessonsRoute('grade/9')).toEqual({page:'library',grade:9});expect(parseLessonsRoute('g9-u01')).toEqual({page:'unit',unitId:'g9-u01'});expect(parseLessonsRoute('g9-u01-l1')).toEqual({page:'lesson',lessonId:'g9-u01-l1'});const lesson=allLessonEntries()[0]!;expect(parseLessonsRoute(lesson.id)).toEqual({page:'lesson',lessonId:lesson.id});});
});
