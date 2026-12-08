import {useEffect,useRef,useState,type FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Link,navigate} from '../router';
import {requestSignup,signupClient,type SignupRole} from '../lib/accountSignup';
import {supabaseConfiguration} from '../lib/supabase';
import './passwordRecovery.css';
import './signupConfirmation.css';
import type { ReactNode } from 'react';
import {useTurnstileReview} from './TurnstileReview';
import {POLICY_VERSION} from '../legal/policies';
export type SignupResult={ok:true}|{error:true};
const signupErrors:Record<string,string>={
 security_check_failed:'უსაფრთხოების შემოწმება ვერ მოხერხდა. სცადეთ მოგვიანებით.',
 captcha_failed:'უსაფრთხოების შემოწმება ვერ მოხერხდა. სცადეთ მოგვიანებით.',
 weak_password:'აირჩიეთ უფრო ძლიერი პაროლი.',
 email_address_invalid:'გადაამოწმეთ ელფოსტის მისამართი.',
 over_email_send_rate_limit:'ელფოსტის გაგზავნის ლიმიტი ამოიწურა. სცადეთ მოგვიანებით.',
 over_request_rate_limit:'მოთხოვნების ლიმიტი ამოიწურა. სცადეთ მოგვიანებით.',
 signup_disabled:'რეგისტრაცია ამჟამად მიუწვდომელია.',
 invalid_signup:'შეამოწმეთ ელფოსტა, პაროლი და არჩეული სივრცე.',
 terms_required:'დაადასტურეთ წესები და პირობები.',
};
export function SignupForm({client,appClient=supabaseConfiguration.client,initialRole='student'}:{client:SupabaseClient|null;appClient?:SupabaseClient|null;initialRole?:SignupRole}){
 const captcha=useTurnstileReview();
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[role,setRole]=useState<SignupRole>(initialRole),[adult,setAdult]=useState(false),[terms,setTerms]=useState(false),[busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState('');
 const pending=useRef(false);
 const [submittedEmail,setSubmittedEmail]=useState('');
 const submit=async(e:FormEvent)=>{e.preventDefault();if(!client||pending.current)return;
  if(!adult||!terms||password!==confirm){setError(!terms&&adult?'დაადასტურეთ წესები და პირობები.':'დაადასტურეთ მოთხოვნები და გადაამოწმეთ პაროლები.');return;}
  pending.current=true;setBusy(true);setError('');
  const requestedEmail=email.trim();
  try{
   const token=await captcha.verify({email:requestedEmail,password,role});
   const session=await requestSignup(client,requestedEmail,password,window.location.origin,window.location.pathname,token,role,Boolean(appClient),{version:POLICY_VERSION,accepted:terms});
   if(!session){setSubmittedEmail(requestedEmail);setDone(true);return;}
   if(!appClient)throw new Error('signup_unavailable');
   // Do not silently replace an existing, different signed-in account.
   const existing=await appClient.auth.getSession();
   if(existing.error||(existing.data.session&&existing.data.session.user.id!==session.user.id))throw new Error('signup_unavailable');
   const adopted=await appClient.auth.setSession({access_token:session.access_token,refresh_token:session.refresh_token});
   if(adopted.error||adopted.data.user?.id!==session.user.id)throw new Error('signup_unavailable');
   const persisted=await appClient.from('user_roles').select('role').eq('user_id',session.user.id).eq('role',role).maybeSingle();
   if(persisted.error||persisted.data?.role!==role)throw new Error('signup_unavailable');
   navigate(`/${role}`);
  }catch(e){const code=e instanceof Error?e.message:'';setError(signupErrors[code]??'რეგისტრაციის შედეგი ვერ დადასტურდა. შესაძლოა ანგარიში უკვე შეიქმნა. დაუკავშირდით აკადემიას.');}
  finally{captcha.reset();setPassword('');setConfirm('');pending.current=false;setBusy(false);}
 };
 if(done) return <ConfirmationLayout>
  <div className="signup-confirm-content" role="status">
   <ConfirmationIcon kind="mail" />
   <p className="signup-confirm-kicker">კიდევ ერთი ნაბიჯი</p>
   <h1>შეამოწმეთ ელფოსტა</h1>
   <p className="signup-confirm-lead">თუ რეგისტრაციის წერილი გამოგეგზავნათ, მოძებნეთ ის მისამართზე:</p>
   <p className="signup-confirm-email"><span aria-hidden="true">✉</span> <bdi>{submittedEmail}</bdi></p>
   <ol className="signup-confirm-steps">
    <li><span aria-hidden="true">1</span><div><strong>გახსენით წერილი</strong><p>თუ ვერ ხედავთ, შეამოწმეთ სპამის ან არასასურველი წერილების საქაღალდეც.</p></div></li>
    <li><span aria-hidden="true">2</span><div><strong>დაადასტურეთ ელფოსტა</strong><p>გახსენით წერილში მოცემული ბმული იმავე ბრაუზერსა და მოწყობილობაზე.</p></div></li>
    <li><span aria-hidden="true">3</span><div><strong>შედით ანგარიშში</strong><p>დადასტურების შემდეგ დაბრუნდით და შედით თქვენი ელფოსტითა და პაროლით.</p></div></li>
   </ol>
  </div>
  <Link className="signup-confirm-primary" to="/account/login">ანგარიშში შესვლა <span aria-hidden="true">→</span></Link>
  <p className="signup-confirm-help">მისამართი არასწორია? <button type="button" onClick={()=>setDone(false)}>რეგისტრაციაზე დაბრუნება</button></p>
 </ConfirmationLayout>;
 return <main className="recovery-page"><section className="recovery-card"><h1>ანგარიშის შექმნა</h1>
  {initialRole === 'parent' && <p role="status">ბავშვის ანგარიშის შექმნა და საწყისი ტესტის ანგარიშით გავლა ჯერ მიუწვდომელია.</p>}
  {!client?<p>რეგისტრაცია ამჟამად მიუწვდომელია.</p>:<>
  <p>შექმენით ანგარიში ელფოსტითა და პაროლით და აირჩიეთ თქვენი სივრცე.</p>
  <form onSubmit={e=>void submit(e)} className="recovery-form" aria-busy={busy}>
   <label>ელფოსტა<input type="email" autoComplete="email" maxLength={254} required value={email} onChange={e=>setEmail(e.target.value)}/></label>
   <label>პაროლი<input type="password" autoComplete="new-password" minLength={10} maxLength={128} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
   <label>გაიმეორეთ პაროლი<input type="password" autoComplete="new-password" minLength={10} maxLength={128} required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>
   <label>სივრცე<select value={role} onChange={e=>setRole(e.target.value as SignupRole)}><option value="student">მოსწავლე</option><option value="parent">მშობელი</option></select></label>
   <label><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} required/> ვარ სრულწლოვანი და ამ ანგარიშის მოთხოვნის უფლება მაქვს</label>
   <label><input type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)} required/> ვეთანხმები <a href="#/policies/terms" target="_blank" rel="noreferrer">წესებსა და პირობებს</a>, <a href="#/policies/privacy" target="_blank" rel="noreferrer">კონფიდენციალურობის</a> და <a href="#/policies/payment" target="_blank" rel="noreferrer">გადახდის</a> პოლიტიკას</label>
   {error&&<p role="alert">{error}</p>}{captcha.widgets}<button disabled={busy||(captcha.enabled&&!captcha.ready)}>{busy?<><span className="signup-spinner" aria-hidden="true" /> იტვირთება…</>:'მოთხოვნის გაგზავნა'}</button>
  </form></>}
  <p><Link to="/account/login">ანგარიშში შესვლა</Link> · <Link to="/teacher">მასწავლებლის შესვლა</Link></p>
 </section></main>;
}
export function SignupPage({initialRole='student'}:{initialRole?:SignupRole}={}){return <SignupForm client={signupClient} initialRole={initialRole}/>;}

function ConfirmationLayout({children}:{children:ReactNode}){
 return <div className="signup-confirm-page">
  <header className="signup-confirm-header"><a href="#home" className="signup-confirm-brand" aria-label="Axiom Academy — მთავარი"><span aria-hidden="true">✦</span> Axiom <strong>Academy</strong></a><a href="#home" className="signup-confirm-home">← მთავარ გვერდზე</a></header>
  <main className="signup-confirm-main"><section className="signup-confirm-card">{children}</section><p className="signup-confirm-footer">Axiom Academy <span aria-hidden="true">✳</span> ვისწავლოთ ერთად</p></main>
 </div>;
}
function ConfirmationIcon({kind}:{kind:'mail'|'success'|'error'|'loading'}){
 return <div className={`signup-confirm-icon is-${kind}`} aria-hidden="true">
  {kind==='mail'?<svg viewBox="0 0 48 48" fill="none"><rect x="6" y="11" width="36" height="26" rx="5"/><path d="m8 14 16 12 16-12"/></svg>:
   kind==='success'?<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="17"/><path d="m16 24 5.5 5.5L32 19"/></svg>:
   kind==='error'?<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="17"/><path d="M24 15v11m0 6h.01"/></svg>:
   <span className="signup-confirm-loader"/>}
 </div>;
}
export function SignupConfirmation({result}:{result:Promise<SignupResult>|null}){
 const [status,setStatus]=useState<'loading'|'ok'|'error'>(result?'loading':'error');
 useEffect(()=>{let active=true;setStatus(result?'loading':'error');if(result)void result.then(v=>{if(active)setStatus('ok' in v?'ok':'error');},()=>{if(active)setStatus('error');});return()=>{active=false;};},[result]);
 return <ConfirmationLayout>
  <div className="signup-confirm-content" role={status==='error'?'alert':'status'}>
   <ConfirmationIcon kind={status==='ok'?'success':status} />
   <p className="signup-confirm-kicker">ელფოსტის დადასტურება</p>
   {status==='loading'?<><h1>ვამოწმებთ ბმულს</h1><p className="signup-confirm-lead">ცოტაც მოითმინეთ, დადასტურება მიმდინარეობს.</p></>:
    status==='ok'?<><h1>ელფოსტა დადასტურდა</h1><p className="signup-confirm-lead">ყველაფერი მზად არის! ახლა შედით ანგარიშში თქვენი ელფოსტითა და პაროლით და აირჩიეთ თქვენი სივრცე.</p></>:
    <><h1>ბმული ვერ დადასტურდა</h1><p className="signup-confirm-lead">შესაძლოა ბმული უკვე გამოყენებულია ან ვადა გაუვიდა. დარწმუნდით, რომ გახსენით ბოლო ბმული იმავე ბრაუზერსა და მოწყობილობაზე.</p><p className="signup-confirm-note">თუ პრობლემა არ მოგვარდა, სცადეთ ანგარიშში შესვლა ან დაუკავშირდით აკადემიას.</p></>}
  </div>
  {status!=='loading'&&<><Link className="signup-confirm-primary" to="/account/login">ანგარიშში შესვლა <span aria-hidden="true">→</span></Link><p className="signup-confirm-help">მასწავლებელი ხართ? <Link to="/teacher">მასწავლებლის შესვლა</Link></p></>}
 </ConfirmationLayout>;
}
