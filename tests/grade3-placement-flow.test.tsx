// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App';
import { Grade3Diagnostic } from '../src/learning-path/Grade3Diagnostic';
import { Grade1Diagnostic } from '../src/learning-path/Grade1Diagnostic';
import { GRADE3_ITEMS, grade3Ratios, orderGrade3Topics } from '../src/learning-path/grade3-test';
import { scorePlacement } from '../src/learning-path/placement';
import { getGrade } from '../src/practice/curriculum';
beforeEach(() => { sessionStorage.clear(); window.location.hash = ''; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); sessionStorage.clear(); window.location.hash = ''; });

const KEY = 'axiom.preview.grade3.diagnostic.v1';

it('has 25 fixed items with four unique choices and verified keys', () => {
  expect(GRADE3_ITEMS).toHaveLength(25);
  for (const [index, item] of GRADE3_ITEMS.entries()) {
    expect(item.id).toBe(index + 1);
    expect(new Set(item.options).size).toBe(4);
    expect(item.options[item.answer]).toBeTruthy();
  }
  const answerOf = (id: number) => GRADE3_ITEMS[id - 1].options[GRADE3_ITEMS[id - 1].answer];
  expect(answerOf(1)).toBe('700');
  expect(answerOf(2)).toBe('4 921');
  expect(answerOf(4)).toBe('6 308');
  expect(answerOf(6)).toBe('4 744');
  expect(answerOf(7)).toBe('2 235');
  expect(answerOf(10)).toBe('3 743');
  expect(answerOf(15)).toBe('12');
  expect(answerOf(16)).toBe('5/8');
  expect(answerOf(19)).toBe('16:20');
  expect(answerOf(21)).toBe('1 165');
  expect(answerOf(22)).toBe('426');
  expect(answerOf(23)).toBe('3');
  expect(answerOf(25)).toBe('33');
});

it('spreads the correct answers across all four option positions', () => {
  const counts = [0, 0, 0, 0];
  for (const item of GRADE3_ITEMS) counts[item.answer]++;
  expect(counts.every((count) => count >= 3)).toBe(true);
  expect(counts.reduce((sum, count) => sum + count, 0)).toBe(25);
});

it('scores 4 points per item without accepting incomplete answer sets', () => {
  const perfect = GRADE3_ITEMS.map((item) => item.answer);
  expect(scorePlacement(GRADE3_ITEMS, perfect).points).toBe(100);
  expect(scorePlacement(GRADE3_ITEMS, Array(25).fill(4)).points).toBe(0);
  expect(() => scorePlacement(GRADE3_ITEMS, perfect.slice(1))).toThrow();
});

it('orders weakest sections first, strongest last, and keeps curriculum order when all are strong', () => {
  const topics = getGrade(3).topics;
  const perfect = GRADE3_ITEMS.map((item) => item.answer);
  const ratios = grade3Ratios(perfect);
  expect(Object.values(ratios).every((value) => value === 1)).toBe(true);
  expect(orderGrade3Topics(topics, perfect).map((topic) => topic.id)).toEqual(topics.map((topic) => topic.id));

  // Miss every numbers item: those four topics must open the path.
  const weak = [...perfect];
  for (const [index, item] of GRADE3_ITEMS.entries()) {
    if (item.section === 'numbers') weak[index] = weak[index] === 4 ? 0 : 4;
  }
  const ranked = orderGrade3Topics(topics, weak).map((topic) => topic.id);
  expect(ranked.slice(0, 4).every((id) => ['g3-ricxvebi100', 'g3-tvla-mimdevrobebi', 'g3-damrgvaleba', 'g3-raodenobis-shedareba'].includes(id))).toBe(true);
  // Fractions are perfect and keep normal order last; topics without items sit in the middle bucket.
  expect(ranked.at(-1)).toBe('g3-wiladebi-shesavali');
  // Topics without items keep their relative curriculum order between weak and strong.
  expect(ranked.indexOf('g3-monacemebi-albatoba')).toBeLessThan(ranked.indexOf('g3-gazomva-geometria'));
});

it('asks 25 questions, then the two preference questions, and never displays results', () => {
  render(<Grade3Diagnostic preview />);
  fireEvent.click(screen.getByRole('button', { name: 'დაწყება' }));
  for (const item of GRADE3_ITEMS) {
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
  sessionStorage.setItem('axiom.preview.grade1.diagnostic.v1', JSON.stringify(['x']));
  render(<Grade3Diagnostic preview />);
  expect(screen.getByRole('button', { name: 'დაწყება' })).toBeTruthy();
});

it('does not pretend account purchase or server persistence exists', () => {
  render(<Grade3Diagnostic preview={false} />);
  expect(screen.getByText(/ანგარიშით საწყისი შეფასება ამჟამად მიუწვდომელია/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'დაწყება' })).toBeNull();
});

it('uses the same shared preview UI for both grades without sharing state', () => {
  const { unmount } = render(<Grade1Diagnostic preview />);
  expect(screen.getByRole('heading', { name: 'პირველი კლასის საწყისი შეფასება' })).toBeTruthy();
  unmount();
  render(<Grade3Diagnostic preview />);
  expect(screen.getByRole('heading', { name: 'მესამე კლასის საწყისი შეფასება' })).toBeTruthy();
});

it('offers the Grade 3 preview and parent registration from the landing page', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'სადიაგნოსტიკო ტესტი' }));
  const group = screen.getByRole('group', { name: 'ბავშვის კლასი' });
  fireEvent.click(within(group).getByRole('radio', { name: 'III კლასი' }));
  expect(screen.getByText(/მესამე კლასის შეფასების სანიმუშო ვერსია მზადაა/)).toBeTruthy();
  expect(screen.getByRole('link', { name: /მშობლის რეგისტრაცია/ }).getAttribute('href')).toBe('#/account/register/parent');
  fireEvent.click(within(group).getByRole('radio', { name: 'V კლასი' }));
  expect(screen.getByText('ამ კლასის საწყისი შეფასება ჯერ არ არის ხელმისაწვდომი.')).toBeTruthy();
  expect(screen.queryByRole('link', { name: /მშობლის რეგისტრაცია/ })).toBeNull();
});
