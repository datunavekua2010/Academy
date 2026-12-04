import type {SupabaseClient} from '@supabase/supabase-js';
import type {ConsentPurpose,ConsentReviewService} from './ConsentReview';

const uuid=(v:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const purpose=(v:string)=>/^[a-z][a-z0-9_]{1,63}$/.test(v);
const version=(v:string)=>/^[a-zA-Z0-9._-]{1,64}$/.test(v);
function revision(value:unknown):number {
  const n=typeof value==='number'?value:typeof value==='string'&&/^[0-9]+$/.test(value)?Number(value):NaN;
  if(!Number.isSafeInteger(n)||n<0)throw new Error('Unavailable');return n;
}
async function verifyUser(client:SupabaseClient, expected:string) {
  if(!uuid(expected))throw new Error('Unavailable');
  const {data,error}=await client.auth.getUser();
  if(error||data.user?.id!==expected)throw new Error('Unavailable');
}
/** Intended for an isolated staging environment only. The RPC verifies the
 * expected user server-side; this adapter is not an authorization boundary. */
export function createConsentReviewService(client:SupabaseClient,parentId:string):ConsentReviewService {
 return {
  async list(childId){
   if(!uuid(childId))throw new Error('Unavailable');await verifyUser(client,parentId);
   const {data,error}=await client.rpc('review_consent_notices',{p_expected_parent:parentId,p_student:childId});
   if(error||!Array.isArray(data)||data.length>100)throw new Error('Unavailable');
   const result:ConsentPurpose[]=data.map((value:unknown)=>{
    if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Unavailable');
    const row=value as Record<string,unknown>;
    if(typeof row.purpose!=='string'||!purpose(row.purpose)||typeof row.version!=='string'||!version(row.version)||typeof row.notice_ka!=='string'||row.notice_ka.length<100||row.notice_ka.length>20000||(row.state!=='not_recorded'&&row.state!=='granted'&&row.state!=='withdrawn')||(row.recorded_version!==null&&(typeof row.recorded_version!=='string'||!version(row.recorded_version))))throw new Error('Unavailable');
    const r=revision(row.revision);if((row.state==='not_recorded')!==(row.recorded_version===null)||((row.state==='not_recorded')!==(r===0)))throw new Error('Unavailable');
    return {purpose:row.purpose,version:row.version,notice:row.notice_ka,state:row.state,recordedVersion:row.recorded_version as string|null,revision:r};
   });
   if(new Set(result.map(x=>x.purpose)).size!==result.length)throw new Error('Unavailable');await verifyUser(client,parentId);return result;
  },
  async change(input){
   if(!uuid(input.requestId)||!uuid(input.childId)||!purpose(input.purpose)||!version(input.version)||(input.action!=='grant'&&input.action!=='withdraw')||!Number.isSafeInteger(input.expectedRevision)||input.expectedRevision<0||input.confirmed!==true)throw new Error('Unavailable');
   await verifyUser(client,parentId);
   const {data,error}=await client.rpc('review_consent_change',{p_expected_parent:parentId,p_request:input.requestId,p_student:input.childId,p_purpose:input.purpose,p_version:input.version,p_action:input.action,p_expected_revision:input.expectedRevision,p_confirmed:true});
   if(error||revision(data)!==input.expectedRevision+1)throw new Error('Unavailable');await verifyUser(client,parentId);
  }
 };
}

export type ConsentRecord={childId:string;purpose:string;version:string;state:'granted'|'withdrawn';revision:number;changedAt:string;withdrawnAt:string|null};
export async function listMyConsentRecords(client:SupabaseClient,parentId:string):Promise<ConsentRecord[]> {
 await verifyUser(client,parentId);
 const {data,error}=await client.rpc('review_my_consent_records',{p_expected_parent:parentId});
 if(error||!Array.isArray(data)||data.length>200)throw new Error('Unavailable');
 const rows:ConsentRecord[]=data.map((value:unknown)=>{
  if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Unavailable');const r=value as Record<string,unknown>;
  if(typeof r.student_id!=='string'||!uuid(r.student_id)||typeof r.purpose!=='string'||!purpose(r.purpose)||typeof r.version!=='string'||!version(r.version)||(r.state!=='granted'&&r.state!=='withdrawn')||typeof r.changed_at!=='string'||!Number.isFinite(Date.parse(r.changed_at))||(r.withdrawn_at!==null&&(typeof r.withdrawn_at!=='string'||!Number.isFinite(Date.parse(r.withdrawn_at))))||(r.state==='withdrawn')!==(r.withdrawn_at!==null))throw new Error('Unavailable');
  const n=revision(r.revision);if(n<1)throw new Error('Unavailable');return {childId:r.student_id,purpose:r.purpose,version:r.version,state:r.state,revision:n,changedAt:r.changed_at,withdrawnAt:r.withdrawn_at as string|null};
 });
 await verifyUser(client,parentId);return rows;
}
