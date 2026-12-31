import { StrictMode } from 'react';
import type { Root } from 'react-dom/client';
import { Shell } from './Shell';
import { exchangeRecovery, recoveryClient, RecoveryError, type RecoveryFailure } from './lib/passwordRecovery';
import type { RecoveryResult } from './account/PasswordRecovery';
import { exchangeSignup, signupClient } from './lib/accountSignup';
import type { SignupResult } from './account/Signup';
import { finishGoogleAuth, googleAuthClient } from './lib/googleAuth';
import { GoogleCallback } from './account/GoogleAuth';
import { useHashRoute } from './router';

function GoogleCallbackRoute({ result }: { result: 'ok' | 'error' }) {
  const path = useHashRoute();
  return path === '/account/google' ? <GoogleCallback result={result} /> : <Shell />;
}

type AuthCallback = { kind: 'google' | 'recovery' | 'signup'; value: { code: string | null } } | { kind: 'proof'; value: 'ok' | 'error' };
/** The caller already scrubbed the callback URL; this runs exactly once outside React effects. */
export function renderAuthCallback(root: Root, callback: AuthCallback): void {
  if (callback.kind === 'proof') {
    // The separate Google proof service is retired; legacy links fail closed.
    root.render(<GoogleCallbackRoute result="error" />);
    return;
  }
  if (callback.kind === 'google') {
    void Promise.resolve().then(() => finishGoogleAuth(googleAuthClient, callback.value, window.sessionStorage))
      .then(() => root.render(<GoogleCallbackRoute result="ok" />),
        () => root.render(<GoogleCallbackRoute result="error" />));
    return;
  }
  const recovery: Promise<RecoveryResult> | null = callback.kind === 'recovery'
    ? exchangeRecovery(recoveryClient, callback.value).then(
        ready => ({ ready }),
        // Keep the reason so the screen can tell "expired link" from "broken setup".
        (reason: unknown) => ({ error: true as const, failure: reason instanceof RecoveryError ? reason.reason : 'unavailable' as RecoveryFailure }),
      ) : null;
  const signup: Promise<SignupResult> | null = callback.kind === 'signup'
    ? exchangeSignup(signupClient, callback.value).then(() => ({ ok: true }), () => ({ error: true })) : null;
  root.render(<StrictMode><Shell recovery={recovery} signup={signup} /></StrictMode>);
}
