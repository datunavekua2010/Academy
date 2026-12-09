/** REVIEW ONLY. This Worker is not referenced by the current wrangler.toml. */
import { createClient } from '@supabase/supabase-js';
import { createClassroomAdminGateway, codeDigest } from './classroom-code-admin';
import { databaseRateLimiter, verifiedSupabaseAuth, keyedId, readBody, response } from './classroom-code-gateway';

type Environment = {
  ASSETS: {fetch(request:Request):Promise<Response>};
  SUPABASE_URL?:string;
  SUPABASE_SERVICE_ROLE_KEY?:string;
  CLASSROOM_RATE_KEY?:string;
  CLASSROOM_ALLOWED_ORIGIN?:string;
  CLASSROOM_CODES_ENABLED?:string;
};
// CF metadata is runtime-provided; the deployment must forbid Worker subrequests
// and independently verify ingress/header assumptions before enabling the route.
type EdgeRequest = Request & {cf?: unknown};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const unavailable=()=>new Response(JSON.stringify({error:'unavailable'}),{status:503,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'}});
export async function handleClassroomWorker(request:EdgeRequest, env:Environment): Promise<Response> {
  const url=new URL(request.url);
  if (!url.pathname.startsWith('/api/classroom-code/')) return env.ASSETS.fetch(request);
  if (env.CLASSROOM_CODES_ENABLED !== 'true') return response(503,'Service unavailable');
  if (!env.CLASSROOM_ALLOWED_ORIGIN || url.origin !== env.CLASSROOM_ALLOWED_ORIGIN || request.headers.get('origin') !== env.CLASSROOM_ALLOWED_ORIGIN) return response(403,'Forbidden');
  if (!request.cf || request.headers.has('cf-worker') || request.headers.has('cf-ew-via')) return response(503,'Service unavailable');
  const network=request.headers.get('cf-connecting-ip');
  if (!network || !/^[0-9a-f:.]{2,45}$/i.test(network)) return response(503,'Service unavailable');
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !env.CLASSROOM_RATE_KEY) return response(503,'Service unavailable');
  let endpoint:URL;
  try { endpoint=new URL(env.SUPABASE_URL); } catch { return response(503,'Service unavailable'); }
  if (endpoint.protocol!=='https:' || !/^[a-z0-9-]+\.supabase\.co$/i.test(endpoint.hostname) || endpoint.username || endpoint.password || endpoint.port || endpoint.pathname !== '/' || endpoint.search || endpoint.hash) return response(503,'Service unavailable');
  const client=createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const rateKey=env.CLASSROOM_RATE_KEY;
  const authenticate=verifiedSupabaseAuth(client);
  const consumeRate=databaseRateLimiter(client);
  const common={rateKey,authenticate,trustedNetwork:async()=>network,consumeRate};
  const call=async(name:string, params:Record<string,unknown>)=>{const {data,error}=await client.rpc(name,params); if(error || typeof data!=='boolean') throw new Error('Backend unavailable'); return data;};
  if (url.pathname==='/api/classroom-code/issue' || url.pathname==='/api/classroom-code/revoke') return createClassroomAdminGateway({...common,
    issue:async (x)=>call('classroom_code_issue',{p_actor:x.actor,p_classroom:x.classroomId,p_revision:x.revision,p_expiry_date:x.expiresOn,p_capacity:x.capacity,p_code_digest:x.digest}),
    revoke:async (actor,classroomId)=>call('classroom_code_revoke',{p_actor:actor,p_classroom:classroomId}),
  },url.pathname.endsWith('/issue')?'issue':'revoke')(request);

  if (url.pathname==='/api/classroom-code/join' || url.pathname==='/api/classroom-code/redeem') {
    if (request.method !== 'POST') return response(405,'Method not allowed');
    if (new TextEncoder().encode(rateKey).length < 32) return response(503,'Service unavailable');
    try {
      const auth=request.headers.get('authorization') ?? '';
      if (!/^Bearer \S+$/.test(auth)) return response(401,'Authentication required');
      const user=await authenticate(auth);
      if (!user || !uuid.test(user.id)) return response(401,'Authentication required');
      // Redemption verifies the student ROLE, not merely an authenticated session.
      const { data: roleRows, error: roleErr } = await client.from('user_roles').select('role').eq('user_id', user.id);
      const isStudent = !roleErr && Array.isArray(roleRows) && roleRows.some((r: { role?: unknown }) => r.role === 'student');
      if (!isStudent) return response(403,'Forbidden');
      const [accountHash, networkHash] = await Promise.all([keyedId(rateKey,'account',user.id), keyedId(rateKey,'network',network)]);
      if (!(await consumeRate(accountHash, networkHash))) return response(429,'Try again later');
      let body: unknown;
      try { body = JSON.parse(await readBody(request)); } catch { return response(400,'Unable to join classroom'); }
      if (!body || typeof body !== 'object' || Array.isArray(body) || typeof (body as { code?: unknown }).code !== 'string') return response(400,'Unable to join classroom');
      const code = (body as { code: string }).code.replace(/[ -]/g, '').toUpperCase();
      if (!/^[A-Z2-7]{26}$/.test(code)) return response(404,'Unable to join classroom');
      // Avoid reporting a second success for an already-joined student.
      const { count: priorCount, error: countErr } = await client.from('classroom_students').select('classroom_id', { count: 'exact', head: true }).eq('student_id', user.id);
      if (!countErr && (priorCount ?? 0) > 0) return response(409,'Already joined');
      const digest=await codeDigest(code);
      let ok: boolean;
      try { ok = await call('classroom_code_redeem', { p_actor: user.id, p_code_digest: digest }); }
      catch { return response(503,'Service unavailable'); }
      if (!ok) return response(404,'Unable to join classroom');
      return Response.json({ message: 'Joined' }, { headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
    } catch { return response(503,'Service unavailable'); }
  }

  return response(404,'Not found');
}
export default {fetch:handleClassroomWorker};