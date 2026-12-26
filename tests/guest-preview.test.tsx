// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LEARN_STORAGE_KEY, resetProgressCache } from '../src/lessons/progress';

// Exercise connected session transitions, not the temporary test account.
vi.mock('../src/student/accountMode', () => ({ TEST_ACCOUNT_MODE: false, ACCOUNT_MODE: 'connected', TEST_ACCOUNT_ID: 'axiom-test-preview-v1' }));
const auth = vi.hoisted(() => ({ callback: null as null | ((event: string, session: unknown) => void), profile: true, from: vi.fn() }));
vi.mock('../src/lib/supabase', () => ({ supabaseConfiguration: { mode: 'connected', client: {
  auth: {
    onAuthStateChange: (callback: typeof auth.callback) => { auth.callback = callback; return { data: { subscription: { unsubscribe: vi.fn() } } }; },
    signOut: async () => { auth.callback?.('SIGNED_OUT', null); return { error: null }; },
  },
  from: (table: string) => {
    auth.from(table);
    const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ error: null, data: table === 'profiles' ? (auth.profile ? { display_name: 'Test Student', first_name: 'Test' } : null) : table === 'user_roles' ? { role: 'student' } : { grade: 1 } }) };
    return query;
  },
} } }));
vi.mock('../src/practice/supabaseStore', () => ({ loadStudentPractice: vi.fn(async () => ({ attempts: [], assignments: [] })), saveStudentAttempt: vi.fn() }));
import { StudentApp } from '../src/student/StudentApp';

async function openGuest(hash: string) {
  window.location.hash = hash;
  const utils = render(<StudentApp />);
  act(() => auth.callback?.('INITIAL_SESSION', null));
  await waitFor(() => expect(screen.queryByRole('status', { name: 'იტვირთება…' })).toBeNull());
  return utils;
}

beforeEach(() => {
  window.localStorage.clear();
  resetProgressCache();
  auth.callback = null;
  auth.profile = true;
  auth.from.mockClear();
  window.scrollTo = vi.fn();
});
afterEach(() => { cleanup(); window.localStorage.clear(); resetProgressCache(); window.location.hash = ''; document.body.style.overflow = ''; });

describe('public guest previews', () => {
  it('offers browsing from sign-in while keeping profile and progress private', async () => {
    await openGuest('#/student');
    expect(screen.getByRole('link', { name: 'სავარჯიშოები' }).getAttribute('href')).toBe('#/student/practice');
    expect(screen.getByRole('link', { name: 'გაკვეთილები' }).getAttribute('href')).toBe('#/student/lessons');
    cleanup();
    await openGuest('#/student/progress');
    expect(screen.getByText(/შედი ელფოსტითა და პაროლით/)).toBeTruthy();
    expect(screen.queryByLabelText('პაროლი')).toBeNull();
    expect(screen.queryByText('ჩემი პროგრესი', { selector: 'h1' })).toBeNull();
    expect(auth.from).not.toHaveBeenCalled();
  });

  it('opens exercises, answers choices, and moves to the next question without saving to an account', async () => {
    const oldDemo = JSON.stringify({ version: 1, attempts: [{ id: 'old-demo' }] });
    window.localStorage.setItem('axiom-academy.practice.v1', oldDemo);
    const oldDraft = '{"old":"draft"}';
    window.localStorage.setItem('axiom-academy.practice.draft.v1', oldDraft);
    const { container } = await openGuest('#/student/practice');
    expect(screen.getByText(/სტუმრად ხარ: სავარჯიშოების გაკეთება შეგიძლია/)).toBeTruthy();
    expect(screen.queryByText('📌 მასწავლებლის მიერ მინიჭებული')).toBeNull();
    fireEvent.click(container.querySelector('.accordion-topic-trigger')!);
    fireEvent.click(container.querySelector('.accordion-unit-trigger')!);
    const start = await screen.findAllByRole('button', { name: /ვარჯიშის დაწყება/ });
    fireEvent.click(start[0]);
    const group = await screen.findByRole('group', { name: 'პასუხის ვარიანტები' });
    const option = within(group).getAllByRole('button')[0];
    fireEvent.click(option);
    expect(option.getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('.answer-feedback')).not.toBeNull();
    expect(screen.queryByText(/ანგარიშში არ ხარ შესული/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /შემდეგი კითხვა/ }));
    expect(screen.getByText('კითხვა #2')).toBeTruthy();
    expect(window.localStorage.getItem('axiom-academy.practice.v1')).toBe(oldDemo);
    expect(window.localStorage.getItem('axiom-academy.practice.draft.v1')).toBe(oldDraft);
    expect(auth.from).not.toHaveBeenCalled();
  });

  it('previews a real lesson, answers questions and keeps progress on this device only', async () => {
    await openGuest('#/student/lessons/g1-u18-l2');
    const radio = screen.getAllByRole('radio')[0] as HTMLInputElement;
    fireEvent.click(radio);
    expect(radio.checked).toBe(true);
    expect(screen.queryByText(/ანგარიშში არ ხარ შესული/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'პასუხის შემოწმება' }));
    fireEvent.click(await screen.findByRole('button', { name: 'გაგრძელება' }));
    expect(screen.getByRole('heading',{ name: /ორი მოქმედება/ })).toBeTruthy();
    // Guest progress stays in this browser's local key; nothing is written to an account.
    expect(window.localStorage.getItem(LEARN_STORAGE_KEY)).not.toBeNull();
    expect(window.localStorage.getItem(`${LEARN_STORAGE_KEY}:student-1`)).toBeNull();
    expect(auth.from).not.toHaveBeenCalled();
  });

  it('waits for authentication and changes a signed-in lesson to guest mode on sign-out', async () => {
    window.location.hash = '#/student/lessons/g1-u18-l2';
    render(<StudentApp />);
    expect(screen.queryByText(/სტუმრის რეჟიმი/)).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
    act(() => auth.callback?.('INITIAL_SESSION', { user: { id: 'student-1' } }));
    await screen.findByRole('button', { name: 'მოსწავლის ანგარიშიდან გასვლა' });
    const radio = (await screen.findAllByRole('radio'))[0] as HTMLInputElement;
    fireEvent.click(radio);
    expect(radio.checked).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'მოსწავლის ანგარიშიდან გასვლა' }));
    await screen.findByText(/სტუმრად ხარ: გაკვეთილის გაკეთება შეგიძლია/);
    const guestRadio = screen.getAllByRole('radio')[0] as HTMLInputElement;
    expect(guestRadio.checked).toBe(false);
    fireEvent.click(guestRadio);
    expect(guestRadio.checked).toBe(true);
  });


  it('opens grade-specific exercises without exposing student assignments', async () => {
    await openGuest('#/student/homework/grade/3');
    expect(await screen.findByText(/სტუმრად ხარ: სავარჯიშოების გაკეთება შეგიძლია/)).toBeTruthy();
    expect(screen.queryByText('📌 მასწავლებლის მიერ მინიჭებული')).toBeNull();
    expect(auth.from).not.toHaveBeenCalled();
  });


  it('opens a verified student profile after an auth session arrives', async () => {
    await openGuest('#/student');
    expect(screen.queryByLabelText('პაროლი')).toBeNull();
    act(() => auth.callback?.('SIGNED_IN', { user: { id: 'student-1', email: 'student@example.test' } }));
    expect(await screen.findByRole('heading', { name: /ისწავლე და ივარჯიშე/ })).toBeTruthy();
  });

  it('does not turn a signed-in user with an invalid profile into a guest', async () => {
    auth.profile = false;
    window.location.hash = '#/student/practice';
    render(<StudentApp />);
    act(() => auth.callback?.('SIGNED_IN', { user: { id: 'student-1' } }));
    expect(await screen.findByText(/მოსწავლის პროფილი ვერ ჩაიტვირთა/)).toBeTruthy();
    expect(screen.queryByText(/სტუმრის რეჟიმი/)).toBeNull();
  });
});
