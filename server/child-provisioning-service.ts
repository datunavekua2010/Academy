/**
 * Server-only, REVIEW-ONLY pending child provisioning against Supabase.
 * Not wired to a Worker. This does not create a usable child account, link a
 * guardian, collect a chosen password, issue a session, or grant consent.
 *
 * The client must be constructed on the server with the existing privileged
 * credential; never import this module into browser code. The companion SQL is
 * a disabled review candidate, not a production migration. Auth/DB operations
 * cannot share a transaction, so uncertain claims stay claimed for operator
 * reconciliation and are never automatically repeated or activated.
 */
import type {SupabaseClient} from '@supabase/supabase-js';

export type PendingChildRequest = {
 token:string;
 requestId:string;
 username:string;
 name:string;
 relationship:'parent'|'legal_guardian';
 declared:true;
};
export type PendingChildResult = {status:'pending_review'|'reconciliation_required'};

const uid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const address=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{32}@child\.invalid$/.test(v);
const validUsername=(v:unknown):v is string=>typeof v==='string'&&/^[a-z0-9_]{4,24}$/.test(v);
const unavailable=()=>new Error('Unavailable');
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
// No user-selected password is accepted, logged or stored. A provider-created
// identity receives a randomly generated throwaway credential and a ban. It is
// never activated by this service. Provider ban semantics require real testing.
function randomSecret():string {
 const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}

export function createPendingChildProvisioner(client:SupabaseClient) {
 return async function requestPending(input:PendingChildRequest):Promise<PendingChildResult> {
  if(!obj(input)||Object.keys(input).sort().join(',')!=='declared,name,relationship,requestId,token,username'||typeof input.token!=='string'||!input.token||input.token.length>16384||/\s/.test(input.token)
    ||!uid(input.requestId)||!validUsername(input.username)||typeof input.name!=='string'||input.name!==input.name.trim()
    ||input.name.length<1||input.name.length>100||!['parent','legal_guardian'].includes(input.relationship)||input.declared!==true)throw unavailable();
  // Never trust a browser-supplied actor ID or a decoded-only JWT.
  let parentId:string;
  try {
   const result=await client.auth.getUser(input.token),user=result.data?.user;
   const bannedUntil=user?.banned_until;
   if(result.error||!user||!uid(user.id)||!user.email_confirmed_at||user.is_anonymous===true||user.deleted_at
      ||(bannedUntil!=null&&(!Number.isFinite(Date.parse(bannedUntil))||Date.parse(bannedUntil)>Date.now())))throw unavailable();
   parentId=user.id;
  } catch {throw unavailable();}
  let reservation:{child_id:string;internal_email:string;state:'reserved'|'claimed'|'pending_review'};
  try {
   const result=await client.rpc('review_child_reserve',{p_request:input.requestId,p_parent:parentId,p_username:input.username,p_name:input.name,p_relationship:input.relationship,p_declared:true});
   const data=result.data;
   if(result.error||!Array.isArray(data)||data.length!==1||!obj(data[0]))throw unavailable();
   const row=data[0];
   if(!uid(row.child_id)||!address(row.internal_email)||typeof row.state!=='string'||!['reserved','claimed','pending_review'].includes(row.state))throw unavailable();
   reservation={child_id:row.child_id,internal_email:row.internal_email,state:row.state as typeof reservation.state};
  } catch {throw unavailable();}
  if(reservation.state==='pending_review')return {status:'pending_review'};
  if(reservation.state==='claimed')return {status:'reconciliation_required'};

  // Claim outcome can be uncertain even on a network error: never invoke Auth
  // unless a single-use claim explicitly succeeds, and never retry that claim.
  try {
   const claim=await client.rpc('review_child_claim',{p_request:input.requestId,p_parent:parentId});
   if(claim.error||claim.data!==true)return {status:'reconciliation_required'};
  } catch {return {status:'reconciliation_required'};}
  try {
   const result=await client.auth.admin.createUser({id:reservation.child_id,email:reservation.internal_email,
    email_confirm:true,password:randomSecret(),ban_duration:'8760h'});
   const user=result.data?.user;
   // The DB verifies the banned row again during finish. An unexpected or lost
   // provider response is uncertain: never retry Auth or delete automatically.
   const banEnd=typeof user?.banned_until==='string'?Date.parse(user.banned_until):NaN;
   if(result.error||!user||user.id!==reservation.child_id||user.email!==reservation.internal_email
      ||!user.email_confirmed_at||!Number.isFinite(banEnd)||banEnd<=Date.now()+2*60*60*1000)return {status:'reconciliation_required'};
   const finish=await client.rpc('review_child_finish_pending',{p_request:input.requestId,p_parent:parentId});
   if(finish.error||finish.data!=='pending_review')return {status:'reconciliation_required'};
   return {status:'pending_review'};
  } catch {return {status:'reconciliation_required'};}
 };
}
