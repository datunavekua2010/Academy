import type {SupabaseClient} from '@supabase/supabase-js';
import type {ChildAccountService,ChildSignInService,ManagedChild} from './ChildAccountReview';
const uid=(v:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
function record(value:unknown):value is Record<string,unknown>{return !!value&&typeof value==='object'&&!Array.isArray(value);}
async function post(path:string,body:object,token?:string):Promise<unknown>{
 const response=await fetch(path,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error'});
 if(!response.ok)throw new Error('Unavailable');return response.json();
}
async function parentToken(client:SupabaseClient,parentId:string):Promise<string>{
 const [user,session]=await Promise.all([client.auth.getUser(),client.auth.getSession()]);
 if(!uid(parentId)||user.error||user.data.user?.id!==parentId||session.error||session.data.session?.user.id!==parentId||!session.data.session.access_token)throw new Error('Unavailable');
 return session.data.session.access_token;
}
async function stillParent(client:SupabaseClient,parentId:string){const result=await client.auth.getUser();if(result.error||result.data.user?.id!==parentId)throw new Error('Unavailable');}
/** These adapters are not enabled by default. The deployed Worker currently
 * returns 503: do not enable until the server and Auth/RLS release gates pass. */
export function createChildAccountService(client:SupabaseClient,parentId:string):ChildAccountService {
 return {
  async notice(){await parentToken(client,parentId);const {data,error}=await client.rpc('child_account_notice');await stillParent(client,parentId);
   if(error||!Array.isArray(data)||data.length!==1||!record(data[0])||typeof data[0].version!=='string'||!/^[a-zA-Z0-9._-]{1,64}$/.test(data[0].version)||typeof data[0].notice_ka!=='string'||data[0].notice_ka.length<100||data[0].notice_ka.length>20000)throw new Error('Unavailable');
   return {version:data[0].version,notice:data[0].notice_ka};},
  async list(){const token=await parentToken(client,parentId),data=await post('/api/child/list',{},token);await stillParent(client,parentId);
   if(!record(data)||!Array.isArray(data.children)||data.children.length>100)throw new Error('Unavailable');
   return data.children.map((value:unknown):ManagedChild=>{if(!record(value)||typeof value.id!=='string'||!uid(value.id)||typeof value.name!=='string'||!value.name.trim()||value.name.length>100||typeof value.username!=='string'||!/^[a-z0-9_]{4,24}$/.test(value.username))throw new Error('Unavailable');return {id:value.id,name:value.name,username:value.username};});},
  async create(input){const token=await parentToken(client,parentId);await post('/api/child/create',{requestId:crypto.randomUUID(),...input},token);await stillParent(client,parentId);},
  async reset(input){const token=await parentToken(client,parentId);
   // The claim is not retried blindly: an uncertain reset is released first, so a
   // later attempt is not refused by the one-pending rule. Released means the
   // reset did not finish, and the caller is told so.
   await post('/api/child/reset',{requestId:crypto.randomUUID(),...input},token);
   await stillParent(client,parentId);},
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
   return true;}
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
