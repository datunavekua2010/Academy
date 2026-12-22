// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App';
import { Grade2Diagnostic } from '../src/learning-path/Grade2Diagnostic';
import { Grade1Diagnostic } from '../src/learning-path/Grade1Diagnostic';
import { GRADE2_ITEMS, grade2Ratios, orderGrade2Topics } from '../src/learning-path/grade2-test';
import { scorePlacement } from '../src/learning-path/placement';
import { getGrade } from '../src/practice/curriculum';
beforeEach(() => { sessionStorage.clear(); window.location.hash = ''; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); sessionStorage.clear(); window.location.hash = ''; });

const KEY = 'axiom.preview.grade2.diagnostic.v1';

it('has 25 fixed items with four unique choices and verified keys', () => {
  expect(GRADE2_ITEMS).toHaveLength(25);
  for (const [index, item] of GRADE2_ITEMS.entries()) {
    expect(item.id).toBe(index + 1);
    expect(new Set(item.options).size).toBe(4);
    expect(item.options[item.answer]).toBeTruthy();
  }
  const answerOf = (id: number) => GRADE2_ITEMS[id - 1].options[GRADE2_ITEMS[id - 1].answer];
  expect(answerOf(1)).toBe('40');
  expect(answerOf(2)).toBe('58');
  expect(answerOf(4)).toBe('26');
  expect(answerOf(9)).toBe('23');
  expect(answerOf(14)).toBe('25');
  expect(answerOf(20)).toBe('ნახევარი');
  expect(answerOf(24)).toBe('16');
  expect(answerOf(25)).toBe('8');
});

it('spreads the correct answers across all four option positions', () => {
  const counts = [0, 0, 0, 0];
  for (const item of GRADE2_ITEMS) counts[item.answer]++;
  expect(counts.every((count) => count >= 3)).toBe(true);
  expect(counts.reduce((sum, count) => sum + count, 0)).toBe(25);
});

it('scores 4 points per item without accepting incomplete answer sets', () => {
  const perfect = GRADE2_ITEMS.map((item) => item.answer);
  expect(scorePlacement(GRADE2_ITEMS, perfect).points).toBe(100);
  expect(scorePlacement(GRADE2_ITEMS, Array(25).fill(4)).points).toBe(0);
  expect(() => scorePlacement(GRADE2_ITEMS, perfect.slice(1))).toThrow();
});

it('orders weakest sections first, strongest last, and keeps curriculum order when all are strong', () => {
  const topics = getGrade(2).topics;
  const perfect = GRADE2_ITEMS.map((item) => item.answer);
  const ratios = grade2Ratios(perfect);
  expect(Object.values(ratios).every((value) => value === 1)).toBe(true);
  expect(orderGrade2Topics(topics, perfect).map((topic) => topic.id)).toEqual(topics.map((topic) => topic.id));

  // Miss every number-sense item: those four topics must open the path.
  const weak = [...perfect];
  for (const [index, item] of GRADE2_ITEMS.entries()) {
    if (item.section === 'numbers') weak[index] = weak[index] === 4 ? 0 : 4;
  }
  const ranked = orderGrade2Topics(topics, weak).map((topic) => topic.id);
  expect(ranked.slice(0, 4).every((id) => ['g2-ricxvebi100', 'g2-datvla-mimdevroba', 'g2-shedareba-dalageba', 'g2-damrgvaleba'].includes(id))).toBe(true);
  // Whole-perfect sections tie and keep curriculum order, so geometry topics come last.
  expect(ranked.at(-1)).toBe('g2-wiladebi');
  // Topics without items keep their relative curriculum order between weak and strong.
  expect(ranked.indexOf('g2-monacemebi-albatoba')).toBeLessThan(ranked.indexOf('g2-kanonzomiereba-logika'));
});

it('asks 25 questions, then the two preference questions, and never displays results', () => {
  render(<Grade2Diagnostic preview />);
  fireEvent.click(screen.getByRole('button', { name: 'დაწყება' }));
  for (const item of GRADE2_ITEMS) {
    const group = screen.getByRole('group');
    expect(within(group).getAllByRole('radio')).toHaveLength(5);
    expect(within(group).getByText(item.prompt)).toBeTruthy();
    fireEvent.click(within(group).getByRole('radio', { name: 'არ ვიცი' }));
    expect(screen.queryByText((text) => /^(სწორია|არასწორია|100 ქულა)/.test(text))).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'შემდეგი' }));
  }
  fireEvent.click(screen.getByRole('radio', { name: 'ახალი თემების აღმოჩენა' }));
  fireEvent.click(screen.getByRole('button', { name: 'შემდეგი' }));
  fireEvent.click(screen.getByRole('radio', { name: 'მათემატიკა' }));
  fireEvent.click(screen.getByRole('button', { name: 'ტესტის დასრულება' }));
  expect(screen.getByText(/შეფასება დასრულებულია/)).toBeTruthy();
  expect(screen.queryByText(/შენი სასწავლო გზა შექმნილია/)).toBeNull();
  expect(screen.queryByRole('list')).toBeNull();
  const stored = sessionStorage.getItem(KEY)!;
  expect(stored).toBe('done');
  expect(stored).not.toContain('არ ვიცი');
});

it('keeps Grade 1 and Grade 2 preview storage separate', () => {
  expect(KEY).not.toBe('axiom.preview.grade1.diagnostic.v1');
  sessionStorage.setItem('axiom.preview.grade1.diagnostic.v1', JSON.stringify(['x']));
  render(<Grade2Diagnostic preview />);
  expect(screen.getByRole('button', { name: 'დაწყება' })).toBeTruthy();
});

it('does not pretend account purchase or server persistence exists', () => {
  render(<Grade2Diagnostic preview={false} />);
  expect(screen.getByText(/ანგარიშით საწყისი შეფასება ამჟამად მიუწვდომელია/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'დაწყება' })).toBeNull();
});

it('uses the same shared preview UI for both grades without sharing state', () => {
  const { unmount } = render(<Grade1Diagnostic preview />);
  expect(screen.getByRole('heading', { name: 'პირველი კლასის საწყისი შეფასება' })).toBeTruthy();
  unmount();
  render(<Grade2Diagnostic preview />);
  expect(screen.getByRole('heading', { name: 'მეორე კლასის საწყისი შეფასება' })).toBeTruthy();
});

it('offers the Grade 2 preview and parent registration from the landing page', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'სადიაგნოსტიკო ტესტი' }));
  const group = screen.getByRole('group', { name: 'ბავშვის კლასი' });
  fireEvent.click(within(group).getByRole('radio', { name: 'II კლასი' }));
  expect(screen.getByText(/მეორე კლასის შეფასების სანიმუშო ვერსია მზადაა/)).toBeTruthy();
  expect(screen.getByRole('link', { name: /მშობლის რეგისტრაცია/ }).getAttribute('href')).toBe('#/account/register/parent');
  fireEvent.click(within(group).getByRole('radio', { name: 'V კლასი' }));
  expect(screen.getByText('ამ კლასის საწყისი შეფასება ჯერ არ არის ხელმისაწვდომი.')).toBeTruthy();
  expect(screen.queryByRole('link', { name: /მშობლის რეგისტრაცია/ })).toBeNull();
});
