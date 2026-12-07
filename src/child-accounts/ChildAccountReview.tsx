import { useEffect, useRef, useState, type FormEvent } from 'react';

/** Review UI contract only. A real server adapter must independently verify
 * identity, guardianship, current links, child-only roles and rate limits. */
export type ManagedChild = { id:string; name:string; username:string };
export type ChildAccountService = {
 list():Promise<ManagedChild[]>;
 notice():Promise<{version:string;notice:string}>;
 create(input:{name:string;username:string;password:string;relationship:'parent'|'legal_guardian';noticeVersion:string;declared:true;consented:true}):Promise<void>;
 reset(input:{childId:string;password:string}):Promise<void>;
 /** A reset that never finished leaves the child locked out until it is
  * released. Null means nothing is pending. */
 pendingReset(childId:string):Promise<{requestId:string;releasableAfter:string}|null>;
 releaseReset(childId:string):Promise<boolean>;
};
export type ChildSignInService = { signIn(input:{username:string;password:string}):Promise<void> };
const usernameValid=(username:string)=>/^[a-z0-9_]{4,24}$/.test(username);
const passwordValid=(password:string)=>password.length>=10 && password.length<=128;

/** Null service is the only shipped configuration; no credentials are collected
 * while the server and guardian authorization are unavailable. */
export function ChildAccountManager({service=null}:{service?:ChildAccountService|null}) {
 const [children,setChildren]=useState<ManagedChild[]>([]), [name,setName]=useState(''), [username,setUsername]=useState(''), [password,setPassword]=useState('');
 const [childId,setChildId]=useState(''), [resetPassword,setResetPassword]=useState(''), [stuck,setStuck]=useState<string|null>(null);
 const [notice,setNotice]=useState<{version:string;notice:string}|null>(null),[relationship,setRelationship]=useState<'parent'|'legal_guardian'>('parent'),[declared,setDeclared]=useState(false),[consented,setConsented]=useState(false);
 const [busy,setBusy]=useState(false), [message,setMessage]=useState('');
 const pending=useRef(false), alive=useRef(false), request=useRef(0);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;request.current++;};},[]);
 useEffect(()=>{
  const id=++request.current;setChildren([]);setChildId('');setPassword('');setResetPassword('');setNotice(null);setDeclared(false);setConsented(false);setMessage('');setBusy(false);pending.current=false;
  if(!service)return;
  void service.notice().then(value=>{if(alive.current&&id===request.current)setNotice(value);},()=>{if(alive.current&&id===request.current)setMessage('თანხმობის შეტყობინება მიუწვდომელია.');});
  void service.list().then(rows=>{if(alive.current&&id===request.current)setChildren(rows);},()=>{if(alive.current&&id===request.current)setMessage('მოსწავლის ანგარიშები ვერ ჩაიტვირთა.');});
  return()=>{request.current++;};
 },[service]);
 if(!service)return <section aria-labelledby="child-account-title"><h2 id="child-account-title">ბავშვის ანგარიში</h2><p>ეს ფუნქცია ჯერ მიუწვდომელია. დაგეგმილია, რომ მშობელი შექმნის ბავშვის ანგარიშს და შეურჩევს მომხმარებლის სახელსა და პაროლს. ამ მონაცემებით ბავშვი საკუთარი ელფოსტის გარეშე შევა. პაროლის ნახვა შეუძლებელი იქნება, მაგრამ მშობელს შეეძლება მისი შეცვლა.</p></section>;
 const create=async(event:FormEvent)=>{
  event.preventDefault(); const normalized=username.trim().toLowerCase(), cleanName=name.trim();
  if(pending.current || !cleanName || cleanName.length>100 || !usernameValid(normalized) || !passwordValid(password) || !notice || !declared || !consented)return;
  pending.current=true;setBusy(true);setMessage('');const generation=++request.current;const secret=password;setPassword('');
  try {await service.create({name:cleanName,username:normalized,password:secret,relationship,noticeVersion:notice.version,declared:true,consented:true});const rows=await service.list();if(alive.current&&generation===request.current){setChildren(rows);setName('');setUsername('');setDeclared(false);setConsented(false);setMessage('მოსწავლის ანგარიში შეიქმნა.');}}
  catch {if(alive.current&&generation===request.current)setMessage('ანგარიშის შექმნა ვერ დადასტურდა. შეამოწმეთ ანგარიშების სია ხელახლა ცდამდე.');}
  finally {if(alive.current&&generation===request.current){pending.current=false;setPassword('');setBusy(false);}}
 };
 const reset=async(event:FormEvent)=>{
  event.preventDefault();if(pending.current || !children.some(child=>child.id===childId) || !passwordValid(resetPassword))return;
  pending.current=true;setBusy(true);setMessage('');const generation=++request.current;const secret=resetPassword;setResetPassword('');
  try {await service.reset({childId,password:secret});if(alive.current&&generation===request.current)setMessage('პაროლი განახლდა.');}
  catch {
   // A failed reset can leave a claim that blocks the child entirely. Say so,
   // and offer the release, instead of only reporting that it did not work.
   if(alive.current&&generation===request.current){
    setMessage('პაროლის შეცვლა ვერ დადასტურდა.');
    void service.pendingReset(childId).then(p=>{if(alive.current&&generation===request.current)setStuck(p?.requestId??null);},()=>{});
   }
  }
  finally {if(alive.current&&generation===request.current){pending.current=false;setResetPassword('');setBusy(false);}}
 };
 const release=async()=>{
  if(pending.current||!stuck)return;
  pending.current=true;setBusy(true);setMessage('');
  try {await service.releaseReset(childId);setStuck(null);setMessage('დაუსრულებელი შეცვლა გაუქმდა. ბავშვს ისევ შეუძლია შესვლა.');}
  catch(e){setMessage(e instanceof Error&&e.message==='Too soon'?'ჯერ კიდევ ადრეა. სცადეთ რამდენიმე წუთში.':'გაუქმება ვერ დადასტურდა.');}
  finally {pending.current=false;setBusy(false);}
 };
 return <section aria-labelledby="child-account-title"><h2 id="child-account-title">ბავშვის ანგარიში</h2>
  <form onSubmit={event=>void create(event)}><fieldset disabled={busy}><legend>მოსწავლის ანგარიშის შექმნა</legend>
   <label>მოსწავლის სახელი<input value={name} onChange={e=>setName(e.target.value)} maxLength={100} required /></label>
   <label>მომხმარებლის სახელი<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="off" minLength={4} maxLength={24} pattern="[A-Za-z0-9_]{4,24}" required /></label><small>4–24 ლათინური ასო, ციფრი ან ქვედა ტირე.</small>
   <label>საწყისი პაროლი<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={10} maxLength={128} autoComplete="new-password" required /></label>
   {notice ? <><label>თქვენი კავშირი ბავშვთან<select value={relationship} onChange={e=>setRelationship(e.target.value as 'parent'|'legal_guardian')}><option value="parent">მშობელი</option><option value="legal_guardian">კანონიერი მეურვე</option></select></label>
   <label><input type="checkbox" checked={declared} onChange={e=>setDeclared(e.target.checked)} required /> ვაცხადებ, რომ ვარ ბავშვის მშობელი ან კანონიერი მეურვე.</label>
   <p style={{whiteSpace:'pre-wrap'}}>{notice.notice}</p><p>შეტყობინების ვერსია: {notice.version}</p>
   <label><input type="checkbox" checked={consented} onChange={e=>setConsented(e.target.checked)} required /> ვეთანხმები ამ შეტყობინებაში აღწერილ დამუშავებას.</label></>:<p role="status">თანხმობის შეტყობინება მიუწვდომელია.</p>}
   <button type="submit" disabled={!notice||!declared||!consented}>ანგარიშის შექმნა</button></fieldset></form>
  {children.length>0&&<form onSubmit={event=>void reset(event)}><fieldset disabled={busy}><legend>ბავშვის პაროლის შეცვლა</legend>
   <label>მოსწავლე<select value={childId} onChange={e=>setChildId(e.target.value)} required><option value="">აირჩიეთ</option>{children.map(child=><option key={child.id} value={child.id}>{child.name} · {child.username}</option>)}</select></label>
   <label>ახალი პაროლი<input type="password" value={resetPassword} onChange={e=>setResetPassword(e.target.value)} minLength={10} maxLength={128} autoComplete="new-password" required /></label>
   <button type="submit">პაროლის განახლება</button></fieldset></form>}
  {stuck&&<div role="alert"><p>ბავშვის ანგარიში ახლა დაბლოკილია დაუსრულებელი პაროლის შეცვლის გამო. გააუქმეთ ის, რომ ბავშვმა ისევ შეძლოს შესვლა.</p>
   <button type="button" disabled={busy} onClick={()=>void release()}>დაუსრულებელი შეცვლის გაუქმება</button></div>}
  {message&&<p role="status">{message}</p>}
 </section>;
}

export function ChildSignIn({service=null}:{service?:ChildSignInService|null}) {
 const [username,setUsername]=useState(''), [password,setPassword]=useState(''), [busy,setBusy]=useState(false), [error,setError]=useState('');
 const pending=useRef(false), alive=useRef(false), generation=useRef(0);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;generation.current++;};},[]);
 useEffect(()=>{generation.current++;pending.current=false;setBusy(false);setPassword('');setError('');return()=>{generation.current++;};},[service]);
 if(!service)return <p className="login-preview-notice" role="status">მოსწავლის მომხმარებლის სახელითა და პაროლით შესვლა ჯერ მიუწვდომელია.</p>;
 const submit=async(event:FormEvent)=>{event.preventDefault();const normalized=username.trim().toLowerCase();
  if(pending.current||!usernameValid(normalized)||!passwordValid(password))return;
  pending.current=true;setBusy(true);setError('');const current=generation.current;const secret=password;setPassword('');
  try{await service.signIn({username:normalized,password:secret});}
  catch{if(alive.current&&current===generation.current)setError('შესვლა ვერ მოხერხდა. გადაამოწმეთ მონაცემები ან სცადეთ მოგვიანებით.');}
  finally{if(alive.current&&current===generation.current){pending.current=false;setPassword('');setBusy(false);}}
 };
 return <form className="recovery-form" onSubmit={event=>void submit(event)}><fieldset disabled={busy}><legend>მოსწავლის შესვლა</legend>
  <label>მომხმარებლის სახელი<input autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} minLength={4} maxLength={24} pattern="[A-Za-z0-9_]{4,24}" required /></label>
  <label>მოსწავლის პაროლი<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} minLength={10} maxLength={128} required /></label>
  {error&&<p role="alert">{error}</p>}<button type="submit">მოსწავლის შესვლა</button>
 </fieldset></form>;
}
