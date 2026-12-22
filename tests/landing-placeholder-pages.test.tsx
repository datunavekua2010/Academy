// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../src/App';

beforeEach(() => { window.location.hash = ''; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); window.location.hash = ''; });

it('links the two widget calls to action to their separate placeholder pages', () => {
  render(<App />);
  expect(screen.getByRole('link', { name: /ათვისების შეფასებები/ }).getAttribute('href')).toBe('#/mastery-assessments');
  expect(screen.getByRole('link', { name: 'სცადე' }).getAttribute('href')).toBe('#/try-it-out');
});

it('links the lesson catalog and exercises directly from the hero', () => {
  render(<App />);
  for (const link of screen.getAllByRole('link', { name: 'გაკვეთილების კატალოგი' })) expect(link.getAttribute('href')).toBe('#/preview/student/lessons');
  for (const link of screen.getAllByRole('link', { name: 'სავარჯიშოები' })) expect(link.getAttribute('href')).toBe('#/preview/student/practice');
});

it('renders the mastery assessments placeholder page', async () => {
  window.location.hash = '#/mastery-assessments';
  render(<App />);
  expect(await screen.findByRole('heading', { level: 1, name: 'ათვისების შეფასებები' })).toBeTruthy();
  expect(screen.getByRole('link', { name: /მთავარ გვერდზე/ }).getAttribute('href')).toBe('#home');
});

it('renders the try-it-out placeholder page', async () => {
  window.location.hash = '#/try-it-out';
  render(<App />);
  expect(await screen.findByRole('heading', { level: 1, name: 'სცადე' })).toBeTruthy();
  expect(document.title).toContain('სცადე');
  fireEvent(window, new HashChangeEvent('hashchange'));
});
