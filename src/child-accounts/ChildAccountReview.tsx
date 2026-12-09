import { useEffect, useRef, useState, type FormEvent } from 'react';
import '../styles/dashboard.css';

/** Review UI contract only. A real server adapter must independently verify
 * identity, guardianship, current links, child-only roles and rate limits. */
export type ManagedChild = { id:string; name:string; username:string; grade?:number | null };
/** Distinguishes a lost connection from a rejected security attestation so the
 * gateway's opaque {"error":"unavailable"} body never reaches a parent. */
export type ChildAccountFailureKind = 'network'|'recent-auth'|'unavailable'|'invalid'|'rate-limited';
export class ChildAccountFailure extends Error {
 constructor(readonly kind:ChildAccountFailureKind){super(kind);this.name='ChildAccountFailure';}
}
export type ChildAccountCreateInput = {
 requestId:string; name:string; username:string; password:string;
 relationship:'parent'|'legal_guardian'; noticeVersion:string; grade:number; declared:true; consented:true;
};
export type ChildAccountService = {
 list():Promise<ManagedChild[]>;
 notice():Promise<{version:string;notice:string}>;
 create(input:ChildAccountCreateInput):Promise<void>;
   reset(input:{childId:string;password:string}):Promise<void>;
  setGrade?(childId:string,grade:number):Promise<void>;
  delete?(childId:string):Promise<void>;

 /** A reset that never finished leaves the child locked out until it is
  * released. Null means nothing is pending. */
 pendingReset(childId:string):Promise<{requestId:string;releasableAfter:string}|null>;
 releaseReset(childId:string):Promise<boolean>;
 /** Re-establishes a recent password/totp authentication without leaving the
  * screen, so a stale consent read does not discard a filled-in form. */
 reauthenticate(input:{email:string;password:string}):Promise<void>;
};
export type ChildSignInService = { signIn(input:{username:string;password:string}):Promise<void> };
const usernameValid=(username:string)=>/^[a-z0-9_]{4,24}$/.test(username);
const passwordValid=(password:string)=>password.length>=10 && password.length<=128;
/** crypto.randomUUID is not available in every supported browser runtime. */
const newRequestId=():string=>{
 if(typeof crypto.randomUUID==='function')return crypto.randomUUID();
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 bytes[6]=(bytes[6]&0x0f)|0x40;bytes[8]=(bytes[8]&0x3f)|0x80;
 const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
};

const FAILURE_TEXT:Record<ChildAccountFailureKind,string> = {
 'recent-auth':'უსაფრთხოებისთვის გთხოვთ ხელახლა შეხვიდეთ სისტემაში, რომ გააგრძელოთ. თქვენ მიერ შევსებული მონაცემები აქ რჩება.',
 'unavailable':'ეს მოქმედება ახლა ვერ შესრულდა. სცადეთ მოგვიანებით.',
 'network':'სერვერთან დაკავშირება ვერ მოხერხდა. თქვენი მონაცემები აქ არის — სცადეთ ხელახლა.',
 'invalid':'შეამოწმეთ შეყვანილი მონაცემები და სცადეთ ხელახლა.',
 'rate-limited':'ძალიან ბევრი მცდელობა. დაელოდეთ რამდენიმე წუთს და სცადეთ ხელახლა.'
};

/** Null service is the only shipped configuration; no credentials are collected
 * while the server and guardian authorization are unavailable. */
export function ChildAccountManager({service=null}:{service?:ChildAccountService|null}) {
 const [children,setChildren]=useState<ManagedChild[]>([]);
 const [name,setName]=useState('');
 const [username,setUsername]=useState('');
 const [password,setPassword]=useState('');
 const [confirmation,setConfirmation]=useState('');
 const [relationship,setRelationship]=useState<'parent'|'legal_guardian'|'other'>('parent');
 const [grade,setGrade]=useState('');
 const [declared,setDeclared]=useState(false), [consented,setConsented]=useState(false);
 const [notice,setNotice]=useState<{version:string;notice:string}|null>(null), [noticeFailed,setNoticeFailed]=useState(false);
 const [failure,setFailure]=useState<ChildAccountFailureKind|null>(null), [message,setMessage]=useState(''), [formError,setFormError]=useState('');
 const [created,setCreated]=useState<{username:string}|null>(null);
 const [reauthOpen,setReauthOpen]=useState(false), [reauthEmail,setReauthEmail]=useState(''), [reauthPassword,setReauthPassword]=useState('');
 const [reauthBusy,setReauthBusy]=useState(false), [reauthFailed,setReauthFailed]=useState(false);
 const [childId,setChildId]=useState(''), [resetPassword,setResetPassword]=useState(''), [stuck,setStuck]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [gradeSelection,setGradeSelection]=useState<Record<string,string>>({});
 const pending=useRef(false), alive=useRef(false), request=useRef(0);
 // One submission attempt keeps one UUID across transport failures, because the
 // reservation ledger deduplicates on it. Editing any field starts a new attempt.
 const attemptId=useRef<string|null>(null), attemptFingerprint=useRef<string|null>(null);

 useEffect(()=>{alive.current=true;return()=>{alive.current=false;request.current++;};},[]);
 useEffect(()=>{
  const id=++request.current;pending.current=false;setChildren([]);setChildId('');setPassword('');setConfirmation('');setResetPassword('');
  setNotice(null);setNoticeFailed(false);setDeclared(false);setConsented(false);setFailure(null);setMessage('');setFormError('');setCreated(null);
  setReauthOpen(false);setReauthEmail('');setReauthPassword('');setReauthFailed(false);setBusy(false);
  attemptId.current=null;attemptFingerprint.current=null;
  if(!service)return;
  void service.notice().then(value=>{if(alive.current&&id===request.current)setNotice(value);},()=>{if(alive.current&&id===request.current)setNoticeFailed(true);});
  void service.list().then(rows=>{if(alive.current&&id===request.current)setChildren(rows);},()=>{if(alive.current&&id===request.current)setMessage('ბავშვის ანგარიშების სია ვერ ჩაიტვირთა.');});
  return()=>{request.current++;};
 },[service]);

 if(!service)return <section className="dash-panel" aria-labelledby="child-account-title"><h2 id="child-account-title">ბავშვის ანგარიში</h2>
  <p>ბავშვის ანგარიშის შექმნა ამ გარემოში ჩართული არ არის.</p></section>;

 const otherRelationship=relationship==='other';
 const canSubmit=!busy&&!pending.current&&notice!==null&&!otherRelationship&&grade!==''&&declared&&consented;

 const create=async(event:FormEvent)=>{
  event.preventDefault();
  const normalized=username.trim().toLowerCase(), cleanName=name.trim();
  if(!notice)return;
  const invalid=!cleanName||cleanName.length>100?'შეიყვანეთ ბავშვის სახელი (მაქსიმუმ 100 სიმბოლო).'
   :!usernameValid(normalized)?'მომხმარებლის სახელი უნდა შედგებოდეს 4–24 ლათინური ასოს, ციფრის ან ქვედა ტირისგან.'
   :!passwordValid(password)?'პაროლი უნდა შედგებოდეს მინიმუმ 10 სიმბოლოსგან.'
   :password!==confirmation?'პაროლები არ ემთხვევა.'
   :otherRelationship?'ანგარიშის შექმნა შესაძლებელია მხოლოდ მშობლის ან კანონიერი მეურვის მიერ.'
   :!declared||!consented?'გაგრძელებამდე მონიშნეთ ორივე დადასტურება.'
   :grade===''?'აირჩიეთ ბავშვის კლასი.'
   :null;
  if(invalid){setFormError(invalid);return;}
  if(busy||pending.current)return;
  setFormError('');
  const fingerprint=JSON.stringify([cleanName,normalized,password,confirmation,relationship,grade,declared,consented]);
  if(!attemptId.current||attemptFingerprint.current!==fingerprint){
   attemptId.current=newRequestId();
   attemptFingerprint.current=fingerprint;
  }
  const requestId=attemptId.current;
  pending.current=true;setBusy(true);setFailure(null);setMessage('');setCreated(null);
  const generation=++request.current;
  try {
   await service.create({requestId,name:cleanName,username:normalized,password,relationship:relationship as 'parent'|'legal_guardian',noticeVersion:notice.version,grade:Number(grade),declared:true,consented:true});
   if(!alive.current||generation!==request.current)return;
   // The credential itself is never rendered or kept after a completed create.
   attemptId.current=null;attemptFingerprint.current=null;
   setCreated({username:normalized});
   setName('');setUsername('');setPassword('');setConfirmation('');setDeclared(false);setConsented(false);
   setReauthOpen(false);setReauthPassword('');
   try{const rows=await service.list();if(alive.current&&generation===request.current)setChildren(rows);}
   catch{if(alive.current&&generation===request.current)setMessage('ანგარიში შეიქმნა, მაგრამ სია ვერ განახლდა.');}
  } catch(error) {
   if(!alive.current||generation!==request.current)return;
   // The form stays populated (including the password) so the retry can reuse
   // the same request UUID and the server can deduplicate it.
   setFailure(error instanceof ChildAccountFailure?error.kind:'network');
   if(!(error instanceof ChildAccountFailure&&error.kind==='recent-auth'))setReauthOpen(false);
  } finally {
   if(alive.current&&generation===request.current){pending.current=false;setBusy(false);}
  }
 };

 const signInAgain=async(event:FormEvent)=>{
  event.preventDefault();
  if(reauthBusy||!reauthEmail.trim()||!reauthPassword)return;
  setReauthBusy(true);setReauthFailed(false);
  try{
   await service.reauthenticate({email:reauthEmail.trim(),password:reauthPassword});
   if(!alive.current)return;
   setReauthOpen(false);setReauthPassword('');setFailure(null);
   setMessage('ხელახლა შეხვედით სისტემაში. შეგიძლიათ გააგრძელოთ ანგარიშის შექმნა.');
  }catch{if(alive.current)setReauthFailed(true);}
  finally{if(alive.current){setReauthBusy(false);setReauthPassword('');}}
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

 const changeGrade=async(childId:string)=>{
  if(busy||!service?.setGrade)return;
  const grade=Number(gradeSelection[childId]);
  if(!grade)return;
  setBusy(true);setMessage('');const generation=++request.current;
  try{await service.setGrade(childId,grade);if(alive.current&&generation===request.current){const rows=await service.list();if(alive.current&&generation===request.current)setChildren(rows);setMessage('კლასი განახლდა.');}}
  catch{if(alive.current&&generation===request.current)setMessage('კლასის შეცვლა ვერ დადასტურდა.');}
  finally{if(alive.current&&generation===request.current)setBusy(false);}
 };
 const removeChild=async(childId:string)=>{
  if(busy||!service?.delete)return;
  setBusy(true);setMessage('');const generation=++request.current;
  try{await service.delete(childId);if(alive.current&&generation===request.current){const rows=await service.list();if(alive.current&&generation===request.current)setChildren(rows);setMessage('ბავშვის ანგარიში წაიშალა.');}}
  catch{if(alive.current&&generation===request.current)setMessage('წაშლა ვერ დადასტურდა.');}
  finally{if(alive.current&&generation===request.current)setBusy(false);}
 };
 return <section className="dash-panel" aria-labelledby="child-account-title"><h2 id="child-account-title">ბავშვის ანგარიში</h2>
  <form onSubmit={event=>void create(event)} noValidate><fieldset disabled={busy}><legend>მოსწავლის ანგარიშის შექმნა</legend>
   <label>ბავშვის სახელი<input value={name} onChange={e=>{setName(e.target.value);setCreated(null);}} maxLength={100} required autoComplete="off" /></label>
   <label>მომხმარებლის სახელი (არა ელფოსტა)<input value={username} onChange={e=>{setUsername(e.target.value);setCreated(null);}} autoComplete="off" minLength={4} maxLength={24} pattern="[A-Za-z0-9_]{4,24}" required /></label>
   <small>ბავშვი ამ სახელით შევა სისტემაში. ეს ელფოსტის მისამართი არ არის და ელფოსტა საჭირო არ არის. გამოიყენეთ 4–24 ლათინური ასო, ციფრი ან ქვედა ტირე.</small>
   <label>პაროლი<input type="password" value={password} onChange={e=>{setPassword(e.target.value);setCreated(null);}} minLength={10} maxLength={128} autoComplete="new-password" required /></label>
   <label>პაროლის დადასტურება<input type="password" value={confirmation} onChange={e=>{setConfirmation(e.target.value);setCreated(null);}} minLength={10} maxLength={128} autoComplete="new-password" required /></label>
   {confirmation.length>0&&confirmation!==password&&<p role="alert" className="dash-empty">პაროლები არ ემთხვევა.</p>}
   <label>ბავშვის კლასი<select value={grade} onChange={e=>{setGrade(e.target.value);setCreated(null);}} required>
    <option value="">აირჩიეთ</option>
    <option value="1">I კლასი</option>
    <option value="2">II კლასი</option>
    <option value="3">III კლასი</option>
    <option value="4">IV კლასი</option>
    <option value="5">V კლასი</option>
    <option value="6">VI კლასი</option>
    <option value="7">VII კლასი</option>
   </select></label>
   <label>თქვენი კავშირი ბავშვთან<select value={relationship} onChange={e=>{setRelationship(e.target.value as 'parent'|'legal_guardian'|'other');setCreated(null);}}>
    <option value="parent">მშობელი</option>
    <option value="legal_guardian">კანონიერი მეურვე</option>
    <option value="other">სხვა</option>
   </select></label>
   {otherRelationship&&<p role="alert" className="dash-empty">ამ გვერდზე ანგარიშის შექმნა შესაძლებელია მხოლოდ მშობლის ან კანონიერი მეურვის მიერ. თუ სხვა კავშირი გაქვთ, დაუკავშირდით აკადემიას.</p>}
   {notice ? <>
    <p id="child-account-notice-heading"><strong>თანხმობის შეტყობინება</strong> <small>(ვერსია: {notice.version})</small></p>
    <div role="region" aria-labelledby="child-account-notice-heading" tabIndex={0}
      style={{maxHeight:'14rem',overflowY:'auto',whiteSpace:'pre-wrap',border:'1px solid #c8dcd2',borderRadius:'9px',padding:'12px 14px',background:'#fff'}}>{notice.notice}</div>
    <label><input type="checkbox" checked={declared} onChange={e=>{setDeclared(e.target.checked);setCreated(null);}} required /> წავიკითხე და გავიგე თანხმობის შეტყობინება</label>
    <label><input type="checkbox" checked={consented} onChange={e=>{setConsented(e.target.checked);setCreated(null);}} required /> ვარ ბავშვის მშობელი ან კანონიერი მეურვე და ვაძლევ თანხმობას</label>
   </> : noticeFailed ? <p role="alert" className="dash-empty">თანხმობის შეტყობინება ვერ ჩაიტვირთა. გვერდის განახლების გარეშე ანგარიშის შექმნა შესაძლებელი არ არის.</p> : <p role="status">თანხმობის შეტყობინება იტვირთება…</p>}
   {formError&&<p role="alert" className="dash-empty">{formError}</p>}
   <button className="btn-primary" type="submit" disabled={!canSubmit}>ანგარიშის შექმნა</button>
  </fieldset></form>

  {failure&&<div role="alert"><p>{FAILURE_TEXT[failure]}</p>
   {failure==='recent-auth'&&<>
    <button type="button" disabled={busy||reauthBusy} onClick={()=>setReauthOpen(open=>!open)}>ხელახლა შესვლა</button>
    {reauthOpen&&<form className="child-account-reauth" onSubmit={event=>void signInAgain(event)} noValidate><fieldset disabled={reauthBusy}>
     <label>ელფოსტა<input type="email" value={reauthEmail} onChange={e=>setReauthEmail(e.target.value)} autoComplete="username" required /></label>
     <label>პაროლი<input type="password" value={reauthPassword} onChange={e=>setReauthPassword(e.target.value)} autoComplete="current-password" required /></label>
     {reauthFailed&&<p role="alert" className="dash-empty">შესვლა ვერ დადასტურდა. გადაამოწმეთ ელფოსტა და პაროლი.</p>}
     <button type="submit" disabled={reauthBusy}>შესვლა და გაგრძელება</button>
    </fieldset></form>}
   </>}
  </div>}

  {created&&<div role="status">
   <p><strong>ბავშვის ანგარიში შეიქმნა.</strong></p>
   <p>ბავშვი სისტემაში შევა მომხმარებლის სახელით: <strong>{created.username}</strong> — ელფოსტის გარეშე.</p>
   <p>პაროლი ახლა არ ჩანს. მშობელს შეუძლია ბავშვის პაროლი მოგვიანებით შეცვალოს ქვემოთ მოცემული ფორმით.</p>
  </div>}

  {children.length>0&&<div className="child-grid">{children.map(child=><article className="child-card" key={child.id}>
   <button type="button" className="child-open" onClick={()=>setChildId(child.id)}>
    <span className="child-name">{child.name}</span>
    {child.grade!=null&&<span className="grade-badge">{child.grade} კლასი</span>}
    <span>{child.username}</span>
   </button>
   <div style={{display:'flex',gap:'8px',flexWrap:'wrap',alignItems:'center'}}>
    <button type="button" disabled={busy} onClick={()=>setChildId(child.id)}>პაროლის აღდგენა</button>
    <label>კლასი <select value={gradeSelection[child.id]??(child.grade!=null?String(child.grade):'')} onChange={e=>setGradeSelection(s=>({...s,[child.id]:e.target.value}))}>
     <option value="">აირჩიეთ</option>
     {[1,2,3,4,5,6,7,8].map(g=><option key={g} value={g}>{g} კლასი</option>)}
    </select></label>
    <button type="button" disabled={busy} onClick={()=>void changeGrade(child.id)}>კლასის შეცვლა</button>
    <button type="button" disabled={busy} onClick={()=>void removeChild(child.id)}>წაშლა</button>
   </div>
  </article>)}</div>}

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
  {error&&<p role="alert" className="dash-empty">{error}</p>}<button type="submit">მოსწავლის შესვლა</button>
 </fieldset></form>;
}
