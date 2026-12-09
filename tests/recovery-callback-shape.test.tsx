// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { consumeRecoveryCallback } from '../src/lib/authCallbacks';
import { parseRecoveryCallback, RECOVERY_CALLBACK_PATH } from '../src/lib/recoveryCallbackUrl';
import { authCallbackUrl, validateAuthCallback } from '../src/lib/trustedAuthCallback';
import { exchangeRecovery, makeRecoveryClient, RecoveryError, requestRecovery, updateRecoveryPassword } from '../src/lib/passwordRecovery';

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); localStorage.clear(); sessionStorage.clear(); });

const USER = { id: '12345678-1234-4234-8234-123456789123' };
const history = () => ({ replaceState: vi.fn() }) as unknown as History;

describe('recovery callback URL shape', () => {
  it('puts the marker in a path segment so the auth server can append a query', () => {
    // The original bug: `?recovery=1` already has a query string, so an
    // appended `code` either merges lossily or is never added at all.
    expect(validateAuthCallback('https://axiacad.uk', '/', 'recovery', 'https://axiacad.uk', true))
      .toBe(`https://axiacad.uk${RECOVERY_CALLBACK_PATH}`);
    const built = validateAuthCallback('https://axiacad.uk', '/', 'recovery', 'https://axiacad.uk', true);
    expect(new URL(built).search).toBe('');
  });

  it('still signs up and links Google with the query marker', () => {
    expect(validateAuthCallback('https://axiacad.uk', '/', 'signup', 'https://axiacad.uk', true))
      .toBe('https://axiacad.uk/?signup=1');
  });

  it('parses every supported link shape', () => {
    const cases: [string, string | null][] = [
      [`https://axiacad.uk/recovery?code=ABC`, 'ABC'],
      [`https://axiacad.uk/recovery?code=ABC&sb_flow_id=def`, 'ABC'],
      [`https://axiacad.uk/?recovery=1&code=ABC`, 'ABC'],
      [`https://axiacad.uk/recovery`, null],
      [`https://axiacad.uk/?recovery=1`, null],
    ];
    for (const [href, code] of cases) expect(parseRecoveryCallback(href)?.code, href).toBe(code);
  });

  it('recovers a code from a naive query concatenation', () => {
    // `?recovery=1` + `?code=` produces `recovery=1?code=...`.
    expect(parseRecoveryCallback('https://axiacad.uk/?recovery=1?code=ABC')?.code).toBe('ABC');
  });

  it('rejects duplicated codes and ignores unrelated URLs', () => {
    expect(parseRecoveryCallback('https://axiacad.uk/recovery?code=a&code=b')?.code).toBeNull();
    expect(parseRecoveryCallback('https://axiacad.uk/#/teacher')).toBeNull();
    expect(parseRecoveryCallback('https://axiacad.uk/?signup=1&code=a')).toBeNull();
  });

  it('captures the server failure hint from query or fragment', () => {
    expect(parseRecoveryCallback('https://axiacad.uk/recovery?error_code=otp_expired')?.errorCode).toBe('otp_expired');
    expect(parseRecoveryCallback('https://axiacad.uk/recovery#error_code=otp_expired')?.errorCode).toBe('otp_expired');
    expect(parseRecoveryCallback('https://axiacad.uk/recovery#error=access_denied')?.errorCode).toBe('access_denied');
  });

  it('scrubs callback parameters before any route renders', () => {
    const h = history();
    expect(consumeRecoveryCallback('https://axiacad.uk/recovery?code=SECRET', h)).toEqual({ code: 'SECRET', tokenHash: null, tokenType: null, errorCode: null });
    expect((h.replaceState as ReturnType<typeof vi.fn>).mock.calls[0][2]).toBe('/#/account/recovery');
  });
});

/** Minimal SDK stand-in: only the members the recovery flow touches. */
function fakeClient(overrides: {
  exchange?: () => Promise<unknown>;
  user?: () => Promise<{ data: { user: { id: string } | null }; error: unknown }>;
  update?: () => Promise<unknown>;
} = {}) {
  const listeners: ((event: string, session: { user: { id: string } } | null) => void)[] = [];
  const auth = {
    onAuthStateChange: vi.fn((cb: (event: string, session: { user: { id: string } } | null) => void) => {
      listeners.push(cb);
      return { data: { subscription: { unsubscribe: () => { listeners.splice(listeners.indexOf(cb), 1); } } } };
    }),
    exchangeCodeForSession: vi.fn(async () => {
      const result = overrides.exchange ? await overrides.exchange() : {
        data: { redirectType: 'recovery', user: USER, session: { user: USER } }, error: null,
      };
      const typed = result as { data?: { redirectType?: string | null }; error?: unknown };
      if (!typed.error && typed.data?.redirectType === 'recovery') {
        listeners.forEach((cb) => cb('PASSWORD_RECOVERY', { user: USER }));
      } else if (!typed.error) {
        listeners.forEach((cb) => cb('SIGNED_IN', { user: USER }));
      }
      return result;
    }),
    getUser: vi.fn(overrides.user ?? (async () => ({ data: { user: USER }, error: null }))),
    updateUser: vi.fn(overrides.update ?? (async () => ({ data: { user: USER }, error: null }))),
    signOut: vi.fn(async () => ({ error: null })),
    resetPasswordForEmail: vi.fn(async () => ({ error: null })),
  };
  return { auth, client: { auth } as unknown as SupabaseClient };
}

describe('exchangeRecovery', () => {
  it('accepts a genuine recovery session', async () => {
    const { client } = fakeClient();
    await expect(exchangeRecovery(client, { code: 'ok' })).resolves.toEqual({ userId: USER.id });
  });

  it('reports missing-code when the link carried no code', async () => {
    const { client, auth } = fakeClient();
    await expect(exchangeRecovery(client, { code: null })).rejects.toMatchObject({ reason: 'missing-code' });
    expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it('reports expired when the server also sent a failure hint', async () => {
    const { client } = fakeClient();
    await expect(exchangeRecovery(client, { code: null, errorCode: 'otp_expired' })).rejects.toMatchObject({ reason: 'expired' });
  });

  it('reports expired and signs out when the code is rejected', async () => {
    const { client, auth } = fakeClient({ exchange: async () => ({ data: { user: null, session: null }, error: new Error('invalid') }) });
    await expect(exchangeRecovery(client, { code: 'used' })).rejects.toMatchObject({ reason: 'expired' });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('rejects a non-recovery session even when the exchange succeeds', async () => {
    const { client, auth } = fakeClient({
      exchange: async () => ({ data: { redirectType: 'signup', user: USER, session: { user: USER } }, error: null }),
    });
    await expect(exchangeRecovery(client, { code: 'x' })).rejects.toMatchObject({ reason: 'not-recovery' });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('fails closed when the recovery client is unavailable', async () => {
    await expect(exchangeRecovery(null, { code: 'x' })).rejects.toBeInstanceOf(RecoveryError);
  });
});

describe('updateRecoveryPassword', () => {
  it('refuses to change a password without a verified recovery session', async () => {
    const { client, auth } = fakeClient({ user: async () => ({ data: { user: { id: 'someone-else' } }, error: null }) });
    await expect(updateRecoveryPassword(client, { userId: USER.id }, 'a-long-new-password')).rejects.toThrow('Recovery session changed');
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it('clears the recovery session after a successful change', async () => {
    const { client, auth } = fakeClient();
    await expect(updateRecoveryPassword(client, { userId: USER.id }, 'a-long-new-password')).resolves.toBe('signed-out');
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'a-long-new-password' });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });
});

describe('end to end against the real SDK', () => {
  it('completes recovery with a verifier stored on the request page', async () => {
    const previous = globalThis.crypto;
    Object.defineProperty(globalThis, 'crypto', { configurable: true, value: webcrypto });
    localStorage.clear(); sessionStorage.clear();
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      let data: unknown = {};
      if (url.includes('/token?grant_type=pkce')) data = { access_token: 'a', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, user: USER };
      else if (url.endsWith('/user')) data = USER;
      return new Response(JSON.stringify(data), { status: 200, headers: { 'content-type': 'application/json' } });
    });
    vi.stubGlobal('fetch', fetcher);
    try {
      const first = makeRecoveryClient('https://test.supabase.co', 'sb_publishable_test');
      await requestRecovery(first, 'student@example.test', 'https://axiacad.uk', '/');
      const sent = fetcher.mock.calls.map(([input]) => String(input)).find((url) => url.includes('/recover'));
      // The redirect target handed to Supabase must contain no query string,
      // so the appended `code` cannot collide with an existing parameter.
      expect(sent).toContain(encodeURIComponent(`https://axiacad.uk${RECOVERY_CALLBACK_PATH}`));
      expect(sent).not.toContain(encodeURIComponent('recovery=1'));

      const next = makeRecoveryClient('https://test.supabase.co', 'sb_publishable_test');
      await expect(exchangeRecovery(next, { code: 'one-time-code' })).resolves.toEqual({ userId: USER.id });
    } finally {
      vi.unstubAllGlobals();
      Object.defineProperty(globalThis, 'crypto', { configurable: true, value: previous });
      localStorage.clear(); sessionStorage.clear();
    }
  });
});
