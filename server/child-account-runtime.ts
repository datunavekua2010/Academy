/** Server-side Supabase-backed identity and durable rate-limit helpers. */
import type {SupabaseClient} from '@supabase/supabase-js';

const uid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
/** Confirm identity with Supabase Auth and verify JWT claims before using AMR.
 * Refreshing a token does not refresh the underlying authentication timestamp. */
export function verifiedChildParent(client:SupabaseClient,now:()=>number=Date.now) {
 return async (token:string):Promise<{id:string;emailVerified:boolean;recentAuth:boolean}|null>=>{
  if(typeof token!=='string'||!token||token.length>16384||/\s/.test(token))return null;
  try{
   const [result,verified]=await Promise.all([client.auth.getUser(token),client.auth.getClaims(token)]);
   const user=result.data?.user,claims=verified.data?.claims;
   const banned=user?.banned_until;
   if(result.error||verified.error||!user||!uid(user.id)||claims?.sub!==user.id||!user.email_confirmed_at||user.is_anonymous===true||user.deleted_at
      ||(banned!=null&&(!Number.isFinite(Date.parse(banned))||Date.parse(banned)>now())))return null;
   const amr=claims.amr, current=Math.floor(now()/1000);
   const recentAuth=Array.isArray(amr)&&amr.some(entry=>{
    if(!entry||typeof entry!=='object')return false;
    const e=entry as unknown as Record<string,unknown>;
    return (e.method==='password'||e.method==='totp'||e.method==='mfa/totp') && typeof e.timestamp==='number' && Number.isInteger(e.timestamp) && e.timestamp<=current && e.timestamp>=current-900;
   });
   return {id:user.id,emailVerified:true,recentAuth};
  }catch{return null;}
 };
}

/** Calls a server-only atomic DB counter. A failed or malformed response denies. */
export function childAccountRateLimiter(client:SupabaseClient){
 return async (scope:'network'|'identity',hash:string,action:string):Promise<boolean>=>{
  if((scope!=='network'&&scope!=='identity')||!/^[a-f0-9]{64}$/.test(hash)||!['create','list','login','reset'].includes(action))throw new Error('Unavailable');
  const {data,error}=await client.rpc('child_account_consume_rate',{p_scope:scope,p_hash:hash,p_action:action});
  if(error||typeof data!=='boolean')throw new Error('Unavailable');
  return data;
 };
}
