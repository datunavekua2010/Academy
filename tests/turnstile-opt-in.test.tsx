// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, renderHook } from '@testing-library/react';

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.resetModules();
});

it('reports disabled with no widgets when VITE_TURNSTILE_REVIEW is unset or "false"', async () => {
  // Unset: the review flag is absent from every env file in this tree.
  expect(import.meta.env.VITE_TURNSTILE_REVIEW).toBeUndefined();
  let mod = await import('../src/account/TurnstileReview');
  let { result } = renderHook(() => mod.useTurnstileReview());
  expect(result.current.enabled).toBe(false);
  expect(result.current.widgets).toBeNull();
  expect(result.current.ready).toBe(true);

  // Explicitly 'false'.
  vi.stubEnv('VITE_TURNSTILE_REVIEW', 'false');
  vi.resetModules();
  mod = await import('../src/account/TurnstileReview');
  ({ result } = renderHook(() => mod.useTurnstileReview()));
  expect(result.current.enabled).toBe(false);
  expect(result.current.widgets).toBeNull();
  expect(result.current.ready).toBe(true);
});
