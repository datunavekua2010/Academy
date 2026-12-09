import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ACCOUNT_MODE, TEST_ACCOUNT_MODE } from '../student/accountMode';
import { authCallbackUrl } from './trustedAuthCallback';

/** Separate recovery auth storage prevents a reset from changing the signed-in
 * app account. PKCE verifiers survive a new tab on the same device. Recovery
 * sessions stay in memory; a random client key also isolates SDK broadcasts. */
export function makeRecoveryClient(url: string, key: string): SupabaseClient {
  const canonical = `axiom-recovery-${encodeURIComponent(url)}`;
  const bytes = new Uint8Array(16); window.crypto.getRandomValues(bytes);
  const instanceKey = `${canonical}-${Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('')}`;
  const memory = new Map<string, string>();
  const verifierKey = (name: string) => `${canonical}${name.slice(instanceKey.length)}`;
  const isVerifier = (name: string) => name.startsWith(instanceKey) && name.endsWith('-code-verifier');
  const storage = {
    getItem: (name: string) => isVerifier(name) ? window.localStorage.getItem(verifierKey(name)) : memory.get(name) ?? null,
    setItem: (name: string, value: string) => { if (isVerifier(name)) window.localStorage.setItem(verifierKey(name), value); else memory.set(name, value); },
    removeItem: (name: string) => { if (isVerifier(name)) window.localStorage.removeItem(verifierKey(name)); else memory.delete(name); },
  };
  return createClient(url, key, { auth: { storage, storageKey: instanceKey, persistSession: true, autoRefreshToken: false, detectSessionInUrl: false, flowType: 'pkce' } });
}

/** Keep recovery isolated from the app session, and unavailable in the public preview. */
export const recoveryClient: SupabaseClient | null = (() => {
  if (TEST_ACCOUNT_MODE || ACCOUNT_MODE === 'invalid') return null;
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key?.startsWith('sb_publishable_')) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash || !window.crypto?.subtle || !window.crypto.getRandomValues) return null;
    // The storage objects can throw when blocked; fail closed rather than fall back.
    window.localStorage.getItem('axiom-recovery-check');
    return makeRecoveryClient(url, key);
  } catch { return null; }
})();

import type { RecoveryCallback } from './recoveryCallbackUrl';
export type { RecoveryCallback };
export { consumeRecoveryCallback } from './authCallbacks';

/**
 * Why a recovery link did not produce a session. These are display hints, not
 * authorisation decisions: the code exchange still has to succeed.
 *  - 'missing-code'   the link arrived without a code (expired, already used, or rejected)
 *  - 'expired'        the server said the link is invalid or was already used
 *  - 'not-recovery'   the exchanged session was not a recovery session
 *  - 'unavailable'    the SDK is not configured, or the exchange failed
 */
export type RecoveryFailure = 'missing-code' | 'expired' | 'wrong-browser' | 'not-recovery' | 'unavailable';
export class RecoveryError extends Error {
  readonly reason: RecoveryFailure;
  constructor(reason: RecoveryFailure) { super('Recovery unavailable'); this.name = 'RecoveryError'; this.reason = reason; }
}

/** The request must use a fixed same-origin callback, never a caller-supplied redirect. */
export async function requestRecovery(client: SupabaseClient, email: string, origin: string, pathname: string, captchaToken?: string): Promise<void> {
  const callback = authCallbackUrl(origin, pathname, 'recovery');
  const result = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo: callback, ...(captchaToken ? { captchaToken } : {}) });
  if (result.error) throw new Error('Recovery request failed');
}

export type RecoveryReady = { userId: string };
/** The SDK marks the locally created PKCE verifier as a recovery flow. A normal
 * sign-in code or an existing session is never sufficient to enter this flow. */
export async function exchangeRecovery(client: SupabaseClient | null, callback: RecoveryCallback): Promise<RecoveryReady> {
  if (!client) throw new RecoveryError('unavailable');
  let recoveryUser: string | null = null;
  const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') recoveryUser = session?.user?.id ?? null;
  });
  let result: any;
  try {
    if (callback.tokenHash) {
      // Cross-device path. No verifier, no PKCE. This must be the FIRST branch.
      result = await client.auth.verifyOtp({ token_hash: callback.tokenHash, type: 'recovery' });
    } else if (callback.code) {
      // Legacy same-browser PKCE path. Keep it working.
      result = await client.auth.exchangeCodeForSession(callback.code);
    } else {
      throw new RecoveryError(callback.errorCode ? 'expired' : 'missing-code');
    }
  } finally {
    subscription.unsubscribe();
  }
  if (result.error) {
    if (callback.tokenHash) {
      // genuinely expired/used
      throw new RecoveryError('expired');
    }
    // A rejected code is almost always expiry or reuse; the SDK still leaves a
    // local session behind on some paths, so tear it down before reporting.
    await client.auth.signOut({ scope: 'local' }).catch(() => {});
    const errorText = [result.error?.message, result.error?.code, result.error?.name, result.error?.status]
      .filter((value) => value !== undefined && value !== null)
      .map((value) => String(value))
      .join(' ')
      .toLowerCase();
    if (errorText.includes('code verifier') || errorText.includes('code_verifier') || errorText.includes('bad_code_verifier')) {
      console.log(result.error?.message ?? result.error);
      throw new RecoveryError('wrong-browser');
    }
    throw new RecoveryError('expired');
  }
  if (!result.data?.user?.id || !result.data?.session || recoveryUser !== result.data.user.id) {
    await client.auth.signOut({ scope: 'local' }).catch(() => {});
    throw new RecoveryError('not-recovery');
  }
  const userId = result.data.user.id;
  const verified = await client.auth.getUser();
  if (verified.error || verified.data.user?.id !== userId) {
    await client.auth.signOut({ scope: 'local' }).catch(() => {});
    throw new RecoveryError('unavailable');
  }
  return { userId };
}

export async function updateRecoveryPassword(client: SupabaseClient, ready: RecoveryReady, password: string): Promise<'signed-out' | 'signout-failed'> {
  const user = await client.auth.getUser();
  if (user.error || user.data.user?.id !== ready.userId) throw new Error('Recovery session changed');
  const result = await client.auth.updateUser({ password });
  if (result.error || result.data.user?.id !== ready.userId) throw new Error('Password update failed');
  try { const out = await client.auth.signOut({ scope: 'local' }); return out.error ? 'signout-failed' : 'signed-out'; }
  catch { return 'signout-failed'; }
}
