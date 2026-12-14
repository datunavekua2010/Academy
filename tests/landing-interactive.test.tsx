// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../src/App';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('runs the hero sample question with real feedback', () => {
  render(<App />);
  const demo = screen.getByRole('group', { name: 'სანიმუშო სავარჯიშო' });
  expect(within(demo).getByText('რამდენია 6 × 4?')).toBeTruthy();
  fireEvent.click(within(demo).getByRole('button', { name: '20' }));
  expect(within(demo).getByText(/ჯერ არა/)).toBeTruthy();
  fireEvent.click(within(demo).getByRole('button', { name: '24' }));
  expect(within(demo).getByText(/სწორია! 6 × 4 = 24/)).toBeTruthy();
  expect(within(demo).getByRole('button', { name: '24' }).getAttribute('aria-pressed')).toBe('true');
});

it('lets a visitor pick a route stage and reads its note', async () => {
  render(<App />);
  const note = document.querySelector('.al-roller-note') as HTMLElement;
  const stops = Array.from(document.querySelectorAll<HTMLButtonElement>('.al-roller-stop'));
  expect(stops).toHaveLength(5);
  expect(note.textContent).toContain('ეტაპი 1 / 5');
  fireEvent.click(stops[3]);
  await waitFor(() => expect(note.textContent).toContain('ეტაპი 4 / 5'), { timeout: 3000 });
  expect(stops[3].getAttribute('aria-pressed')).toBe('true');
  expect(stops[0].textContent).toContain('✓');
});

it('walks the learning path from grade to practice', () => {
  render(<App />);
  const rows = Array.from(document.querySelectorAll('.al-path-row'));
  expect(rows).toHaveLength(4);
  expect(rows[0].className).toContain('is-done');
  expect(rows[1].className).toContain('is-done');
  expect(rows[2].className).toContain('is-current');
  expect(rows[3].className).toContain('is-next');
  expect(document.querySelector('.al-path-progress i')).toBeTruthy();
});

it('shows the finished route without animation for reduced motion', () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
  render(<App />);
  expect(document.querySelector('.al-roller-flag')).toBeTruthy();
  expect(document.querySelectorAll('.al-roller-stop.is-done')).toHaveLength(5);
});
