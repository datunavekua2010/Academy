import type {SupabaseClient} from '@supabase/supabase-js';
import {ChildAccountFailure,type ChildAccountService,type ChildSignInService,type ManagedChild} from './ChildAccountReview';
const uid=(v:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
function record(value:unknown):value is Record<string,unknown>{return !!value&&typeof value==='object'&&!Array.isArray(value);}
/** The gateway deliberately answers 403 {"error":"unavailable"} both for a
 * stale recent-auth attestation and for an origin rejection. The only signal
 * available to the browser is its own signed AMR claim, which mirrors the
 * server's 900 second password/totp rule. It is not a security decision: the
 * server still enforces the check. */
function sessionHasRecentAuth(token:string):boolean{
 try{
  const part=token.split('.')[1];if(!part)return false;
  const padded=part.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-part.length%4)%4);
  const payload:unknown=JSON.parse(atob(padded));
  if(!record(payload)||!Array.isArray(payload.amr))return false;
  const now=Math.floor(Date.now()/1000);
  return payload.amr.some(entry=>{
   if(!record(entry))return false;
   return (entry.method==='password'||entry.method==='totp'||entry.method==='mfa/totp')&&typeof entry.timestamp==='number'&&Number.isInteger(entry.timestamp)&&entry.timestamp<=now&&entry.timestamp>=now-900;
  });
 }catch{return false;}
}
async function post(path:string,body:object,token?:string):Promise<unknown>{
 let response:Response;
 try{
  response=await fetch(path,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error'});
 }catch{throw new ChildAccountFailure('network');}
 if(!response.ok){
  if(response.status===403)throw new ChildAccountFailure(token&&sessionHasRecentAuth(token)?'unavailable':'recent-auth');
  if(response.status===401)throw new ChildAccountFailure('recent-auth');
  if(response.status===429)throw new ChildAccountFailure('rate-limited');
  if(response.status===400)throw new ChildAccountFailure('invalid');
  throw new ChildAccountFailure('unavailable');
 }
 try{return await response.json();}catch{throw new ChildAccountFailure('unavailable');}
}
async function parentToken(client:SupabaseClient,parentId:string):Promise<string>{
 const [user,session]=await Promise.all([client.auth.getUser(),client.auth.getSession()]);
 if(!uid(parentId)||user.error||user.data.user?.id!==parentId||session.error||session.data.session?.user.id!==parentId||!session.data.session.access_token)throw new ChildAccountFailure('recent-auth');
 return session.data.session.access_token;
}
async function stillParent(client:SupabaseClient,parentId:string){const result=await client.auth.getUser();if(result.error||result.data.user?.id!==parentId)throw new ChildAccountFailure('recent-auth');}
/** These adapters are not enabled by default. The deployed Worker currently
 * returns 503: do not enable until the server and Auth/RLS release gates pass. */
export function createChildAccountService(client:SupabaseClient,parentId:string):ChildAccountService {
 return {
  async notice(){await parentToken(client,parentId);const {data,error}=await client.rpc('child_account_notice');await stillParent(client,parentId);
   if(error||!Array.isArray(data)||data.length!==1||!record(data[0])||typeof data[0].version!=='string'||!/^[a-zA-Z0-9._-]{1,64}$/.test(data[0].version)||typeof data[0].notice_ka!=='string'||data[0].notice_ka.length<100||data[0].notice_ka.length>20000)throw new Error('Unavailable');
   return {version:data[0].version,notice:data[0].notice_ka};},
  async list(){const token=await parentToken(client,parentId),data=await post('/api/child/list',{},token);await stillParent(client,parentId);
   if(!record(data)||!Array.isArray(data.children)||data.children.length>100)throw new ChildAccountFailure('unavailable');
   const children=data.children.map((value:unknown):ManagedChild=>{if(!record(value)||typeof value.id!=='string'||!uid(value.id)||typeof value.name!=='string'||!value.name.trim()||value.name.length>100||typeof value.username!=='string'||!/^[a-z0-9_]{4,24}$/.test(value.username))throw new ChildAccountFailure('unavailable');return {id:value.id,name:value.name,username:value.username};});
   try{const {data:gradeRows}=await client.rpc('parent_review_children');if(Array.isArray(gradeRows)){const grades=new Map(gradeRows.map((row:unknown)=>record(row)&&typeof row.student_id==='string'&&typeof row.grade==='number'?[row.student_id,row.grade]:null).filter(Boolean) as [string,number][]);for(const child of children)child.grade=grades.get(child.id)??null;}}catch{}
   return children;},
  async create(input){const token=await parentToken(client,parentId);await post('/api/child/create',{...input},token);await stillParent(client,parentId);},
  async reset(input){const token=await parentToken(client,parentId);
   // The claim is not retried blindly: an uncertain reset is released first, so a
   // later attempt is not refused by the one-pending rule. Released means the
   // reset did not finish, and the caller is told so.
   await post('/api/child/reset',{requestId:crypto.randomUUID(),...input},token);
   await stillParent(client,parentId);},
  async setGrade(childId,grade){await parentToken(client,parentId);
   const {error}=await client.rpc('set_child_grade',{p_child:childId,p_grade:grade});
   await stillParent(client,parentId);
   if(error)throw new ChildAccountFailure('unavailable');},
  async delete(childId){await parentToken(client,parentId);
   const requestId=typeof crypto.randomUUID==='function'?crypto.randomUUID():`${Date.now()}`;
   const {error}=await client.rpc('child_account_delete',{p_request:requestId,p_parent:parentId,p_child:childId,p_reason:''});
   await stillParent(client,parentId);
   if(error)throw new ChildAccountFailure('unavailable');},
  async pendingReset(childId){await parentToken(client,parentId);
   const {data,error}=await client.rpc('child_account_pending_reset',{p_child:childId});await stillParent(client,parentId);
   if(error||!Array.isArray(data)||data.length>1)throw new Error('Unavailable');
   if(!data.length)return null;
   const row=data[0];
   if(!record(row)||typeof row.request_id!=='string'||!uid(row.request_id)||typeof row.releasable_after!=='string'||Number.isNaN(Date.parse(row.releasable_after)))throw new Error('Unavailable');
   return {requestId:row.request_id,releasableAfter:row.releasable_after};},
  async releaseReset(childId){await parentToken(client,parentId);
   // Reading first keeps the release bound to a claim this parent actually has,
   // rather than to an id supplied by the page.
   const pending=await this.pendingReset(childId);
   if(!pending)return false;
   const {data,error}=await client.rpc('child_account_release_reset',{p_request:pending.requestId,p_parent:parentId,p_child:childId});
   await stillParent(client,parentId);
   if(error){if(String(error.message??'').includes('Too soon'))throw new Error('Too soon');throw new Error('Unavailable');}
   if(typeof data!=='string'||Number.isNaN(Date.parse(data)))throw new Error('Unavailable');
   return true;},
  async reauthenticate(input){
   const {data,error}=await client.auth.signInWithPassword({email:input.email,password:input.password});
   if(error||data.user?.id!==parentId)throw new ChildAccountFailure('recent-auth');
   const session=await client.auth.getSession();
   if(session.error||session.data.session?.user.id!==parentId||!session.data.session.access_token)throw new ChildAccountFailure('recent-auth');
  }
 };
}
/** Child sign-in must not intentionally replace a parent session. Concurrent
 * tabs still require an independently reviewed account-switching strategy. */
export function createChildSignInService(client:SupabaseClient):ChildSignInService {
 return {async signIn(input){
  const before=await client.auth.getSession();if(before.error||before.data.session)throw new Error('Unavailable');
  const data=await post('/api/child/login',input);
  if(!record(data)||typeof data.accessToken!=='string'||!data.accessToken||typeof data.refreshToken!=='string'||!data.refreshToken)throw new Error('Unavailable');
  const again=await client.auth.getSession();if(again.error||again.data.session)throw new Error('Unavailable');
  const result=await client.auth.setSession({access_token:data.accessToken,refresh_token:data.refreshToken});
  if(result.error||!result.data.session||!result.data.user)throw new Error('Unavailable');
 }};
}
