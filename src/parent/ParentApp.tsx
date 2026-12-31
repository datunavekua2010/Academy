import { useEffect, useMemo, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabaseConfiguration } from '../lib/supabase';
import { googleAuthClient } from '../lib/googleAuth';
import { GoogleAuthButton } from '../account/GoogleAuthButton';
import { LoadingScreen } from '../components/LoadingScreen';
import { Link } from '../router';
import { getGrade } from '../practice/curriculum';
import { topicSubtopics,type GradeId } from '../practice/types';
import { TEST_ACCOUNT_MODE } from '../student/accountMode';
import { loadParentChild, loadParentChildren, loadParentPlan, loadParentWeeklyReport, PARENT_REVIEW_ENABLED, type ParentChild, type ParentAttempt, type ParentNote, type ParentPlan, type ParentWeeklyReport } from './data';
import './parent.css';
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
const PLAN_LABELS:Record<string,string>={solo:'Solo',plus:'Plus',max:'Max',custom:'ინდივიდუალური'};
const PLAN_OPTIONS=[{id:'solo',name:'Solo',price:'19.99',detail:'1 ბავშვი · AI მასწავლებელი არ არის'},{id:'plus',name:'Plus',price:'24.99',detail:'1 ბავშვი · 15 AI შეტყობინება დღეში'},{id:'max',name:'Max',price:'29.99',detail:'1 ბავშვი · 45 AI შეტყობინება დღეში'}];
export function ParentReviewApp({client}: {client:SupabaseClient}) {
  const [access,setAccess]=useState<Access>({kind:'loading'});
  const [busy,setBusy]=useState(false);
  const childService=useMemo(()=>access.kind==='ready' && import.meta.env.VITE_CHILD_ACCOUNTS_REVIEW==='true' ? createChildAccountService(client,access.parentId):null,[client,access]);
  const consentService=useMemo(()=>access.kind==='ready' && import.meta.env.VITE_PARENT_CONSENT_REVIEW==='true' ? createConsentReviewService(client,access.parentId):null,[client,access]);
  const [selected,setSelected]=useState<string|null>(null);
  const [detail,setDetail]=useState<{attempts:ParentAttempt[];notes:ParentNote[]}|null>(null);
  const [detailError,setDetailError]=useState(false);const revision=useRef(0);const detailRevision=useRef(0);
  const [plan,setPlan]=useState<ParentPlan|null>(null);const [planError,setPlanError]=useState(false);
  const [report,setReport]=useState<ParentWeeklyReport|null>(null);const [reportError,setReportError]=useState(false);
  const loadPlan=async(parentId:string,current:number)=>{
    try{const value=await loadParentPlan(client,parentId);if(revision.current===current){setPlan(value);setPlanError(false);}}
    catch{if(revision.current===current){setPlan(null);setPlanError(true);}}
  };
  useEffect(()=>{
    let active=true;
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{
      const current=++revision.current;detailRevision.current++;setDetail(null);setSelected(null);setDetailError(false);setPlan(null);setPlanError(false);setReport(null);setReportError(false);
      if(!session?.user){setAccess({kind:'signed-out'});return;}
      const parentId=session.user.id;setAccess({kind:'loading'});
      window.setTimeout(()=>{void loadParentChildren(client,parentId).then(children=>{
        if(active&&revision.current===current){setAccess({kind:'ready',parentId,children});void loadPlan(parentId,current);}
      }).catch(()=>{if(active&&revision.current===current)setAccess({kind:'error'});});},0);
    });
    return()=>{active=false;revision.current++;detailRevision.current++;subscription.unsubscribe();};
  },[client]);
  const refreshChildren=async()=>{
    if(access.kind!=='ready')return;
    const parentId=access.parentId, current=++revision.current;
    detailRevision.current++;setSelected(null);setDetail(null);setDetailError(false);setReport(null);setReportError(false);setPlan(null);setPlanError(false);setAccess({kind:'loading'});
    try{const children=await loadParentChildren(client,parentId);if(current===revision.current){setAccess({kind:'ready',parentId,children});void loadPlan(parentId,current);}}
    catch{if(current===revision.current)setAccess({kind:'error'});}
  };
  const signOut=async()=>{revision.current++;detailRevision.current++;setSelected(null);setDetail(null);setReport(null);setReportError(false);setPlan(null);setPlanError(false);setAccess({kind:'loading'});setBusy(true);try{const {error}=await client.auth.signOut();if(error)throw error;}catch{setAccess({kind:'error'});}finally{setBusy(false);}};
  const open=async(studentId:string)=>{
    if(access.kind!=='ready')return;const current=++detailRevision.current;setSelected(studentId);setDetail(null);setDetailError(false);setReport(null);setReportError(false);
    void loadParentWeeklyReport(client,access.parentId,studentId).then(value=>{if(current===detailRevision.current){setReport(value);setReportError(false);}}).catch(()=>{if(current===detailRevision.current)setReportError(true);});
    try{const result=await loadParentChild(client,access.parentId,studentId);if(current===detailRevision.current)setDetail(result);}
    catch{if(current===detailRevision.current)setDetailError(true);}
  };
  return <main className="parent-review"><a href="#home">Axiom Academy</a><h1>მშობლის სივრცე</h1>
    {access.kind==='loading'&&<LoadingScreen compact message="მონაცემები იტვირთება…"/>}
    {(access.kind==='signed-out'||access.kind==='error')&&<>
      {access.kind==='error' ? <p role="alert">წვდომა ან მონაცემები მიუწვდომელია. აირჩიეთ მშობლის სივრცე ან დაუკავშირდით აკადემიას.</p> : <p>შედით ელფოსტითა და პაროლით ან გააგრძელეთ Google-ით.</p>}
      {access.kind==='signed-out' && googleAuthClient === client && <GoogleAuthButton client={googleAuthClient} />}
      <p><Link to="/account/login">ანგარიშში შესვლა ან სივრცის არჩევა</Link></p>
      {access.kind==='error'&&<><p><Link to="/account/status">ჩემი ანგარიშის ნომერი</Link></p><button disabled={busy} onClick={()=>void signOut()}>ანგარიშიდან გასვლა</button></>}

    </>}
    {access.kind==='ready'&&<><ChildAccountManager service={childService} /><button disabled={busy} onClick={()=>void signOut()}>ანგარიშიდან გასვლა</button><h2>დაკავშირებული მოსწავლეები</h2><button type="button" onClick={()=>void refreshChildren()}>მონაცემების განახლება</button>{access.children.length===0?<p>დაკავშირებული მოსწავლე არ მოიძებნა.</p>:<ul>{access.children.map(child=><li key={child.studentId}><button onClick={()=>void open(child.studentId)}>{child.name}{child.grade ? ` · ${child.grade} კლასი`:''}</button><ParentUnlink client={client} parentId={access.parentId} child={child} onUnlinked={()=>void refreshChildren()} /></li>)}</ul>}
      <section><h2>გეგმა</h2>
        {planError?<p role="alert">გეგმის მდგომარეობა მიუწვდომელია.</p>:!plan?<p role="status">იტვირთება…</p>:<p>{plan.active&&plan.plan&&plan.amountTetri!==null&&plan.periodEnd?`აქტიური გეგმა: ${PLAN_LABELS[plan.plan]??plan.plan} · ${(plan.amountTetri/100).toFixed(2)} ₾ · მოქმედებს ${date(plan.periodEnd)}-მდე`:'აქტიური გეგმა არ არის.'}</p>}
        <ul>{PLAN_OPTIONS.map(option=><li key={option.id}><strong>{option.name}</strong> · ₾{option.price} · {option.detail}{plan?.active&&plan.plan===option.id?' · აქტიური':''}</li>)}</ul>
        <p>გეგმის შეძენა ჯერ მიუწვდომელია.</p>
      </section>
      {selected&&<><ConsentReview childId={selected} service={consentService} /><section><h2>{access.children.find(child=>child.studentId===selected)?.name}</h2>{detailError?<p role="alert">მონაცემები მიუწვდომელია.</p>:!detail?<p role="status">იტვირთება…</p>:<><p>შედეგები მოსწავლის მოწყობილობაზეა შეფასებული და სერვერის მიერ დადასტურებული არ არის.</p><p>ამ ხედში მხოლოდ ბოლო სესიების ქულები ჩანს; პასუხების სიზუსტე, გაკვეთილები და ცოდნის დონე ამ მონაცემებით ვერ განისაზღვრება.</p><h3>ბოლო სესიები</h3>{detail.attempts.length?<ul>{detail.attempts.map(a=><li key={a.id}>{date(a.createdAt)} · {a.grade} კლასი · {topicLabel(a.grade,a.topicId,a.subtopicId)} · {a.score===null?'შედეგი მიუწვდომელია':`${a.score} ქულა`}</li>)}</ul>:<p>სესიები არ მოიძებნა.</p>}<h3>ბოლო გამოქვეყნებული ჩანაწერები</h3>{detail.notes.length?<ul>{detail.notes.map((note,i)=><li key={`${note.createdAt}:${i}`}><strong>{note.author}</strong> · {date(note.createdAt)}<p>{note.text}</p></li>)}</ul>:<p>ჩანაწერები არ მოიძებნა.</p>}      </>}</section>
      <section><h2>კვირის ანგარიში</h2>
        {reportError?<p role="alert">კვირის ანგარიში მიუწვდომელია.</p>:!report?<p role="status">იტვირთება…</p>:<>
          <p>{date(report.from)} — {date(report.to)}</p>
          <ul>
            <li>სესიები: {report.sessions}</li>
            <li>აქტიური დღეები: {report.activeDays}</li>
            <li>საშუალო ქულა: {report.averageScore===null?'—':`${report.averageScore}%`}</li>
            <li>დასრულებული საშინაო დავალება: {report.homeworkCompleted}</li>
          </ul>
          <h3>ტოპ თემები</h3>
          {report.topics.length?<ul>{report.topics.map(topic=><li key={topic.topicId}>{topic.topicId} · {topic.attempts} სესია · {topic.averageScore===null?'—':`${topic.averageScore}%`}</li>)}</ul>:<p>თემები არ მოიძებნა.</p>}
        </>}
      </section></>}</>}
  </main>;
}
export function ParentApp(){
  if(TEST_ACCOUNT_MODE||!PARENT_REVIEW_ENABLED||!supabaseConfiguration.client)return <main className="parent-review"><h1>მშობლის სივრცე</h1><p>მშობლის ანგარიში ამჟამად ხელმისაწვდომი არ არის.</p><a href="#home">მთავარ გვერდზე დაბრუნება</a></main>;
  return <ParentReviewApp client={supabaseConfiguration.client}/>;
}
