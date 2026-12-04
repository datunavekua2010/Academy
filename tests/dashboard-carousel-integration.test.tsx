// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { StudentApp } from '../src/student/StudentApp';

beforeEach(() => { localStorage.clear(); window.location.hash = '#/student'; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

it('opens the actual student progress and profile from the bottom bar without leaving the dashboard', () => {
  render(<StudentApp />);
  const pages = screen.getByRole('navigation', { name: 'დაფის გვერდები' });
  fireEvent.click(within(pages).getByRole('button', { name: 'ჩემი პროგრესი' }));
  expect(screen.getByRole('heading', { name: 'შედეგები და შემდეგი ნაბიჯი', level: 2 })).toBeTruthy();
  expect(screen.getByText(/ჯერ არ გაქვს დასრულებული სესია/)).toBeTruthy();
  expect(window.location.hash).toBe('#/student');
  fireEvent.click(within(pages).getByRole('button', { name: 'ჩემი პროფილი' }));
  expect(screen.getByRole('heading', { name: 'პირადი ინფორმაცია', level: 2 })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'ნინო ბერიძე' })).toBeTruthy();
  expect(window.location.hash).toBe('#/student');
});

it.each([
  ['#/student/progress', 'შედეგები და შემდეგი ნაბიჯი'],
  ['#/student/profile', 'პირადი ინფორმაცია'],
])('keeps the existing protected deep link %s working', (hash, heading) => {
  window.location.hash = hash;
  render(<StudentApp />);
  expect(screen.getByRole('heading', { name: heading, level: 1 })).toBeTruthy();
});
