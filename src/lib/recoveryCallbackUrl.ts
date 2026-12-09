/**
 * Recovery callback parsing is deliberately tolerant of how an auth server
 * assembles the final redirect URL.
 *
 * The recovery link must survive three shapes, because the marker lives in a
 * path segment (never in the query string) but older links already in users'
 * inboxes carry `?recovery=1`:
 *
 *   1. /recovery?code=ABC          preferred: clean path, server appends query
 *   2. /recovery                   token rejected or expired: no code issued
 *   3. /?recovery=1&code=ABC       legacy link still in flight
 *   4. /?recovery=1?code=ABC       legacy link plus a naive `?` concatenation
 *
 * Shape 4 is why the marker moved out of the query string: appending to a URL
 * that already has a query is lossy, and a lost code means the recovery screen
 * can never show why it failed.
 */
export const RECOVERY_CALLBACK_PATH = '/recovery';
/** Where the recovery UI lives once the callback has been consumed. */
export const RECOVERY_ROUTE = '/account/recovery';

export type RecoveryCallback = {
  /** The PKCE auth code, or null when the link carried none. */
  code: string | null;
  /** Cross-device recovery token hash, or null when absent/invalid. */
  tokenHash: string | null;
  /** Cross-device recovery token type, or null unless it is 'recovery'. */
  tokenType: string | null;
  /**
   * Server-supplied failure hints. Supabase returns these in the query string
   * or, depending on project configuration, the fragment. They are display
   * hints only and never authorize anything.
   */
  errorCode?: string | null;
};

const MAX_CODE_LENGTH = 2048;

function readTokenHash(url: URL): string | null {
  const value = url.searchParams.get('token_hash');
  if (!value) return null;
  return /^[A-Za-z0-9_-]{20,128}$/.test(value) ? value : null;
}

function readTokenType(url: URL): string | null {
  const value = url.searchParams.get('type');
  return value === 'recovery' ? 'recovery' : null;
}

function readErrorCode(url: URL, hash: URLSearchParams): string | null {
  const fromQuery = url.searchParams.get('error_code');
  if (fromQuery) return fromQuery;
  const fromHash = hash.get('error_code');
  if (fromHash) return fromHash;
  // Some GoTrue responses only send `error` (e.g. `access_denied`).
  return url.searchParams.get('error') ?? hash.get('error');
}

/**
 * Extracts a single well-formed code. Duplicated or oversized codes are treated
 * as absent: the SDK would reject them anyway, and guessing invites replays.
 */
function readCode(url: URL): string | null {
  const codes = [...url.searchParams.getAll('code')];
  let recovery = url.searchParams.get('recovery');
  // Shape 4: a naive concatenation leaves the code stuck to the marker value.
  if (recovery && recovery.startsWith('1?')) {
    const tail = new URLSearchParams(recovery.slice(2));
    codes.push(...tail.getAll('code'));
    recovery = '1';
  }
  if (codes.length === 1 && codes[0].length > 0 && codes[0].length <= MAX_CODE_LENGTH) return codes[0];
  return null;
}

/** True when this URL is a recovery callback, in any of the supported shapes. */
export function isRecoveryCallback(url: URL): boolean {
  if (url.pathname === RECOVERY_CALLBACK_PATH || url.pathname.endsWith(RECOVERY_CALLBACK_PATH)) return true;
  // `hash` is consulted by callers for error hints; the marker itself is never
  // in the fragment, so nothing else is needed here.
  return url.searchParams.get('recovery') === '1' || url.searchParams.get('recovery')?.startsWith('1?') === true;
}

/**
 * Parses a recovery callback. Returns null when the URL is not a recovery
 * callback at all, so unrelated routes fall through untouched.
 */
export function parseRecoveryCallback(href: string): RecoveryCallback | null {
  const url = new URL(href);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
  if (!isRecoveryCallback(url)) return null;
  return {
    code: readCode(url),
    tokenHash: readTokenHash(url),
    tokenType: readTokenType(url),
    errorCode: readErrorCode(url, hash),
  };
}
