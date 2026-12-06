import { parseRecoveryCallback, RECOVERY_CALLBACK_PATH, RECOVERY_ROUTE, type RecoveryCallback } from './recoveryCallbackUrl';

/** Lightweight parsers run before importing the Auth SDK or loading app views. */
type Callback = { code: string | null };
function consume(href: string, history: Pick<History, 'replaceState'>, marker: string, route: string, rejectError = false): Callback | null {
  const url = new URL(href);
  if (url.searchParams.get(marker) !== '1') return null;
  const codes = url.searchParams.getAll('code');
  const code = codes.length === 1 && codes[0].length > 0 && codes[0].length <= 2048 && !(rejectError && url.searchParams.has('error')) ? codes[0] : null;
  history.replaceState(null, '', `${url.pathname}#${route}`);
  return { code };
}
export const consumeGoogleCallback = (href: string, history: Pick<History, 'replaceState'>) => consume(href, history, 'google_auth', '/account/google', true);
/** A display hint only; the database checks the actual proof on every request. */
export function consumeGoogleProofCallback(href: string, history: Pick<History, 'replaceState'>): 'ok' | 'error' | null {
  const url = new URL(href);
  if (!url.searchParams.has('google_proof')) return null;
  const values = url.searchParams.getAll('google_proof');
  history.replaceState(null, '', `${url.pathname}#/account/google`);
  return values.length === 1 && values[0] === 'ok' ? 'ok' : 'error';
}
/**
 * Recovery callbacks have their own parser: the marker may live in a path
 * segment, and the server may hand back a failure hint instead of a code.
 * Returning null means "not a recovery URL"; a callback object with a null code
 * means "this was a recovery URL, but no usable code arrived".
 */
export function consumeRecoveryCallback(href: string, history: Pick<History, 'replaceState'>): RecoveryCallback | null {
  const parsed = parseRecoveryCallback(href);
  if (!parsed) return null;
  const url = new URL(href);
  // Strip every callback parameter before any route renders.
  history.replaceState(null, '', `${url.pathname === RECOVERY_CALLBACK_PATH ? '/' : url.pathname}#${RECOVERY_ROUTE}`);
  if (parsed.code && url.searchParams.has('code') && url.searchParams.getAll('code').length !== 1) return { ...parsed, code: null };
  return parsed;
}
export const consumeSignupCallback = (href: string, history: Pick<History, 'replaceState'>) => consume(href, history, 'signup', '/account/confirmed');
