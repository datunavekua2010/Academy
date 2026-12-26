// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { StudentApp } from '../src/student/StudentApp';

beforeEach(() => { localStorage.clear(); window.location.hash = '#/student'; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

it('shows progress inside the profile section reached from the sidebar', async () => {
  render(<StudentApp />);
  const sidebar = screen.getByRole('navigation', { name: 'მოსწავლის ნავიგაცია' });
  fireEvent.click(within(sidebar).getByRole('link', { name: /ჩემი პროფილი/ }));
  await waitFor(() => expect(window.location.hash).toBe('#/student/profile'));
  expect(await screen.findByRole('heading', { name: 'პირადი ინფორმაცია', level: 1 })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'ნინო ბერიძე' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'ჩემი პროგრესი', level: 3 })).toBeTruthy();
  expect(screen.getByRole('link', { name: /პროგრესის ნახვა/ }).getAttribute('href')).toBe('#/student/progress');
});

it.each([
  ['#/student/progress', 'შედეგები და შემდეგი ნაბიჯი'],
  ['#/student/profile', 'პირადი ინფორმაცია'],
])('keeps the existing protected deep link %s working', (hash, heading) => {
  window.location.hash = hash;
  render(<StudentApp />);
  expect(screen.getByRole('heading', { name: heading, level: 1 })).toBeTruthy();
});
