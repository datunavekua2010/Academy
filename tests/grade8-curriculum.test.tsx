// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { getGrade, getSubtopic, getTopic } from '../src/practice/curriculum';
import { hasTemplates, generateQuestion } from '../src/practice/generator';
import { romanGrade, } from '../src/practice/format';
import { StudentApp } from '../src/student/StudentApp';

beforeEach(() => { localStorage.clear(); window.location.hash = '#/student/practice'; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

describe('Grade 8 curriculum', () => {
  it('registers 160 subtopics with completed banks and honest placeholders', () => {
    const grade = getGrade(8);
    expect(grade.roman).toBe('VIII');
    expect(romanGrade(8)).toBe('VIII');
    expect(grade.topics).toHaveLength(16);
    const seen = new Set<string>();
    for (const [i, topic] of grade.topics.entries()) {
      const code = `U${String(i+1).padStart(2, '0')}`;
      expect(topic.units).toHaveLength(1);
      expect(topic.units[0].code).toBe(code);
      expect(topic.units[0].subtopics).toHaveLength(10);
      expect(getTopic(8, topic.id)).toBe(topic);
      for (const [j, subtopic] of topic.units[0].subtopics.entries()) {
        expect(subtopic.id).toBe(`${code.toLowerCase()}-${String(j+1).padStart(2, '0')}`);
        const active = true;
        if (active) expect(subtopic.placeholderQuestion).toBeUndefined();
        else expect(subtopic.placeholderQuestion).toContain('ჯერ არ ფასდება');
        expect(getSubtopic(8, topic.id, subtopic.id)).toBe(subtopic);
        const ref = {grade: 8 as const, topicId: topic.id, subtopicId: subtopic.id};
        expect(hasTemplates(ref)).toBe(active);
        if (active) expect(generateQuestion(ref, 1)).not.toBeNull();
        else expect(generateQuestion(ref, 1)).toBeNull();
        seen.add(`${topic.id}/${subtopic.id}`);
      }
    }
    expect(seen.size).toBe(160);
    expect(grade.topics[0].units[0].subtopics[3].title).toBe('პერიოდული ათწილადები');
    expect(grade.topics[10].units[0].subtopics[7].title).toBe('სისტემები და წრფივი ფუნქციები');
    expect(grade.topics[15].units[0].subtopics[9].title).toBe('შერეული გამეორება: სტატისტიკა, ალბათობა და გაზომვა');
  });

  it('allows students to play U01 and keeps other units as placeholders without creating assignments', () => {
    render(<StudentApp />);
    fireEvent.click(screen.getByRole('tab', {name:'VIIIკლასი'}));
    expect(screen.getByText('ამ კლასისთვის დავალება არ არის.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name:/ნამდვილი რიცხვები.*10 ქვეთემა/}));
    fireEvent.click(screen.getByRole('button', {name:/U01.*ნამდვილი რიცხვები/}));
    const title = screen.getByRole('heading', {name:'რაციონალური და მთელი რიცხვები'});
    const row = title.closest('article')!;
    expect(within(row).getByText('5 ტიპის კითხვა')).toBeTruthy();
    fireEvent.click(within(row).getByRole('button',{name:/ვარჯიშის დაწყება/}));
    expect(document.querySelector('.question-prompt')).not.toBeNull();
  });
});

it('starts the authored U03 bank',()=>{
  render(<StudentApp />);fireEvent.click(screen.getByRole('tab',{name:'VIIIკლასი'}));
  fireEvent.click(screen.getByRole('button',{name:/ფესვები და სტანდარტული ჩანაწერი.*10 ქვეთემა/}));
  fireEvent.click(screen.getByRole('button',{name:/U03.*ფესვები და სტანდარტული ჩანაწერი/}));
  const row=screen.getByRole('heading',{name:'სრული კვადრატები'}).closest('article')!;
  expect(within(row).getByText('5 ტიპის კითხვა')).toBeTruthy();fireEvent.click(within(row).getByRole('button',{name:/ვარჯიშის დაწყება/}));expect(document.querySelector('.question-prompt')).not.toBeNull();
});

it('starts the authored U02 bank from its curriculum row',()=>{
  render(<StudentApp />);fireEvent.click(screen.getByRole('tab',{name:'VIIIკლასი'}));
  fireEvent.click(screen.getByRole('button',{name:/ხარისხები და მაჩვენებლები.*10 ქვეთემა/}));
  fireEvent.click(screen.getByRole('button',{name:/U02.*ხარისხები და მაჩვენებლები/}));
  const row=screen.getByRole('heading',{name:'მთელი მაჩვენებლიანი ხარისხები'}).closest('article')!;
  expect(within(row).getByText('5 ტიპის კითხვა')).toBeTruthy();expect(within(row).queryByText(/დროებითი კითხვა/)).toBeNull();
  fireEvent.click(within(row).getByRole('button',{name:/ვარჯიშის დაწყება/}));expect(document.querySelector('.question-prompt')).not.toBeNull();
});

it.each([
  ['ალგებრული გამოსახულებები და მრავალწევრები','U04','ცვლადები და ალგებრული წევრები'],
  ['ალგებრული იგივეობები და დაშლა მამრავლებად','U05','ჯამების ნამრავლი'],
  ['წრფივი განტოლებები','U06','განტოლების არსი'],
  ['უტოლობები','U07','უტოლობის არსი'],
  ['ფარდობები, პროპორციები და პროცენტები','U08','შეფარდების არსი'],
])('starts %s practice from its curriculum row', (title,code,subtopic)=>{
  render(<StudentApp />);fireEvent.click(screen.getByRole('tab',{name:'VIIIკლასი'}));
  const topicButtons=screen.getAllByRole('button',{name:new RegExp(`${title}.*10 ქვეთემა`)});fireEvent.click(topicButtons.find(b=>b.textContent?.startsWith(title)) ?? topicButtons[0]);
  fireEvent.click(screen.getByRole('button',{name:new RegExp(`${code}.*${title}`)}));
  const row=screen.getByRole('heading',{name:subtopic}).closest('article')!;
  expect(within(row).getByText('5 ტიპის კითხვა')).toBeTruthy();expect(within(row).queryByText(/დროებითი კითხვა/)).toBeNull();
  fireEvent.click(within(row).getByRole('button',{name:/ვარჯიშის დაწყება/}));expect(document.querySelector('.question-prompt')).not.toBeNull();
});
