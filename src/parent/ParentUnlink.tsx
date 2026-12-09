import {useEffect,useRef,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {ParentChild} from './data';

const validId=(id:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
/** The request ID is kept unchanged on an uncertain response. A server retry
 * is historical and cannot unlink a relationship established later. */
export function ParentUnlink({client,parentId,child,onUnlinked}:{client:SupabaseClient;parentId:string;child:ParentChild;onUnlinked:()=>void}) {
 const [confirming,setConfirming]=useState(false),[busy,setBusy]=useState(false),[uncertain,setUncertain]=useState(false);
 const request=useRef<string|null>(null),pending=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const unlink=async()=>{
  if(pending.current||!validId(parentId)||!validId(child.studentId))return;
  if(!request.current){if(!globalThis.crypto?.randomUUID)return;request.current=globalThis.crypto.randomUUID();}
  pending.current=true;setBusy(true);setUncertain(false);
  try{
   const before=await client.auth.getUser();if(before.error||before.data.user?.id!==parentId)throw new Error('Unavailable');
   const result=await client.rpc('parent_unlink_child',{p_request:request.current,p_student:child.studentId});
   if(result.error||result.data!=='unlinked')throw new Error('Unavailable');
   const after=await client.auth.getUser();if(after.error||after.data.user?.id!==parentId)throw new Error('Unavailable');
   if(alive.current)onUnlinked();
  }catch{if(alive.current)setUncertain(true);}
  finally{pending.current=false;if(alive.current)setBusy(false);}
 };
 return <div className="parent-unlink">
  {!confirming?<button className="btn-secondary" type="button" onClick={()=>setConfirming(true)}>კავშირის გაუქმება</button>:
   <div><p>გაუქმდეს კავშირი მოსწავლესთან: {child.name}? ეს არ შლის მოსწავლის ანგარიშს ან მონაცემებს.</p>
    <button className="btn-danger" type="button" disabled={busy} onClick={()=>void unlink()}>{busy?'მუშავდება…':uncertain?'იგივე მოთხოვნის გამეორება':'კავშირის გაუქმების დადასტურება'}</button>
    {!uncertain&&<button className="btn-secondary" type="button" disabled={busy} onClick={()=>setConfirming(false)}>დაბრუნება</button>}
    {uncertain&&<p role="alert" className="dash-empty">შედეგი ვერ დადასტურდა. გაიმეორეთ იგივე მოთხოვნა ან განაახლეთ სია.</p>}
   </div>}
 </div>;
}
