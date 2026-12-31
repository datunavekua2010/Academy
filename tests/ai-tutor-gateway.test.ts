import { describe, expect, it, vi } from 'vitest';
import { createAiTutorGateway, type AiTutorService, type AiTutorUsage } from '../server/ai-tutor-gateway';
import { AI_TUTOR_SYSTEM_PROMPT, openaiTutorReply } from '../server/ai-tutor-worker';

const origin = 'https://axiacad.uk';
const usage = (value: Partial<AiTutorUsage>): AiTutorUsage => ({ allowed: true, remaining: 4, reason: 'ok', ...value });
const ask = (body: unknown = { question: '7 + 5 = ?', topic: 'შეკრება', message: 'როგორ დავიწყო?' }, headers: Record<string, string> = {}) =>
  new Request(`${origin}/api/ai-tutor/ask`, {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json', authorization: 'Bearer session-token', ...headers },
    body: JSON.stringify(body),
  });
const service = (over: Partial<AiTutorService> = {}): AiTutorService => ({
  authenticate: vi.fn(async () => ({ id: 'student-1' })),
  consume: vi.fn(async () => usage({})),
  reply: vi.fn(async () => 'დაყავი 5 ორ ნაწილად: 2 და 3. ჯერ 7-ს დაუმატე 3.'),
  ...over,
});
const make = (s = service()) => createAiTutorGateway({ origin, service: s, trustedNetwork: async () => '203.0.113.1' });

describe('AI tutor gateway', () => {
  it('returns a reply with the remaining count for an allowed plan', async () => {
    const s = service();
    const res = await make(s)(ask());
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ reply: 'დაყავი 5 ორ ნაწილად: 2 და 3. ჯერ 7-ს დაუმატე 3.', remaining: 4 });
    expect(s.consume).toHaveBeenCalledWith('session-token');
  });

  it('refuses an account without the AI tutor plan and does not call the model', async () => {
    const s = service({ consume: vi.fn(async () => usage({ allowed: false, remaining: 0, reason: 'locked' })) });
    const res = await make(s)(ask());
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'locked', remaining: 0 });
    expect(s.reply).not.toHaveBeenCalled();
  });

  it('refuses a student over the daily limit without calling the model', async () => {
    const s = service({ consume: vi.fn(async () => usage({ allowed: false, remaining: 0, reason: 'limit' })) });
    const res = await make(s)(ask());
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'limit', remaining: 0 });
    expect(s.reply).not.toHaveBeenCalled();
  });

  it('returns only a generic error when the model fails and never leaks secrets', async () => {
    const s = service({ reply: vi.fn(async () => { throw new Error('provider key sk-ant-secret failed'); }) });
    const res = await make(s)(ask());
    expect(res.status).toBe(503);
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ error: 'unavailable', remaining: 4 });
    expect(text).not.toContain('sk-ant');
  });

  it('checks origin, method, content type, bearer token and exact fields', async () => {
    expect((await make()(ask(undefined, { origin: 'https://evil.example' }))).status).toBe(403);
    expect((await make()(ask(undefined, { 'content-type': 'text/plain' }))).status).toBe(400);
    expect((await make()(ask(undefined, { authorization: 'Basic abc' }))).status).toBe(401);
    expect((await make(service({ authenticate: vi.fn(async () => null) }))(ask())).status).toBe(401);
    expect((await make()(ask({ question: 'q', topic: 't', message: 'm', account: 'other' }))).status).toBe(400);
    expect((await make()(ask({ question: 'q', topic: 't', message: '   ' }))).status).toBe(400);
    expect((await make()(ask({ question: 'q', topic: 't', message: 'x'.repeat(401) }))).status).toBe(400);
  });

  it('rejects oversized bodies and non-POST requests before the model call', async () => {
    const s = service();
    const big = await make(s)(ask({ question: 'q', topic: 't', message: 'x'.repeat(5000) }));
    expect(big.status).toBe(400);
    const get = await make(s)(new Request(`${origin}/api/ai-tutor/ask`, { method: 'GET', headers: { origin } }));
    expect(get.status).toBe(405);
    expect(s.consume).not.toHaveBeenCalled();
    expect(s.reply).not.toHaveBeenCalled();
  });
});

describe('AI tutor model call', () => {
  it('sends the hint-first Georgian system prompt to OpenAI and reads the reply', async () => {
    const fetcher = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => new Response(JSON.stringify({
      choices: [{ message: { content: ' პირველი ნაბიჯი: დაყავი 5. ' } }],
    }), { status: 200 }));
    const reply = await openaiTutorReply('test-key', 'gpt-5-mini', { question: 'შეკრება', topic: 'თემა', message: 'როგორ?' }, fetcher as unknown as typeof fetch);
    expect(reply).toBe(' პირველი ნაბიჯი: დაყავი 5. ');
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect((init!.headers as Record<string, string>).authorization).toBe('Bearer test-key');
    const body = JSON.parse(String(init!.body));
    expect(body.model).toBe('gpt-5-mini');
    expect(body.max_completion_tokens).toBe(400);
    expect(body.reasoning_effort).toBe('minimal');
    expect(body.messages[0]).toEqual({ role: 'system', content: AI_TUTOR_SYSTEM_PROMPT });
    expect(body.messages[0].content).toContain('მინიშნება');
    expect(body.messages.at(-1).content).not.toContain('student-1');
  });

  it('does not send reasoning_effort to models that reject it', async () => {
    const fetcher = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => new Response(JSON.stringify({
      choices: [{ message: { content: 'პასუხი' } }],
    }), { status: 200 }));
    await openaiTutorReply('k', 'gpt-4o-mini', { question: 'q', topic: 't', message: 'm' }, fetcher as unknown as typeof fetch);
    const body = JSON.parse(String(fetcher.mock.calls[0][1]!.body));
    expect(body.reasoning_effort).toBeUndefined();
  });

  it('throws on a provider error or an empty reply', async () => {
    const failed = vi.fn(async () => new Response('no', { status: 500 }));
    await expect(openaiTutorReply('k', 'm', { question: 'q', topic: 't', message: 'm' }, failed as unknown as typeof fetch)).rejects.toThrow();
    const empty = vi.fn(async () => new Response(JSON.stringify({ choices: [{ message: { content: '   ' } }] }), { status: 200 }));
    await expect(openaiTutorReply('k', 'm', { question: 'q', topic: 't', message: 'm' }, empty as unknown as typeof fetch)).rejects.toThrow();
  });
});
