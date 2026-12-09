/**
 * Server-side HTTP boundary for a child-identity service. Not wired into the
 * deployed Worker. It is locally wired behind a default-off flag; deployment
 * requires verified Auth/consent boundaries and trusted ingress.
 * The service MUST re-check authority, current link, consent and account state
 * atomically at the actual mutation; this HTTP layer is not the data boundary.
 */
import {keyedId,readBody} from './classroom-code-gateway';
import * as Sentry from '@sentry/cloudflare';

export interface ChildGatewayService {
  /** Must verify the bearer token with the identity provider, not decode alone. */
  parent(token:string):Promise<{id:string;emailVerified:boolean;recentAuth:boolean}|null>;
  /** Atomic, durable limits; hashes are keyed, not raw IPs or usernames. */
  consumeRate(scope:'network'|'identity',hash:string,action:string):Promise<boolean>;
  /** Supplied from a verified ingress binding, never client-supplied headers. */
  trustedNetwork(request:Request):Promise<string|null>;
  /** Each operation must independently enforce parent role, authority, current
   * link, required consent and its own race-safe rate/provisioning protocol. */
  list(parentId:string):Promise<{id:string;name:string;username:string}[]>;
  create(parentId:string,input:{requestId:string;name:string;username:string;password:string;relationship:'parent'|'legal_guardian';noticeVersion:string;grade:number;declared:true;consented:true}):Promise<void>;
  reset(parentId:string,input:{requestId:string;childId:string;password:string}):Promise<void>;
  /** Must reject inactive/unlinked/unconsented child identities before returning
   * a session and isolate child-only roles even on direct Auth API requests. */
  login(input:{username:string;password:string}):Promise<{accessToken:string;refreshToken:string}|null>;
}
export interface ChildGatewayConfig {origin:string;rateKey:string;service:ChildGatewayService}
const uid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const username=(v:unknown):v is string=>typeof v==='string'&&/^[a-z0-9_]{4,24}$/.test(v);
const password=(v:unknown):v is string=>typeof v==='string'&&v.length>=10&&v.length<=128;
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const exact=(v:Record<string,unknown>,keys:string[])=>Object.keys(v).sort().join(',')===keys.sort().join(',');
const response=(status:number,data:object)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
const fail=(status:number)=>response(status,{error:'unavailable'});
export function createChildAccountGateway(config:ChildGatewayConfig) {
 return async (request:Request):Promise<Response>=>{
  try{
   let allowed:URL;try{allowed=new URL(config.origin);}catch{return fail(503);}
   if(allowed.protocol!=='https:'||allowed.origin!==config.origin||new TextEncoder().encode(config.rateKey).length<32)return fail(503);
   const url=new URL(request.url),action=url.pathname.split('/').at(-1);
   if(url.origin!==config.origin||request.headers.get('origin')!==config.origin)return fail(403);
   if(request.method!=='POST'||!['list','create','reset','login'].includes(action??'')||url.pathname!==`/api/child/${action}`||url.search)return fail(404);
   if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return fail(400);
   const network=await config.service.trustedNetwork(request);
   if(!network||network.length>128)return fail(503);
   const networkHash=await keyedId(config.rateKey,'child-network',network);
   if(!await config.service.consumeRate('network',networkHash,action!))return fail(429);
   let body:unknown;try{body=JSON.parse(await readBody(request));}catch{return fail(400);}
   if(!object(body))return fail(400);
   if(action==='login'){
    if(!exact(body,['username','password'])||!username(body.username)||!password(body.password))return fail(401);
    const accountHash=await keyedId(config.rateKey,'child-username',body.username);
    if(!await config.service.consumeRate('identity',accountHash,action))return fail(429);
    const session=await config.service.login({username:body.username,password:body.password});
    if(!session||typeof session.accessToken!=='string'||session.accessToken.length<1||session.accessToken.length>16384||typeof session.refreshToken!=='string'||session.refreshToken.length<1||session.refreshToken.length>16384)return fail(401);
    return response(200,{accessToken:session.accessToken,refreshToken:session.refreshToken});
   }
   const auth=request.headers.get('authorization')??'';
   if(!/^Bearer [^\s]{1,16384}$/.test(auth))return fail(401);
   const parent=await config.service.parent(auth.slice(7));
   if(!parent||!uid(parent.id)||parent.emailVerified!==true)return fail(401);
   const actorHash=await keyedId(config.rateKey,'child-parent',parent.id);
   if(!await config.service.consumeRate('identity',actorHash,action!))return fail(429);
   if(action==='list'){
    if(!exact(body,[]))return fail(400);
    const items=await config.service.list(parent.id);
    if(!Array.isArray(items)||items.length>100||items.some(x=>!x||!uid(x.id)||typeof x.name!=='string'||!x.name.trim()||x.name.length>100||!username(x.username)))return fail(503);
    // Never pass extra service properties to the browser.
    return response(200,{children:items.map(({id,name,username})=>({id,name,username}))});
   }
   // Creating credentials and resetting a password are both sensitive. The
   // verified provider must explicitly attest to a recent authentication.
   if(parent.recentAuth!==true)return fail(403);
   if(action==='create'){
    if(!exact(body,['requestId','name','username','password','relationship','noticeVersion','grade','declared','consented'])||!uid(body.requestId)||typeof body.name!=='string'||!body.name.trim()||body.name.length>100||!username(body.username)||!password(body.password)||(body.relationship!=='parent'&&body.relationship!=='legal_guardian')||typeof body.noticeVersion!=='string'||!/^[a-zA-Z0-9._-]{1,64}$/.test(body.noticeVersion)||typeof body.grade!=='number'||!Number.isInteger(body.grade)||body.grade<1||body.grade>8||body.declared!==true||body.consented!==true)return fail(400);
    await config.service.create(parent.id,{requestId:body.requestId,name:body.name.trim(),username:body.username,password:body.password,relationship:body.relationship,noticeVersion:body.noticeVersion,grade:body.grade,declared:true,consented:true});return response(200,{status:'completed'});
   }
   if(!exact(body,['requestId','childId','password'])||!uid(body.requestId)||!uid(body.childId)||!password(body.password))return fail(400);
   await config.service.reset(parent.id,{requestId:body.requestId,childId:body.childId,password:body.password});return response(200,{status:'completed'});
  }catch(err){Sentry.captureException(err,{tags:{cause:(typeof err==='object'&&err&&(err as {cause?:unknown}).cause)||'unavailable'}});return fail(503);}
 };
}
