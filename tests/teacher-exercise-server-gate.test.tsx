// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { ExerciseCatalog } from '../src/teacher/ExerciseCatalog';

// 10:00 in Tbilisi: inside the local window, so only the server answer can close the page.
beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); vi.setSystemTime(new Date('2026-03-10T06:00:00Z')); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

const clientWith = (rpc: () => Promise<unknown>) => ({ rpc: vi.fn(rpc) }) as unknown as SupabaseClient;

it('uses the server answer and stays closed while the server says closed', async () => {
  const client = clientWith(async () => ({ data: false, error: null }));
  render(<ExerciseCatalog client={client} />);
  await waitFor(() => expect((client as unknown as { rpc: ReturnType<typeof vi.fn> }).rpc).toHaveBeenCalledWith('teacher_exercises_open'));
  expect(screen.getByRole('heading', { level: 2, name: 'სავარჯიშოები ახლა დაკეტილია' })).toBeTruthy();
  expect(screen.queryByRole('tab')).toBeNull();
});

it('opens the catalog when the server allows it, even if the browser clock is outside the window', async () => {
  vi.setSystemTime(new Date('2026-03-10T10:30:00Z')); // 14:30 Tbilisi
  const client = clientWith(async () => ({ data: true, error: null }));
  render(<ExerciseCatalog client={client} />);
  await waitFor(() => expect(screen.getByRole('heading', { level: 2, name: 'სავარჯიშოები კლასების მიხედვით' })).toBeTruthy());
  expect(screen.getAllByRole('tab')).toHaveLength(9);
});

it('stays closed when the server check fails', async () => {
  const failed = clientWith(async () => ({ data: null, error: { message: 'offline' } }));
  render(<ExerciseCatalog client={failed} />);
  await waitFor(() => expect((failed as unknown as { rpc: ReturnType<typeof vi.fn> }).rpc).toHaveBeenCalled());
  expect(screen.getByRole('heading', { level: 2, name: 'სავარჯიშოები ახლა დაკეტილია' })).toBeTruthy();

  cleanup();
  const thrown = clientWith(async () => { throw new Error('network'); });
  render(<ExerciseCatalog client={thrown} />);
  await waitFor(() => expect((thrown as unknown as { rpc: ReturnType<typeof vi.fn> }).rpc).toHaveBeenCalled());
  expect(screen.getByRole('heading', { level: 2, name: 'სავარჯიშოები ახლა დაკეტილია' })).toBeTruthy();
});
