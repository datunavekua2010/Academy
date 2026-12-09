import type {SupabaseClient} from '@supabase/supabase-js';
import * as Sentry from '@sentry/cloudflare';
import type {ChildGatewayService} from './child-account-gateway';
import {childAccountRateLimiter,verifiedChildParent} from './child-account-runtime';

type ChildCreate={requestId:string;name:string;username:string;password:string;relationship:'parent'|'legal_guardian';noticeVersion:string;grade:number;declared:true;consented:true};
const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const fail=(cause?:string)=>{const error=new Error('Unavailable');if(cause)error.cause=cause;return error;};
const passwordClasses=['abcdefghijkmnopqrstuvwxyz','ABCDEFGHJKLMNPQRSTUVWXYZ','23456789'];
// Base-256 rejection sampling keeps the choice uniform over the alphabet.
function pickIndexes(limit:number,count:number){const ceiling=256-(256%limit),out:number[]=[];while(out.length<count){const bytes=new Uint8Array(count*2);crypto.getRandomValues(bytes);for(const b of bytes)if(b<ceiling&&out.length<count)out.push(b%limit);}return out;}
function temporaryPassword(){
 const alphabet=passwordClasses.join('');
 // Place one character of each required class, fill to 32, then shuffle.
 const chars=passwordClasses.map(set=>set[pickIndexes(set.length,1)[0]]);
 for(const i of pickIndexes(alphabet.length,29))chars.push(alphabet[i]);
 const shuffle=new Uint8Array(chars.length);crypto.getRandomValues(shuffle);
 for(let i=chars.length-1;i>0;i-=1){const j=shuffle[i]%(i+1);const swap=chars[i];chars[i]=chars[j];chars[j]=swap;}
 return chars.join('');
}
/** The public Auth client must be isolated per request with persistence and
 * automatic token refresh disabled. The privileged client stays server-only. */
export function createSupabaseChildService(privileged:SupabaseClient,publicAuth:SupabaseClient,trustedNetwork:(request:Request)=>Promise<string|null>):ChildGatewayService {
 const rpc=async(name:string,params:Record<string,unknown>)=>{const {data,error}=await privileged.rpc(name,params);if(error)throw fail();return data;};
 const lookup=async(username:string)=>{
  const data=await rpc('child_account_login_target',{p_username:username});
  if(!Array.isArray(data)||data.length!==1||!obj(data[0])||!uuid(data[0].id)||typeof data[0].internal_email!=='string'||!/^[a-f0-9]{32}@child\.invalid$/.test(data[0].internal_email))return null;
  return {id:data[0].id,email:data[0].internal_email};
 };
 return {
  parent:verifiedChildParent(privileged),consumeRate:childAccountRateLimiter(privileged),trustedNetwork,
  async list(parentId){
   const data=await rpc('child_account_list',{p_parent:parentId});if(!Array.isArray(data)||data.length>100)throw fail();
   return data.map((row:unknown)=>{if(!obj(row)||!uuid(row.id)||typeof row.name!=='string'||!row.name.trim()||row.name.length>100||typeof row.username!=='string'||!/^[a-z0-9_]{4,24}$/.test(row.username))throw fail();return {id:row.id,name:row.name,username:row.username};});
  },
  async create(parentId,input:ChildCreate){
   const data=await rpc('child_account_reserve',{p_request:input.requestId,p_parent:parentId,p_username:input.username,p_name:input.name,p_relationship:input.relationship,p_notice_version:input.noticeVersion,p_declared:input.declared,p_consented:input.consented});
   if(!Array.isArray(data)||data.length!==1||!obj(data[0])||!uuid(data[0].child_id)||typeof data[0].internal_email!=='string'||!/^[a-f0-9]{32}@child\.invalid$/.test(data[0].internal_email))throw fail('reserve-failed');
   const row=data[0];
   // Never repeat an uncertain Auth create/unban or silently overwrite credentials.
   if(row.state!=='reserved')throw fail('reserve-failed');
   if(await rpc('child_account_claim',{p_request:input.requestId,p_parent:parentId})!==true)throw fail('claim-failed');
   let result;
   try {
    result=await privileged.auth.admin.createUser({id:row.child_id as string,email:row.internal_email as string,password:temporaryPassword(),email_confirm:true,ban_duration:'8760h',user_metadata:{terms_accepted:'true',terms_version:input.noticeVersion,role:'student'}});
   } catch(err:any) {
    console.error('[child-create] createUser failed',JSON.stringify({message:err?.message,status:err?.status,code:err?.code,name:err?.name}));
    Sentry.captureException(err,{tags:{cause:'create-user'}});
    throw err;
   }
   if(result.error)console.error('[child-create] createUser failed',JSON.stringify({message:result.error.message,status:(result.error as any).status,code:(result.error as any).code,name:result.error.name}));
   const user=result.data?.user,ban=typeof user?.banned_until==='string'?Date.parse(user.banned_until):NaN;
   if(result.error||!user||user.id!==row.child_id||user.email!==row.internal_email||!user.email_confirmed_at||!Number.isFinite(ban)||ban<=Date.now()+7200000)throw fail('create-user');
   // The user-selected password is installed only after confirming the
   // provider returned a banned identity. An uncertain result stays claimed.
   const credential=await privileged.auth.admin.updateUserById(row.child_id as string,{password:input.password});
   const credentialUser=credential.data?.user,credentialBan=typeof credentialUser?.banned_until==='string'?Date.parse(credentialUser.banned_until):NaN;
   if(credential.error||credentialUser?.id!==row.child_id||!Number.isFinite(credentialBan)||credentialBan<=Date.now()+7200000)throw fail('update-user');
   if(await rpc('child_account_finish',{p_request:input.requestId,p_parent:parentId})!=='ready')throw fail('finish-failed');
   if(await rpc('child_account_mark_active',{p_request:input.requestId,p_parent:parentId})!==true)throw fail('mark-active');
   const activation=await privileged.auth.admin.updateUserById(row.child_id as string,{ban_duration:'none'});
   if(activation.error||activation.data?.user?.id!==row.child_id||(activation.data.user.banned_until!=null&&(!Number.isFinite(Date.parse(activation.data.user.banned_until))||Date.parse(activation.data.user.banned_until)>Date.now())))throw fail('unban');
   const check=await rpc('child_account_reset_check',{p_parent:parentId,p_child:row.child_id});if(check!==true)throw fail('reset-check');
   // The child exists and is authorized; a grade failure must be visible without
   // rolling the reservation back, so the same request id can be retried.
   try{
    if(await rpc('set_child_grade',{p_child:row.child_id,p_grade:input.grade})!==true)throw fail();
   }catch(err:any){
    console.error('[child-create] set_child_grade failed',JSON.stringify({message:err?.message,status:err?.status,code:err?.code}));
    Sentry.captureException(err,{tags:{cause:'set-grade'}});
    throw fail();
   }
  },
  async reset(parentId,input){
   if(await rpc('child_account_claim_reset',{p_request:input.requestId,p_parent:parentId,p_child:input.childId})!==true)throw fail();
   const updated=await privileged.auth.admin.updateUserById(input.childId,{password:input.password});
   if(updated.error||updated.data?.user?.id!==input.childId)throw fail();
   if(await rpc('child_account_finish_reset',{p_request:input.requestId,p_parent:parentId,p_child:input.childId})!==true)throw fail();
  },
  async login(input){
   const target=await lookup(input.username);if(!target)return null;
   const result=await publicAuth.auth.signInWithPassword({email:target.email,password:input.password});
   if(result.error||!result.data.user||result.data.user.id!==target.id||!result.data.session)return null;
   const again=await lookup(input.username);if(!again||again.id!==target.id||again.email!==target.email)return null;
   return {accessToken:result.data.session.access_token,refreshToken:result.data.session.refresh_token};
  }
 };
}
