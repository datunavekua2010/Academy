// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App';
import { Grade4Diagnostic } from '../src/learning-path/Grade4Diagnostic';
import { Grade1Diagnostic } from '../src/learning-path/Grade1Diagnostic';
import { GRADE4_ITEMS, grade4Ratios, orderGrade4Topics } from '../src/learning-path/grade4-test';
import { scorePlacement } from '../src/learning-path/placement';
import { getGrade } from '../src/practice/curriculum';
beforeEach(() => { sessionStorage.clear(); window.location.hash = ''; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); sessionStorage.clear(); window.location.hash = ''; });

const KEY = 'axiom.preview.grade4.diagnostic.v1';

it('has 25 fixed items with four unique choices and verified keys', () => {
  expect(GRADE4_ITEMS).toHaveLength(25);
  for (const [index, item] of GRADE4_ITEMS.entries()) {
    expect(item.id).toBe(index + 1);
    expect(new Set(item.options).size).toBe(4);
    expect(item.options[item.answer]).toBeTruthy();
  }
  const answerOf = (id: number) => GRADE4_ITEMS[id - 1].options[GRADE4_ITEMS[id - 1].answer];
  expect(answerOf(1)).toBe('60 000');
  expect(answerOf(2)).toBe('33 743');
  expect(answerOf(3)).toBe('31 325');
  expect(answerOf(4)).toBe('48 460');
  expect(answerOf(6)).toBe('9 022');
  expect(answerOf(7)).toBe('567');
  expect(answerOf(8)).toBe('6 860');
  expect(answerOf(9)).toBe('52');
  expect(answerOf(10)).toBe('71');
  expect(answerOf(13)).toBe('0.35');
  expect(answerOf(17)).toBe('256 სმ²');
  expect(answerOf(21)).toBe('1 149');
  expect(answerOf(22)).toBe('51');
  expect(answerOf(23)).toBe('227.5 კმ');
  expect(answerOf(25)).toBe('27');
});

it('spreads the correct answers across all four option positions', () => {
  const counts = [0, 0, 0, 0];
  for (const item of GRADE4_ITEMS) counts[item.answer]++;
  expect(counts.every((count) => count >= 3)).toBe(true);
  expect(counts.reduce((sum, count) => sum + count, 0)).toBe(25);
});

it('scores 4 points per item without accepting incomplete answer sets', () => {
  const perfect = GRADE4_ITEMS.map((item) => item.answer);
  expect(scorePlacement(GRADE4_ITEMS, perfect).points).toBe(100);
  expect(scorePlacement(GRADE4_ITEMS, Array(25).fill(4)).points).toBe(0);
  expect(() => scorePlacement(GRADE4_ITEMS, perfect.slice(1))).toThrow();
});

it('orders weakest sections first, strongest last, and keeps curriculum order when all are strong', () => {
  const topics = getGrade(4).topics;
  const perfect = GRADE4_ITEMS.map((item) => item.answer);
  expect(Object.values(grade4Ratios(perfect)).every((value) => value === 1)).toBe(true);
  expect(orderGrade4Topics(topics, perfect).map((topic) => topic.id)).toEqual(topics.map((topic) => topic.id));

  // Miss every numbers item: place value must open the path.
  const weak = [...perfect];
  for (const [index, item] of GRADE4_ITEMS.entries()) {
    if (item.section === 'numbers') weak[index] = item.answer === 0 ? 1 : 0;
  }
  const ranked = orderGrade4Topics(topics, weak).map((topic) => topic.id);
  expect(ranked[0]).toBe('g4-ricxvebi-sistemebi');
  // Topics with no items follow in curriculum order, ahead of the perfect sections.
  expect(ranked.slice(1, 4)).toEqual(['g4-monacemta-analizi', 'g4-finansuri-tsigniereba-fuli', 'g4-albatoba']);
  for (const id of ['g4-algebra', 'g4-tsiladebi', 'g4-atwiladebi', 'g4-gazomva', 'g4-geometria']) {
    expect(ranked.indexOf(id)).toBeGreaterThan(2);
  }
  expect(ranked.at(-1)).toBe('g4-kanonzomierebebi');
});


it('asks 25 questions, then the two preference questions, and never displays results', () => {
  render(<Grade4Diagnostic preview />);
  fireEvent.click(screen.getByRole('button', { name: 'დაწყება' }));
  for (const item of GRADE4_ITEMS) {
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

it('keeps each grade preview storage separate', () => {
  expect(KEY).not.toBe('axiom.preview.grade1.diagnostic.v1');
  expect(KEY).not.toBe('axiom.preview.grade2.diagnostic.v1');
  expect(KEY).not.toBe('axiom.preview.grade3.diagnostic.v1');
  sessionStorage.setItem('axiom.preview.grade1.diagnostic.v1', JSON.stringify(['x']));
  render(<Grade4Diagnostic preview />);
  expect(screen.getByRole('button', { name: 'დაწყება' })).toBeTruthy();
});

it('does not pretend account purchase or server persistence exists', () => {
  render(<Grade4Diagnostic preview={false} />);
  expect(screen.getByText(/ანგარიშით საწყისი შეფასება ამჟამად მიუწვდომელია/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'დაწყება' })).toBeNull();
});

it('uses the same shared preview UI for both grades without sharing state', () => {
  const { unmount } = render(<Grade1Diagnostic preview />);
  expect(screen.getByRole('heading', { name: 'პირველი კლასის საწყისი შეფასება' })).toBeTruthy();
  unmount();
  render(<Grade4Diagnostic preview />);
  expect(screen.getByRole('heading', { name: 'მეოთხე კლასის საწყისი შეფასება' })).toBeTruthy();
});

it('offers the Grade 4 preview and parent registration from the landing page', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'სადიაგნოსტიკო ტესტი' }));
  const group = screen.getByRole('group', { name: 'ბავშვის კლასი' });
  fireEvent.click(within(group).getByRole('radio', { name: 'IV კლასი' }));
  expect(screen.getByText(/მეოთხე კლასის შეფასების სანიმუშო ვერსია მზადაა/)).toBeTruthy();
  expect(screen.getByRole('link', { name: /მშობლის რეგისტრაცია/ }).getAttribute('href')).toBe('#/account/register/parent');
  fireEvent.click(within(group).getByRole('radio', { name: 'V კლასი' }));
  expect(screen.getByText('ამ კლასის საწყისი შეფასება ჯერ არ არის ხელმისაწვდომი.')).toBeTruthy();
  expect(screen.queryByRole('link', { name: /მშობლის რეგისტრაცია/ })).toBeNull();
});
