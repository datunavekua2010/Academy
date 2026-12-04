// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { StudentApp } from '../src/student/StudentApp';
import { lessonFollowups } from '../src/lessons/followups';

afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

it('keeps saved post-lesson practice reachable inside the homework section', async () => {
  localStorage.clear();
  window.scrollTo = vi.fn();
  await lessonFollowups(null, true, 'g1-u01-l1@grade1-foundations-v1:position');
  window.location.hash = '#/preview/student/homework';
  render(<StudentApp previewOnly />);
  expect(await screen.findByRole('heading', { name: 'გაკვეთილის შემდეგ სავარჯიშოები' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'ვარჯიში' })).toBeTruthy();
});
