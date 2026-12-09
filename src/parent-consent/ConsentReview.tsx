import {useEffect, useRef, useState} from 'react';

// Review-only adapter contract. Never enable without the server release gates.
export type ConsentPurpose = {purpose:string; version:string; notice:string; state:'not_recorded'|'granted'|'withdrawn'; recordedVersion:string|null; revision:number};
export type ConsentReviewService = {
  list(childId:string):Promise<ConsentPurpose[]>;
  change(input:{requestId:string;childId:string;purpose:string;version:string;action:'grant'|'withdraw';expectedRevision:number;confirmed:true}):Promise<void>;
};
export function ConsentReview({childId,service=null}:{childId:string;service?:ConsentReviewService|null}) {
  const [items,setItems]=useState<ConsentPurpose[]>([]),[error,setError]=useState(''),[revision,setRevision]=useState(0),[loading,setLoading]=useState(false);
  const generation=useRef(0);
  useEffect(()=>{
    const current=++generation.current;setItems([]);setError('');setLoading(!!service);
    if(service)void service.list(childId).then(rows=>{if(generation.current===current){setItems(rows);setLoading(false);}},()=>{if(generation.current===current){setError('თანხმობის მონაცემები მიუწვდომელია.');setLoading(false);}});
    return()=>{generation.current++;};
  },[childId,service,revision]);
  if(!service)return <section className="dash-panel"><h2>მშობლის თანხმობა</h2><p>თანხმობის მართვა ჯერ მიუწვდომელია. შეტყობინება და წესები ჯერ შესამოწმებელია.</p></section>;
  return <section className="dash-panel"><h2>მშობლის თანხმობა</h2>{error&&<><p role="alert" className="dash-empty">{error}</p><button type="button" onClick={()=>setRevision(r=>r+1)}>ხელახლა ჩატვირთვა</button></>}{loading&&<p role="status">იტვირთება…</p>}{!loading&&!error&&items.length===0&&<p>დამტკიცებული თანხმობის შეტყობინება არ არის ხელმისაწვდომი.</p>}
    {items.map(item=><ConsentPurposeForm key={`${childId}:${item.purpose}:${item.version}:${item.revision}`} item={item} childId={childId} service={service} onChanged={()=>setRevision(r=>r+1)}/>)}
  </section>;
}
function ConsentPurposeForm({item,childId,service,onChanged}:{item:ConsentPurpose;childId:string;service:ConsentReviewService;onChanged:()=>void}) {
 const [checked,setChecked]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[uncertain,setUncertain]=useState(false);
 const pending=useRef(false), alive=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const send=async(action:'grant'|'withdraw')=>{
  if(pending.current||uncertain||!checked||!globalThis.crypto?.randomUUID|| (action==='withdraw' && (!item.recordedVersion||item.state!=='granted')))return;
  pending.current=true;setBusy(true);setMessage('');
  try{await service.change({requestId:crypto.randomUUID(),childId,purpose:item.purpose,version:action==='grant'?item.version:item.recordedVersion!,action,expectedRevision:item.revision,confirmed:true});if(alive.current)onChanged();}
  catch{if(alive.current){setChecked(false);setUncertain(true);setMessage('შედეგი ვერ დადასტურდა. მონაცემები ხელახლა ჩატვირთეთ, სანამ ხელახლა ცდით.');}}
  finally{pending.current=false;if(alive.current)setBusy(false);}
 };
 return <div><h3>{item.purpose}</h3><p style={{whiteSpace:'pre-wrap'}}>{item.notice}</p><p>შეტყობინების ვერსია: {item.version}</p>
  <p>სტატუსი: {item.state==='granted'?(item.recordedVersion===item.version?'თანხმობა გაცემულია':'საჭიროა ახალი შეტყობინების განხილვა'):item.state==='withdrawn'?'თანხმობა გამოთხოვილია':'თანხმობა არ არის დაფიქსირებული'}</p>
  <label><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)} disabled={busy||uncertain}/> ვადასტურებ ჩემს არჩევანს ამ მიზნისთვის.</label>
  <button type="button" disabled={!checked||busy||uncertain} onClick={()=>void send('grant')}>თანხმობის დადასტურება</button>
  {item.state==='granted'&&<button type="button" disabled={!checked||busy||uncertain} onClick={()=>void send('withdraw')}>თანხმობის გამოთხოვა</button>}
  {message&&<><p role="alert" className="dash-empty">{message}</p><button type="button" onClick={onChanged}>ხელახლა ჩატვირთვა</button></>}
 </div>;
}
