/**
 * Server-side HTTP boundary for the AI tutor. The Worker supplies verified
 * identity, the atomic plan/limit check and the model call. Responses never
 * contain a provider key, a prompt, or a student identifier.
 */
export interface AiTutorUsage {
  allowed: boolean;
  remaining: number;
  reason: 'ok' | 'locked' | 'limit';
}
export interface AiTutorService {
  /** Verifies the bearer token with Supabase Auth; never decodes it alone. */
  authenticate(token: string): Promise<{ id: string } | null>;
  /** Atomic plan check and daily allowance consume; may throw on backend error. */
  consume(token: string): Promise<AiTutorUsage>;
  /** Calls the tutor model. May throw; the handler returns a generic error. */
  reply(context: { question: string; topic: string; message: string }): Promise<string>;
}
export interface AiTutorGatewayConfig {
  origin: string;
  service: AiTutorService;
  /** From verified ingress metadata, never a client-chosen header. */
  trustedNetwork(request: Request): Promise<string | null>;
}

const MAX_BODY_BYTES = 4096;
const MAX_QUESTION = 1000;
const MAX_TOPIC = 200;
const MAX_MESSAGE = 400;
const MAX_REPLY = 2000;

const headers = {
  'content-type': 'application/json',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};
const send = (status: number, data: object) => new Response(JSON.stringify(data), { status, headers });

async function readLimited(request: Request, limit: number): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } catch { return null; }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return null; }
}

const isText = (value: unknown, min: number, max: number): value is string =>
  typeof value === 'string' && value.length >= min && value.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);

export function createAiTutorGateway(config: AiTutorGatewayConfig) {
  return async (request: Request): Promise<Response> => {
    try {
      let allowed: URL;
      try { allowed = new URL(config.origin); } catch { return send(503, { error: 'unavailable' }); }
      if (allowed.protocol !== 'https:' || allowed.origin !== config.origin) return send(503, { error: 'unavailable' });
      const url = new URL(request.url);
      if (url.origin !== config.origin || request.headers.get('origin') !== config.origin) return send(403, { error: 'forbidden' });
      if (url.pathname !== '/api/ai-tutor/ask' || url.search) return send(404, { error: 'not_found' });
      if (request.method !== 'POST') return send(405, { error: 'method_not_allowed' });
      if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return send(400, { error: 'invalid_request' });
      const network = await config.trustedNetwork(request);
      if (!network || network.length > 128) return send(503, { error: 'unavailable' });

      const authorization = request.headers.get('authorization') ?? '';
      if (!/^Bearer [^\s]{1,16384}$/.test(authorization)) return send(401, { error: 'authentication_required' });
      const token = authorization.slice(7);
      const user = await config.service.authenticate(token);
      if (!user || typeof user.id !== 'string' || !user.id || user.id.length > 128) return send(401, { error: 'authentication_required' });

      const raw = await readLimited(request, MAX_BODY_BYTES);
      if (raw === null) return send(400, { error: 'invalid_request' });
      let body: unknown;
      try { body = JSON.parse(raw); } catch { return send(400, { error: 'invalid_request' }); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return send(400, { error: 'invalid_request' });
      const fields = body as Record<string, unknown>;
      if (Object.keys(fields).sort().join(',') !== 'message,question,topic') return send(400, { error: 'invalid_request' });
      if (!isText(fields.question, 1, MAX_QUESTION) || !isText(fields.topic, 0, MAX_TOPIC)) return send(400, { error: 'invalid_request' });
      if (!isText(fields.message, 1, MAX_MESSAGE) || !fields.message.trim()) return send(400, { error: 'invalid_request' });

      const usage = await config.service.consume(token);
      if (!usage || typeof usage.allowed !== 'boolean' || !Number.isInteger(usage.remaining) || usage.remaining < 0) return send(503, { error: 'unavailable' });
      if (!usage.allowed) {
        if (usage.reason === 'limit') return send(429, { error: 'limit', remaining: 0 });
        if (usage.reason === 'locked') return send(403, { error: 'locked', remaining: 0 });
        return send(503, { error: 'unavailable' });
      }

      let reply: string;
      try { reply = await config.service.reply({ question: fields.question.trim(), topic: fields.topic.trim(), message: fields.message.trim() }); }
      catch { return send(503, { error: 'unavailable', remaining: usage.remaining }); }
      if (typeof reply !== 'string') return send(503, { error: 'unavailable', remaining: usage.remaining });
      const clean = reply.trim().slice(0, MAX_REPLY);
      if (!clean) return send(503, { error: 'unavailable', remaining: usage.remaining });
      return send(200, { reply: clean, remaining: usage.remaining });
    } catch { return send(503, { error: 'unavailable' }); }
  };
}
