import {handleChildAccount} from './child-account-worker';
import {handleClassroomWorker} from './classroom-worker';
import * as Sentry from '@sentry/cloudflare';
/** Worker entry point for the app assets and CAPTCHA precheck.
 * Supabase must enforce CAPTCHA independently for direct Auth API requests. */
type Env = { ASSETS: { fetch(request: Request): Promise<Response> }; TURNSTILE_REVIEW_ENABLED?: string; TURNSTILE_WORKER_SECRET?: string; TURNSTILE_ALLOWED_ORIGIN?: string; CHILD_ACCOUNTS_ENABLED?: string; CHILD_ACCOUNT_ALLOWED_ORIGIN?: string; CHILD_ACCOUNT_RATE_KEY?: string; SUPABASE_URL?: string; SUPABASE_SERVICE_ROLE_KEY?: string; SUPABASE_PUBLISHABLE_KEY?: string; SENTRY_DSN?: string; CF_VERSION_METADATA?: { id: string }; CLASSROOM_CODES_ENABLED?: string; CLASSROOM_ALLOWED_ORIGIN?: string; CLASSROOM_RATE_KEY?: string };
const reply = (status: number) => new Response(status === 204 ? null : 'Unavailable', { status, headers: { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' } });
// Only Cloudflare's documented error codes are returned or logged. Never expose
// the token, secret, hostname, IP, exception or arbitrary upstream response data.
const siteverifyErrors = new Set(['missing-input-secret', 'invalid-input-secret', 'missing-input-response', 'invalid-input-response', 'bad-request', 'timeout-or-duplicate', 'internal-error']);
type Verification = { ok: true } | { ok: false; codes: string[] };
const failed = (...codes: string[]): Verification => {
  console.warn('turnstile_precheck_failed', codes);
  return { ok: false, codes };
};
const forbidden = (codes: string[]) => new Response(JSON.stringify({ error: 'verification_failed', 'error-codes': codes }), {
  status: 403, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});
async function verifyDetailed(token: string, secret: string, hostname: string, fetcher: typeof fetch): Promise<Verification> {
  if (!token || token.length > 2048 || !secret || !hostname) return failed('invalid_precheck_input');
  try {
    const response = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({secret,response:token}), signal:AbortSignal.timeout(5000),
    });
    if (!response.ok) return failed('siteverify_http_error');
    const data = await response.json() as {success?:unknown;hostname?:unknown;action?:unknown;'error-codes'?:unknown};
    if (data.success !== true) {
      const raw = Array.isArray(data['error-codes']) ? data['error-codes'] : [];
      const codes = raw.filter((value: unknown): value is string => typeof value === 'string' && siteverifyErrors.has(value)).slice(0, 7);
      return failed(...(codes.length ? codes : ['siteverify_rejected']));
    }
    if (data.hostname !== hostname) return failed('hostname_mismatch');
    if (data.action !== 'academy_auth') return failed('action_mismatch');
    return { ok: true };
  } catch { return failed('siteverify_unavailable'); }
}
export async function verifyWorkerTurnstile(token: string, secret: string, hostname: string, fetcher: typeof fetch = fetch): Promise<boolean> {
  return (await verifyDetailed(token, secret, hostname, fetcher)).ok;
}
export async function handleAuthCaptcha(request: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname !== '/api/auth/turnstile-verify') return env.ASSETS.fetch(request);
  if (env.TURNSTILE_REVIEW_ENABLED !== 'true') return reply(503);
  if (request.method !== 'POST' || !env.TURNSTILE_ALLOWED_ORIGIN || request.headers.get('origin') !== env.TURNSTILE_ALLOWED_ORIGIN || url.origin !== env.TURNSTILE_ALLOWED_ORIGIN) return forbidden(['origin_or_method_not_allowed']);
  let allowed: URL;
  try { allowed = new URL(env.TURNSTILE_ALLOWED_ORIGIN); } catch { return reply(503); }
  if (allowed.protocol !== 'https:' || allowed.origin !== env.TURNSTILE_ALLOWED_ORIGIN || !env.TURNSTILE_WORKER_SECRET) return reply(503);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(400);
  // Bound the stream rather than trusting Content-Length.
  const reader = request.body?.getReader(); if (!reader) return reply(400);
  const chunks: Uint8Array[] = []; let size = 0;
  try { for (;;) { const {done,value} = await reader.read(); if (done) break; size += value.length; if (size > 4096) { await reader.cancel(); return reply(413); } chunks.push(value); } } catch { return reply(400); }
  const bytes = new Uint8Array(size); let offset = 0; for (const c of chunks) { bytes.set(c, offset); offset += c.length; }
  let body: unknown; try { body = JSON.parse(new TextDecoder().decode(bytes)); } catch { return reply(400); }
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length !== 1 || typeof (body as {token?:unknown}).token !== 'string') return reply(400);
  const result = await verifyDetailed((body as {token:string}).token, env.TURNSTILE_WORKER_SECRET, allowed.hostname, fetcher);
  return result.ok === true ? reply(204) : forbidden(result.codes);
}
/** Signup precheck only; Supabase Auth must independently validate its own
 * single-use CAPTCHA token. CORS is restricted to the configured site. */
export async function handleSignupVerify(request: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> {
  const origin = request.headers.get('origin');
  const configured = env.TURNSTILE_ALLOWED_ORIGIN;
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  const respond = (status: number, data: object, cors = false) => new Response(JSON.stringify(data), { status, headers: { ...headers, ...(cors && origin ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : {}) } });
  if (!configured || origin !== configured || new URL(request.url).origin !== configured) return respond(403, { error: 'origin_not_allowed' });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': configured, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin', 'Cache-Control': 'no-store' } });
  if (request.method !== 'POST') return respond(405, { error: 'method_not_allowed' }, true);
  if (env.TURNSTILE_REVIEW_ENABLED !== 'true' || !env.TURNSTILE_WORKER_SECRET) return respond(503, { error: 'verification_unavailable' }, true);
  let allowed: URL;
  try { allowed = new URL(configured); } catch { return respond(503, { error: 'verification_unavailable' }, true); }
  if (allowed.protocol !== 'https:' || allowed.origin !== configured) return respond(503, { error: 'verification_unavailable' }, true);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return respond(400, { error: 'invalid_request' }, true);
  const reader = request.body?.getReader(); if (!reader) return respond(400, { error: 'invalid_request' }, true);
  const chunks: Uint8Array[] = []; let size = 0;
  try { for (;;) { const {done, value} = await reader.read(); if (done) break; size += value.length; if (size > 4096) { await reader.cancel(); return respond(413, { error: 'request_too_large' }, true); } chunks.push(value); } } catch { return respond(400, { error: 'invalid_request' }, true); }
  const bytes = new Uint8Array(size); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  let data: unknown; try { data = JSON.parse(new TextDecoder().decode(bytes)); } catch { return respond(400, { error: 'invalid_request' }, true); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return respond(400, { error: 'invalid_request' }, true);
  const body = data as Record<string, unknown>;
  if (Object.keys(body).sort().join(',') !== 'email,password,role,turnstileToken' || typeof body.email !== 'string' || !body.email.trim() || body.email.length > 254 || typeof body.password !== 'string' || body.password.length < 10 || body.password.length > 128 || (body.role !== 'student' && body.role !== 'parent') || typeof body.turnstileToken !== 'string') return respond(400, { error: 'invalid_request' }, true);
  const result = await verifyDetailed(body.turnstileToken, env.TURNSTILE_WORKER_SECRET, allowed.hostname, fetcher);
  if (result.ok === false) return respond(403, { error: 'verification_failed', 'error-codes': result.codes }, true);
  return respond(200, { verified: true }, true);
}
function scrubSensitive(value: unknown): void {
  if (!value || typeof value !== 'object') return;
  const target = value as Record<string, unknown>;
  for (const key of Object.keys(target)) {
    if (['password','token','secret','service_role'].includes(key.toLowerCase())) delete target[key];
    else scrubSensitive(target[key]);
  }
}
const handler = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    Sentry.setTag('route', path);
    Sentry.setTag('http.method', request.method);
    Sentry.setTag('turnstile_review_enabled', String(env.TURNSTILE_REVIEW_ENABLED === 'true'));
    Sentry.setTag('child_accounts_enabled', String(env.CHILD_ACCOUNTS_ENABLED === 'true'));
    const finalize = (response: Response): Response => { Sentry.setTag('status', String(response.status)); return response; };
    try {
      if (path === '/api/health') {
        return finalize(new Response(JSON.stringify({ ok: true, version: env.CF_VERSION_METADATA?.id ?? null, ts: new Date().toISOString() }), { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }));
      }
      if (path === '/api/child/list' || path === '/api/child/create' || path === '/api/child/reset' || path === '/api/child/login') return finalize(await handleChildAccount(request, env));
      if (path.startsWith('/api/classroom-code/')) return finalize(await handleClassroomWorker(request, env as any));
      if (path === '/api/auth/signup-verify') return finalize(await handleSignupVerify(request, env));
      if (path === '/api/auth/google-proof/start' || path === '/api/auth/google-proof/callback') {
        // Retired: do not fall through to the SPA or start a Google proof flow.
        return finalize(new Response('Unavailable', { status: 410, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }));
      }
      return finalize(await handleAuthCaptcha(request, env));
    } catch (err) {
      Sentry.setTag('status', '500');
      throw err;
    }
  }
};
export default Sentry.withSentry((env: Env) => ({
  dsn: env.SENTRY_DSN,
  sampleRate: 1.0,
  tracesSampleRate: 0.05,
  sendDefaultPii: false,
  beforeSend(event) {
    if (event.request?.headers) {
      const headers = event.request.headers as Record<string, string>;
      for (const key of Object.keys(headers)) {
        if (['authorization','cookie','x-api-key'].includes(key.toLowerCase())) delete headers[key];
      }
    }
    scrubSensitive(event);
    return event;
  },
}), handler);
