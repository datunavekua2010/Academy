// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { filterCatalog } from '../src/practice/catalogView';
import type { Assignment, SubtopicProgress } from '../src/practice/store';
import type { Topic } from '../src/practice/types';
import { StudentApp } from '../src/student/StudentApp';

const progress = (attempts: number, completed = false): SubtopicProgress => ({attempts, completed, bestScore:0, lastScore:null, correct:0, incorrect:0, lastAttemptAt:null});
const topics: Topic[] = [{ id:'t', title:'რიცხვები', summary:'რიცხვები', emoji:'', tone:'blue', units:[{id:'u', code:'U1', title:'თვლა', subtopics:[
  {id:'a', title:'პირველი', summary:''}, {id:'b', title:'მეორე', summary:''}, {id:'c', title:'მესამე', summary:''}, {id:'d', title:'მომავალი', summary:''},
]}]}];
const getProgress = (ref: {subtopicId:string}) => ref.subtopicId === 'b' ? progress(1) : ref.subtopicId === 'c' ? progress(1,true) : progress(0);
const playable = (ref: {subtopicId:string}) => ref.subtopicId !== 'd';
const assignments: Assignment[] = [{id:'hw',key:'k',ref:{grade:1,topicId:'t',subtopicId:'a'},assignedAt:'2026-01-01',dueAt:'2026-01-08',assignedBy:'teacher'}];

describe('catalog presentation filters', () => {
  it('filters real subtopics without mutating the curriculum or inventing mastery', () => {
    const select = (query: string, filter: Parameters<typeof filterCatalog>[3]) => filterCatalog(topics,1,query,filter,getProgress,playable,assignments);
    expect(select('მეორე','all')[0].units[0].subtopics.map(item=>item.id)).toEqual(['b']);
    expect(select('რიცხვები','all')[0].units[0].subtopics).toHaveLength(4);
    expect(select('','not-started')[0].units[0].subtopics.map(item=>item.id)).toEqual(['a']);
    expect(select('','in-progress')[0].units[0].subtopics.map(item=>item.id)).toEqual(['b']);
    expect(select('','completed')[0].units[0].subtopics.map(item=>item.id)).toEqual(['c']);
    expect(select('','homework')[0].units[0].subtopics.map(item=>item.id)).toEqual(['a']);
    expect(select('არარსებული','all')).toEqual([]);
    expect(topics[0].units[0].subtopics).toHaveLength(4);
  });
});

beforeEach(()=>{ localStorage.clear(); window.location.hash='#/student/practice'; window.scrollTo=vi.fn(); });
afterEach(()=>{ cleanup(); localStorage.clear(); window.location.hash=''; });
it('searches within the existing Grade 8 curriculum and resets the empty state', () => {
  render(<StudentApp />);
  fireEvent.click(screen.getByRole('tab',{name:'VIIIკლასი'}));
  expect(document.querySelector('.practice-page')?.getAttribute('data-grade-band')).toBe('older');
  const search=screen.getByRole('searchbox',{name:'თემის ან ქვეთემის ძიება'});
  fireEvent.change(search,{target:{value:'პერიოდული ათწილადები'}});
  fireEvent.click(screen.getByRole('button',{name:/ნამდვილი რიცხვები.*1 ქვეთემა/}));
  fireEvent.click(screen.getByRole('button',{name:/U01.*ნამდვილი რიცხვები/}));
  const row=screen.getByRole('heading',{name:'პერიოდული ათწილადები'}).closest('article')!;
  expect(within(row).getByRole('button',{name:/ვარჯიშის დაწყება/})).toBeTruthy();
  fireEvent.change(search,{target:{value:'ვერაფერი'}});
  expect(screen.getByText(/ამ ძიებით თემა ვერ მოიძებნა/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'ფილტრების გასუფთავება'}));
  expect((search as HTMLInputElement).value).toBe('');
  expect(screen.getByRole('tab',{name:'VIIIკლასი'}).getAttribute('aria-selected')).toBe('true');
});

it('supports keyboard grade selection without changing curriculum routing', () => {
  render(<StudentApp />);
  const selected = screen.getAllByRole('tab').find(tab => tab.getAttribute('aria-selected') === 'true')!;
  selected.focus();
  fireEvent.keyDown(selected, {key:'End'});
  const eighth = screen.getByRole('tab', {name:'VIIIკლასი'});
  expect(eighth.getAttribute('aria-selected')).toBe('true');
  expect(document.activeElement).toBe(eighth);
  fireEvent.keyDown(eighth, {key:'Home'});
  expect(screen.getByRole('tab', {name:'Iკლასი'}).getAttribute('aria-selected')).toBe('true');
  expect(document.querySelector('.practice-page')?.getAttribute('data-grade-band')).toBe('young');
});

it('brings the new practice session into view and focuses its heading', () => {
  render(<StudentApp />);
  const topic = screen.getAllByRole('button',{name:/ქვეთემა$/})[0];
  fireEvent.click(topic);
  fireEvent.click(screen.getByRole('button',{name:/U01/}));
  const row = document.querySelector('.accordion-unit-panel:not([inert]) .subtopic-row button:not([disabled])') as HTMLButtonElement;
  expect(row).toBeTruthy();
  vi.mocked(window.scrollTo).mockClear();
  fireEvent.click(row);
  expect(window.scrollTo).toHaveBeenCalledWith({top:0,left:0,behavior:'instant'});
  expect(document.activeElement).toBe(document.querySelector('.session-title'));
});
