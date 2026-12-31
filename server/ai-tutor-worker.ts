import { createClient } from '@supabase/supabase-js';
import { createAiTutorGateway } from './ai-tutor-gateway';

type Environment = {
  AI_TUTOR_ENABLED?: string;
  AI_TUTOR_ALLOWED_ORIGIN?: string;
  AI_TUTOR_API_KEY?: string;
  AI_TUTOR_MODEL?: string;
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
};
type EdgeRequest = Request & { cf?: unknown };

const unavailable = () => new Response(JSON.stringify({ error: 'unavailable' }), {
  status: 503,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});

// Hints first, short replies, Georgian only. Off-topic or personal questions
// are refused. The model never sees an account identifier.
export const AI_TUTOR_SYSTEM_PROMPT = [
  'შენ ხარ Axiom Academy-ის მათემატიკის დამხმარე მოსწავლეებისთვის.',
  'უპასუხე მხოლოდ ქართულად, მარტივი სიტყვებით და მოკლედ: მაქსიმუმ 4 წინადადება.',
  'თავიდან მიეცი მინიშნება ან პირველი ნაბიჯი და დაეხმარე მოსწავლეს თავად ამოხსნაში.',
  'სრული ამოხსნა მიეცი მხოლოდ მაშინ, თუ მოსწავლე პირდაპირ ითხოვს ან მეორედ სვამს კითხვას.',
  'არ სთხოვო პირადი ინფორმაცია. არ ისაუბრო სხვა თემებზე და არ ახსენო სხვა სერვისები ან პროდუქტები.',
].join(' ');

/** Calls the OpenAI Chat Completions API. The key never leaves the Worker. */
export async function openaiTutorReply(
  apiKey: string,
  model: string,
  context: { question: string; topic: string; message: string },
  fetcher: typeof fetch = fetch,
): Promise<string> {
  // GPT-5 class models add reasoning tokens, billed as output, unless asked
  // for minimal effort. Other models reject the reasoning_effort field.
  const reasoning = /^(gpt-5|o[0-9])/i.test(model) ? { reasoning_effort: 'minimal' } : {};
  const response = await fetcher('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      max_completion_tokens: 400,
      ...reasoning,
      messages: [
        { role: 'system', content: AI_TUTOR_SYSTEM_PROMPT },
        {
          role: 'user',
          content: `დავალება: ${context.question}\nთემა: ${context.topic || 'მათემატიკა'}\nმოსწავლის კითხვა: ${context.message}`,
        },
      ],
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error('Tutor unavailable');
  const data = await response.json() as { choices?: unknown };
  if (!Array.isArray(data.choices) || data.choices.length === 0) throw new Error('Tutor unavailable');
  const first = data.choices[0] as { message?: { content?: unknown } };
  const text = first?.message?.content;
  if (typeof text !== 'string' || !text.trim()) throw new Error('Tutor unavailable');
  return text;
}

/** Real Worker integration. All secrets are runtime bindings, never Vite variables. */
export async function handleAiTutor(request: EdgeRequest, env: Environment, fetcher: typeof fetch = fetch): Promise<Response> {
  if (env.AI_TUTOR_ENABLED !== 'true' || !env.AI_TUTOR_ALLOWED_ORIGIN || !env.AI_TUTOR_API_KEY || !env.AI_TUTOR_MODEL || !env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return unavailable();
  if (!request.cf || request.headers.has('cf-worker') || request.headers.has('cf-ew-via')) return unavailable();
  const network = request.headers.get('cf-connecting-ip');
  if (!network || !/^[0-9a-f:.]{2,45}$/i.test(network)) return unavailable();
  let url: URL;
  try { url = new URL(env.SUPABASE_URL); } catch { return unavailable(); }
  if (url.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/i.test(url.hostname) || url.username || url.password || url.port || url.pathname !== '/' || url.search || url.hash) return unavailable();
  const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
  const publicAuth = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, options);
  return createAiTutorGateway({
    origin: env.AI_TUTOR_ALLOWED_ORIGIN,
    trustedNetwork: async () => network,
    service: {
      authenticate: async token => {
        const { data, error } = await publicAuth.auth.getUser(token);
        if (error || !data?.user || typeof data.user.id !== 'string' || !data.user.id) return null;
        return { id: data.user.id };
      },
      consume: async token => {
        // The signed-in user's own token calls the RPC, so the database reads
        // the identity from the session and never from a request field.
        const userClient = createClient(env.SUPABASE_URL!, env.SUPABASE_PUBLISHABLE_KEY!, {
          ...options, global: { headers: { Authorization: `Bearer ${token}` } },
        });
        const { data, error } = await userClient.rpc('ai_tutor_consume');
        if (error || !Array.isArray(data) || data.length !== 1) throw new Error('Tutor unavailable');
        const row = data[0] as Record<string, unknown>;
        const reason = row.reason;
        if (typeof row.allowed !== 'boolean' || !Number.isInteger(row.remaining) || (row.remaining as number) < 0 ||
          (reason !== 'ok' && reason !== 'locked' && reason !== 'limit')) throw new Error('Tutor unavailable');
        return { allowed: row.allowed, remaining: row.remaining as number, reason };
      },
      reply: context => openaiTutorReply(env.AI_TUTOR_API_KEY!, env.AI_TUTOR_MODEL!, context, fetcher),
    },
  })(request);
}
