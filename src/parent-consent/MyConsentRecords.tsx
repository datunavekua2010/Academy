import {useEffect,useMemo,useRef,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {createConsentReviewService,listMyConsentRecords,type ConsentRecord} from './service';

/** Staging-only self-service list; RPC access remains subject to server checks. */
export function MyConsentRecords({client,parentId}:{client:SupabaseClient;parentId:string}) {
 const [rows,setRows]=useState<ConsentRecord[]>([]),[error,setError]=useState(''),[counter,setCounter]=useState(0),[loading,setLoading]=useState(true);
 const generation=useRef(0);const service=useMemo(()=>createConsentReviewService(client,parentId),[client,parentId]);
 useEffect(()=>{const n=++generation.current;setRows([]);setError('');setLoading(true);void listMyConsentRecords(client,parentId).then(result=>{if(n===generation.current){setRows(result);setLoading(false);}},()=>{if(n===generation.current){setError('მონაცემების ჩატვირთვა ვერ მოხერხდა.');setLoading(false);}});return()=>{generation.current++;};},[client,parentId,counter]);
 const reload=()=>setCounter(x=>x+1);
 return <section><h2>ჩემი თანხმობები</h2>{loading&&<p role="status">იტვირთება…</p>}{error&&<><p role="alert">{error}</p><button type="button" onClick={reload}>ხელახლა ჩატვირთვა</button></>}{!loading&&!error&&rows.length===0&&<p>თანხმობის ჩანაწერები არ მოიძებნა.</p>}
 {rows.map(row=><Record key={`${row.childId}:${row.purpose}:${row.revision}`} row={row} onChange={reload} change={service.change}/>)}
 </section>;
}
function Record({row,onChange,change}:{row:ConsentRecord;onChange:()=>void;change:ReturnType<typeof createConsentReviewService>['change']}) {
 const [checked,setChecked]=useState(false),[busy,setBusy]=useState(false),[uncertain,setUncertain]=useState(false);const pending=useRef(false),alive=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const withdraw=async()=>{if(!checked||pending.current||uncertain||!globalThis.crypto?.randomUUID)return;pending.current=true;setBusy(true);try{await change({requestId:crypto.randomUUID(),childId:row.childId,purpose:row.purpose,version:row.version,action:'withdraw',expectedRevision:row.revision,confirmed:true});if(alive.current)onChange();}catch{if(alive.current){setChecked(false);setUncertain(true);}}finally{pending.current=false;if(alive.current)setBusy(false);}};
 return <div><p>ბავშვის ანგარიშის ნომერი: {row.childId}</p><p>მიზანი: {row.purpose} · ვერსია: {row.version}</p><p>სტატუსი: {row.state==='granted'?'თანხმობა გაცემულია':'თანხმობა გამოთხოვილია'}</p>{row.state==='granted'&&<><label><input type="checkbox" checked={checked} disabled={busy||uncertain} onChange={e=>setChecked(e.target.checked)}/> ვადასტურებ თანხმობის გამოთხოვას.</label><button type="button" disabled={!checked||busy||uncertain} onClick={()=>void withdraw()}>თანხმობის გამოთხოვა</button></>}{uncertain&&<><p role="alert">შედეგი ვერ დადასტურდა. ხელახლა ჩატვირთეთ.</p><button type="button" onClick={onChange}>ხელახლა ჩატვირთვა</button></>}</div>;
}
