// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

type FakeClient = {
  rpc: ReturnType<typeof vi.fn>;
  auth: { getSession: ReturnType<typeof vi.fn> };
};
const hoisted = vi.hoisted(() => ({ client: null as FakeClient | null, reply: '' }));
vi.mock('../src/lib/supabase', () => ({
  get supabaseConfiguration() { return { mode: hoisted.client ? 'connected' : 'unconfigured', client: hoisted.client }; },
}));

import { AiTutor, AI_TUTOR_HOMEWORK_TEXT, AI_TUTOR_LOCKED_TEXT, AI_TUTOR_LIMIT_TEXT } from '../src/adaptive/AiTutor';

const enabled = (remaining = 15) => {
  hoisted.client = {
    rpc: vi.fn(async () => ({ data: [{ available: true, daily_limit: 15, used: 0, remaining }], error: null })),
    auth: { getSession: vi.fn(async () => ({ data: { session: { access_token: 'token-1' } }, error: null })) },
  };
  return hoisted.client;
};
const props = { question: '7 + 5 = ?', topic: 'შეკრება', homework: false };

afterEach(() => {
  cleanup();
  hoisted.client = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('AI tutor panel', () => {
  it('stays locked on teacher-assigned homework and does not call the server', () => {
    const client = enabled();
    render(<AiTutor {...props} homework />);
    expect(screen.getByText(AI_TUTOR_HOMEWORK_TEXT)).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByText(/\d+\.\d+/)).toBeNull();
    expect(client.rpc).not.toHaveBeenCalled();
  });

  it('shows a neutral locked note when no plan covers the student', async () => {
    hoisted.client = {
      rpc: vi.fn(async () => ({ data: [{ available: false, daily_limit: 0, used: 0, remaining: 0 }], error: null })),
      auth: { getSession: vi.fn() },
    };
    render(<AiTutor {...props} />);
    await waitFor(() => expect(screen.getByText(AI_TUTOR_LOCKED_TEXT)).toBeTruthy());
    expect(screen.queryByText(/19\.99|24\.99|29\.99|ყიდვა|ფასი/)).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('sends a question for a 24.99 plan student and shows the reply and remaining count', async () => {
    const client = enabled(15);
    hoisted.reply = 'დაყავი 5 ორ ნაწილად.';
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => new Response(JSON.stringify({ reply: hoisted.reply, remaining: 14 }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    render(<AiTutor {...props} />);
    await waitFor(() => expect(screen.getByText(/15/)).toBeTruthy());
    fireEvent.change(screen.getByLabelText('შენი კითხვა AI დამხმარეს'), { target: { value: 'როგორ დავიწყო?' } });
    fireEvent.click(screen.getByText('გაგზავნა'));
    await waitFor(() => expect(screen.getByText(hoisted.reply)).toBeTruthy());
    expect(screen.getByText(/14/)).toBeTruthy();
    expect(client.auth.getSession).toHaveBeenCalled();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/ai-tutor/ask');
    expect(init!.credentials).toBe('same-origin');
    expect((init!.headers as Record<string, string>).authorization).toBe('Bearer token-1');
    const body = JSON.parse(String(init!.body));
    expect(body).toEqual({ question: '7 + 5 = ?', topic: 'შეკრება', message: 'როგორ დავიწყო?' });
    expect(String(init!.body)).not.toMatch(/participant|account|student_id/);
  });

  it('shows the limit message when the server answers 429', async () => {
    enabled(1);
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'limit', remaining: 0 }), { status: 429 })));
    render(<AiTutor {...props} />);
    await waitFor(() => expect(screen.getByText(/1/)).toBeTruthy());
    fireEvent.change(screen.getByLabelText('შენი კითხვა AI დამხმარეს'), { target: { value: 'კითხვა' } });
    fireEvent.click(screen.getByText('გაგზავნა'));
    await waitFor(() => expect(screen.getAllByText(AI_TUTOR_LIMIT_TEXT).length).toBeGreaterThan(0));
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});
