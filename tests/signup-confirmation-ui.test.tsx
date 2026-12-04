// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SignupConfirmation, SignupForm, type SignupResult } from '../src/account/Signup';

afterEach(() => cleanup());

it('shows the submitted address and practical confirmation steps without promising delivery', async () => {
  let finish!: (value: { data: { session: null }; error: null }) => void;
  const signUp = vi.fn(() => new Promise<{ data: { session: null }; error: null }>(resolve => { finish = resolve; }));
  const client = { auth: { signUp } } as unknown as SupabaseClient;
  render(<SignupForm client={client} appClient={null} />);
  const email = screen.getByLabelText('ელფოსტა');
  fireEvent.change(email, { target: { value: 'adult@example.test' } });
  fireEvent.change(screen.getByLabelText('პაროლი'), { target: { value: 'long-password' } });
  fireEvent.change(screen.getByLabelText('გაიმეორეთ პაროლი'), { target: { value: 'long-password' } });
  fireEvent.click(screen.getByLabelText('ვარ სრულწლოვანი და ამ ანგარიშის მოთხოვნის უფლება მაქვს'));
  fireEvent.click(screen.getByRole('button', { name: 'მოთხოვნის გაგზავნა' }));
  // Editing the field while the request is in flight must not change the shown address.
  await screen.findByText('იტვირთება…');
  fireEvent.change(email, { target: { value: 'other@example.test' } });
  await act(async () => finish({ data: { session: null }, error: null }));
  const notice = await screen.findByRole('status');
  expect(within(notice).getByRole('heading', { name: 'შეამოწმეთ ელფოსტა' })).toBeTruthy();
  expect(within(notice).getByText('adult@example.test')).toBeTruthy();
  expect(notice.textContent).toContain('თუ რეგისტრაციის წერილი გამოგეგზავნათ');
  expect(notice.textContent).toContain('იმავე ბრაუზერსა და მოწყობილობაზე');
  expect(notice.textContent).toContain('სპამის');
  expect(screen.getByRole('link', { name: /ანგარიშში შესვლა/ }).getAttribute('href')).toBe('#/account/login');
  fireEvent.click(screen.getByRole('button', { name: 'რეგისტრაციაზე დაბრუნება' }));
  expect(screen.getByLabelText('ელფოსტა')).toBeTruthy();
  expect((screen.getByLabelText('პაროლი') as HTMLInputElement).value).toBe('');
  expect(signUp).toHaveBeenCalledTimes(1);
});

it('shows checking and verified states with a route to sign in', async () => {
  let finish!: (value: SignupResult) => void;
  const result = new Promise<SignupResult>(resolve => { finish = resolve; });
  render(<SignupConfirmation result={result} />);
  expect(screen.getByRole('heading', { name: 'ვამოწმებთ ბმულს' })).toBeTruthy();
  await act(async () => finish({ ok: true }));
  expect(await screen.findByRole('heading', { name: 'ელფოსტა დადასტურდა' })).toBeTruthy();
  expect(screen.getByRole('status').textContent).toContain('ელფოსტითა და პაროლით');
  expect(screen.getByRole('link', { name: /ანგარიშში შესვლა/ }).getAttribute('href')).toBe('#/account/login');
});

it('explains an invalid or rejected confirmation without claiming success', async () => {
  const { rerender } = render(<SignupConfirmation result={null} />);
  expect(screen.getByRole('alert').textContent).toContain('იმავე ბრაუზერსა და მოწყობილობაზე');
  expect(screen.getByRole('heading', { name: 'ბმული ვერ დადასტურდა' })).toBeTruthy();
  rerender(<SignupConfirmation result={Promise.reject(new Error('invalid'))} />);
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByRole('heading', { name: 'ელფოსტა დადასტურდა' })).toBeNull();
});
