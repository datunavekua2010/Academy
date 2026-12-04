import {useEffect,useRef,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
type RecordRow={childId:string;name:string;version:string;state:'granted'|'withdrawn';revision:number};
const id=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
/** Read and withdraw only the current user's recorded child-account consent,
 * including after their parent role or relationship is removed. */
export function ChildConsentRecords({client,parentId}:{client:SupabaseClient;parentId:string}){
 const [rows,setRows]=useState<RecordRow[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[selected,setSelected]=useState<string|null>(null),[confirmed,setConfirmed]=useState(false);
 const request=useRef<string|null>(null),generation=useRef(0),pending=useRef(false);
 const load=async()=>{const n=++generation.current;try{
  const user=await client.auth.getUser();if(user.error||user.data.user?.id!==parentId)throw new Error('Unavailable');
  const {data,error}=await client.rpc('child_account_my_consents');if(error||!Array.isArray(data)||data.length>100)throw new Error('Unavailable');
  const result:RecordRow[]=data.map((r:Record<string,unknown>)=>{const revision=typeof r.revision==='string'?Number(r.revision):r.revision;if(!id(r.child_id)||typeof r.child_name!=='string'||!r.child_name||typeof r.notice_version!=='string'||!/^[a-zA-Z0-9._-]{1,64}$/.test(r.notice_version)||(r.state!=='granted'&&r.state!=='withdrawn')||typeof revision!=='number'||!Number.isSafeInteger(revision)||revision<1)throw new Error('Unavailable');return {childId:r.child_id,name:r.child_name,version:r.notice_version,state:r.state,revision};});
  const after=await client.auth.getUser();if(after.error||after.data.user?.id!==parentId)throw new Error('Unavailable');if(n===generation.current){setRows(result);setError('');}
 }catch{if(n===generation.current){setRows([]);setError('თანხმობის ჩანაწერები მიუწვდომელია.');}}};
 useEffect(()=>{void load();return()=>{generation.current++;};},[client,parentId]);
 const withdraw=async(row:RecordRow)=>{if(pending.current||!confirmed||!globalThis.crypto?.randomUUID)return;if(!request.current)request.current=crypto.randomUUID();pending.current=true;setBusy(true);setError('');
  try{const user=await client.auth.getUser();if(user.error||user.data.user?.id!==parentId)throw new Error('Unavailable');const result=await client.rpc('child_account_withdraw',{p_request:request.current,p_child:row.childId,p_revision:row.revision,p_confirmed:true});if(result.error||Number(result.data)!==row.revision+1)throw new Error('Unavailable');request.current=null;setSelected(null);setConfirmed(false);await load();}
  catch{setError('შედეგი ვერ დადასტურდა. გაიმეორეთ იგივე მოთხოვნა ან განაახლეთ ჩანაწერები.');}finally{pending.current=false;setBusy(false);}};
 return <section><h2>ბავშვის ანგარიშის თანხმობა</h2>{error&&<p role="alert">{error}</p>}<button type="button" disabled={busy} onClick={()=>{request.current=null;setSelected(null);setConfirmed(false);void load();}}>ჩანაწერების განახლება</button>
 {rows.length===0?<p>ჩანაწერები არ მოიძებნა.</p>:<ul>{rows.map(row=><li key={row.childId}>{row.name} · {row.version} · {row.state==='granted'?'თანხმობა გაცემულია':'თანხმობა გამოთხოვილია'}
 {row.state==='granted'&&(selected===row.childId?<div><p>თანხმობის გამოთხოვა შეაჩერებს ამ ბავშვის ანგარიშზე წვდომას და გააუქმებს თქვენს კავშირს.</p><label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} /> ვადასტურებ თანხმობის გამოთხოვას.</label><button type="button" disabled={!confirmed||busy} onClick={()=>void withdraw(row)}>თანხმობის გამოთხოვა</button></div>:<button type="button" disabled={busy} onClick={()=>{setSelected(row.childId);request.current=null;setConfirmed(false);}}>თანხმობის მართვა</button>)}
 </li>)}</ul>}</section>;
}
