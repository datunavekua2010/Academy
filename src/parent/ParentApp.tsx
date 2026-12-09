import { useEffect, useMemo, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabaseConfiguration } from '../lib/supabase';
import { LoadingScreen } from '../components/LoadingScreen';
import { Link } from '../router';
import { getGrade } from '../practice/curriculum';
import { topicSubtopics,type GradeId } from '../practice/types';
import { TEST_ACCOUNT_MODE } from '../student/accountMode';
import { loadParentChild, loadParentChildren, PARENT_REVIEW_ENABLED, type ParentChild, type ParentAttempt, type ParentNote } from './data';
import '../styles/dashboard.css';
import { ChildAccountManager } from '../child-accounts/ChildAccountReview';
import { createChildAccountService } from '../child-accounts/service';
import { ConsentReview } from '../parent-consent/ConsentReview';
import { createConsentReviewService } from '../parent-consent/service';
import { ParentUnlink } from './ParentUnlink';

function topicLabel(grade:number,topicId:string,subtopicId:string):string{
 const topic=getGrade(grade as GradeId).topics.find(t=>t.id===topicId);const sub=topic&&topicSubtopics(topic).find(s=>s.id===subtopicId);
 return topic&&sub?`${topic.title} / ${sub.title}`:'სასწავლო მასალა მიუწვდომელია';
}
function date(value:string):string{const d=new Date(value);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('ka-GE',{dateStyle:'medium',timeZone:'Asia/Tbilisi'}).format(d):'თარიღი მიუწვდომელია';}
type Access = {kind:'loading'|'signed-out'|'error'} | {kind:'ready';parentId:string;children:ParentChild[]};
export function ParentReviewApp({client}: {client:SupabaseClient}) {
  const [access,setAccess]=useState<Access>({kind:'loading'});
  const [busy,setBusy]=useState(false);
  const childService=useMemo(()=>access.kind==='ready' && import.meta.env.VITE_CHILD_ACCOUNTS_REVIEW==='true' ? createChildAccountService(client,access.parentId):null,[client,access]);
  const consentService=useMemo(()=>access.kind==='ready' && import.meta.env.VITE_PARENT_CONSENT_REVIEW==='true' ? createConsentReviewService(client,access.parentId):null,[client,access]);
  const [selected,setSelected]=useState<string|null>(null);
  const [detail,setDetail]=useState<{attempts:ParentAttempt[];notes:ParentNote[]}|null>(null);
  const [detailError,setDetailError]=useState(false);const revision=useRef(0);const detailRevision=useRef(0);const parentRef=useRef<string|null>(null);
  useEffect(()=>{parentRef.current=access.kind==='ready'?access.parentId:null;},[access]);
  useEffect(()=>{
    let active=true;
    const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{
      // Re-authenticating the same parent refreshes the session token in place.
      // Do not tear down the page: a filled-in child-account form must survive
      // the step-up sign-in that a stale recent-auth attestation asks for.
      if(session?.user&&parentRef.current===session.user.id&&(event==='SIGNED_IN'||event==='TOKEN_REFRESHED'))return;
      const current=++revision.current;detailRevision.current++;setDetail(null);setSelected(null);setDetailError(false);
      if(!session?.user){setAccess({kind:'signed-out'});return;}
      const parentId=session.user.id;setAccess({kind:'loading'});
      window.setTimeout(()=>{void loadParentChildren(client,parentId).then(children=>{
        if(active&&revision.current===current)setAccess({kind:'ready',parentId,children});
      }).catch(()=>{if(active&&revision.current===current)setAccess({kind:'error'});});},0);
    });
    return()=>{active=false;revision.current++;detailRevision.current++;subscription.unsubscribe();};
  },[client]);
  const refreshChildren=async()=>{
    if(access.kind!=='ready')return;
    const parentId=access.parentId, current=++revision.current;
    detailRevision.current++;setSelected(null);setDetail(null);setDetailError(false);setAccess({kind:'loading'});
    try{const children=await loadParentChildren(client,parentId);if(current===revision.current)setAccess({kind:'ready',parentId,children});}
    catch{if(current===revision.current)setAccess({kind:'error'});}
  };
  const signOut=async()=>{revision.current++;detailRevision.current++;setSelected(null);setDetail(null);setAccess({kind:'loading'});setBusy(true);try{const {error}=await client.auth.signOut();if(error)throw error;}catch{setAccess({kind:'error'});}finally{setBusy(false);}};
  const open=async(studentId:string)=>{
    if(access.kind!=='ready')return;const current=++detailRevision.current;setSelected(studentId);setDetail(null);setDetailError(false);
    try{const result=await loadParentChild(client,access.parentId,studentId);if(current===detailRevision.current)setDetail(result);}
    catch{if(current===detailRevision.current)setDetailError(true);}
  };
  return <main className="parent-review"><a href="#home">Axiom Academy</a><h1>მშობლის სივრცე</h1>
    {access.kind==='loading'&&<LoadingScreen compact message="მონაცემები იტვირთება…"/>}
    {(access.kind==='signed-out'||access.kind==='error')&&<>
      {access.kind==='error' ? <p role="alert" className="dash-empty">წვდომა ან მონაცემები მიუწვდომელია. აირჩიეთ მშობლის სივრცე ან დაუკავშირდით აკადემიას.</p> : <p>შედით ელფოსტითა და პაროლით.</p>}
      <p><Link className="btn-secondary" to="/account/login">ანგარიშში შესვლა ან სივრცის არჩევა</Link></p>
      {access.kind==='error'&&<><p><Link to="/account/status">ჩემი ანგარიშის ნომერი</Link></p><button className="btn-secondary" disabled={busy} onClick={()=>void signOut()}>ანგარიშიდან გასვლა</button></>}

    </>}
    {access.kind==='ready'&&<><ChildAccountManager service={childService} /><button className="btn-secondary" disabled={busy} onClick={()=>void signOut()}>ანგარიშიდან გასვლა</button><h2>დაკავშირებული მოსწავლეები</h2><button className="btn-primary" type="button" onClick={()=>void refreshChildren()}>მონაცემების განახლება</button>{access.children.length===0?<p className="dash-empty">დაკავშირებული მოსწავლე არ მოიძებნა.</p>:<div className="child-grid">{access.children.map(child=><article className="child-card" key={child.studentId}><button type="button" className="child-open" onClick={()=>void open(child.studentId)}><span className="child-name">{child.name}</span>{child.grade?<span className="child-grade grade-badge">{child.grade} კლასი</span>:null}<span className="child-chevron" aria-hidden="true">›</span></button><ParentUnlink client={client} parentId={access.parentId} child={child} onUnlinked={()=>void refreshChildren()} /></article>)}</div>}
      {selected&&<><ConsentReview childId={selected} service={consentService} /><section className="dash-panel"><h2>{access.children.find(child=>child.studentId===selected)?.name}</h2>{detailError?<p role="alert" className="dash-empty">მონაცემები მიუწვდომელია.</p>:!detail?<p role="status">იტვირთება…</p>:<><p>შედეგები მოსწავლის მოწყობილობაზეა შეფასებული და სერვერის მიერ დადასტურებული არ არის.</p><p>ამ ხედში მხოლოდ ბოლო სესიების ქულები ჩანს; პასუხების სიზუსტე, გაკვეთილები და ცოდნის დონე ამ მონაცემებით ვერ განისაზღვრება.</p><h3>ბოლო სესიები</h3>{detail.attempts.length?<ul>{detail.attempts.map(a=><li key={a.id}>{date(a.createdAt)} · {a.grade} კლასი · {topicLabel(a.grade,a.topicId,a.subtopicId)} · {a.score===null?'შედეგი მიუწვდომელია':`${a.score} ქულა`}</li>)}</ul>:<p>სესიები არ მოიძებნა.</p>}<h3>ბოლო გამოქვეყნებული ჩანაწერები</h3>{detail.notes.length?<ul>{detail.notes.map((note,i)=><li key={`${note.createdAt}:${i}`}><strong>{note.author}</strong> · {date(note.createdAt)}<p>{note.text}</p></li>)}</ul>:<p>ჩანაწერები არ მოიძებნა.</p>}</>}</section></>}</>}
  </main>;
}
export function ParentApp(){
  if(TEST_ACCOUNT_MODE||!PARENT_REVIEW_ENABLED||!supabaseConfiguration.client)return <main className="parent-review"><h1>მშობლის სივრცე</h1><p>მშობლის ანგარიში ამჟამად ხელმისაწვდომი არ არის.</p><a href="#home" className="btn-secondary">მთავარ გვერდზე დაბრუნება</a></main>;
  return <ParentReviewApp client={supabaseConfiguration.client}/>;
}
