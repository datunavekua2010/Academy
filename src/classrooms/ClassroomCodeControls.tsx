import { useEffect, useState, type FormEvent } from 'react';

/** Requests must be confirmed by the authenticated server; no local enrollment. */
export interface CodeStatus { capacity:number | null; activeStudents:number; needsReview:boolean; expiresAt:string | null }
export interface JoinRequest { id:string; studentId:string; name:string; requestedAt:string }
export type StudentJoinResult = 'requested' | 'pending' | 'member';
export interface LessonStatus { active:boolean; code:string | null; startedAt:string | null; endsAt:string | null; joined:number }
export interface StartedLesson { code:string; startedAt:string; endsAt:string }
export interface TeacherCodeService {
  status(classroomId:string): Promise<CodeStatus>;
  create(input: { classroomId: string; revision: number; expiresOn: string; capacity: number }): Promise<{ code: string }>;
  revoke(classroomId: string): Promise<void>;
  requests(classroomId: string): Promise<JoinRequest[]>;
  decide(requestId: string, approve: boolean): Promise<void>;
  lessonStatus?(classroomId: string): Promise<LessonStatus>;
  lessonStart?(classroomId: string): Promise<StartedLesson>;
  lessonEnd?(classroomId: string): Promise<void>;
}
export interface StudentCodeService { join(code: string): Promise<StudentJoinResult> }

export function TeacherCodeControls({ classroomId, revision, service, onChanged }: { classroomId: string; revision: number; service: TeacherCodeService | null; onChanged?: () => void }) {
  const [date, setDate] = useState('');
  const [capacity, setCapacity] = useState('');
  const [issuedCode, setIssuedCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<CodeStatus | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [copyMessage, setCopyMessage] = useState('');
  const [statusRevision, setStatusRevision] = useState(0);
  const [requests, setRequests] = useState<JoinRequest[] | null>(null);
  const [requestsError, setRequestsError] = useState(false);
  const [requestRevision, setRequestRevision] = useState(0);
  const [requestBusy, setRequestBusy] = useState<string | null>(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestError, setRequestError] = useState('');
  useEffect(() => {
    let active = true; setStatus(null); setStatusError(false);
    if (service) void service.status(classroomId).then(value => { if (active) setStatus(value); }).catch(() => { if (active) setStatusError(true); });
    return () => { active = false; };
  }, [service, classroomId, statusRevision]);
  useEffect(() => {
    let active = true; setRequests(null); setRequestsError(false);
    if (service) void service.requests(classroomId).then(value => { if (active) setRequests(value); }).catch(() => { if (active) setRequestsError(true); });
    return () => { active = false; };
  }, [service, classroomId, requestRevision]);
  const generate = async (event: FormEvent) => {
    event.preventDefault();
    if (!service || busy) return;
    const count = Number(capacity);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^[1-9]\d*$/.test(capacity) || !Number.isSafeInteger(count) || count > 2147483647) { setError('მიუთითეთ ვადა და მოსწავლეების სწორი რაოდენობა.'); return; }
    setBusy(true); setError(''); setMessage(''); setIssuedCode(''); setCopyMessage('');
    try {
      const result = await service.create({ classroomId, revision, expiresOn:date, capacity:count });
      if (!result || !/^[A-Z2-7]{26}$/.test(result.code)) throw new Error('Invalid response');
      setIssuedCode(result.code); setStatusRevision(x=>x+1); onChanged?.(); setMessage('კოდი შექმნილია. შეინახეთ ახლა; ხელახლა სანახავად ახალი კოდის შექმნა იქნება საჭირო.');
    } catch { setError('კოდის შექმნის შედეგი ვერ დადასტურდა. განაახლეთ გვერდი და გადაამოწმეთ მდგომარეობა.'); }
    finally { setBusy(false); }
  };
  const revoke = async () => {
    if (!service || busy) return;
    setBusy(true); setError(''); setMessage(''); setIssuedCode(''); setCopyMessage('');
    try { await service.revoke(classroomId); setStatusRevision(x=>x+1); onChanged?.(); setMessage('კოდი გაუქმებულია.'); }
    catch { setError('კოდის გაუქმების შედეგი ვერ დადასტურდა. გადაამოწმეთ მდგომარეობა.'); }
    finally { setBusy(false); }
  };
  const decide = async (requestId: string, approve: boolean) => {
    if (!service || requestBusy) return;
    setRequestBusy(requestId); setRequestError(''); setRequestMessage('');
    try {
      await service.decide(requestId, approve);
      setRequestMessage(approve ? 'მოთხოვნა დადასტურებულია. მოსწავლე კლასში დაემატა.' : 'მოთხოვნა უარყოფილია.');
      setRequestRevision(x=>x+1); setStatusRevision(x=>x+1); onChanged?.();
    } catch { setRequestError('მოთხოვნის შედეგი ვერ დადასტურდა. განაახლეთ გვერდი და გადაამოწმეთ მდგომარეობა.'); }
    finally { setRequestBusy(null); }
  };
  return <section className="class-code-panel" aria-labelledby="class-code-title">
    <h3 id="class-code-title">კლასის კოდი</h3>
    <p>მოსწავლე კოდით აგზავნის გაწევრიანების მოთხოვნას. დაადასტურეთ მოთხოვნა ქვემოთ მოსწავლის კლასში დასამატებლად. ლიმიტი აღნიშნავს კლასში მყოფი მოსწავლეების რაოდენობას.</p>
    {!service && <p role="status">კოდის შექმნასა და გამოყენებას სჭირდება ავტორიზებული სერვისი.</p>}
    {service && statusError && <p role="alert">კოდის მდგომარეობა ვერ ჩაიტვირთა.</p>}
    {status && <p>მოსწავლეები: {status.activeStudents}{status.capacity === null ? ' · ლიმიტი მითითებული არ არის' : ` / ${status.capacity}`} · {status.expiresAt ? `კოდის ვადა: ${new Intl.DateTimeFormat('ka-GE',{dateStyle:'long',timeStyle:'short',timeZone:'Asia/Tbilisi'}).format(new Date(status.expiresAt))} (თბილისის დრო)` : 'აქტიური კოდი არ არის'}</p>}
    {status?.needsReview && <p role="alert">კლასის წევრობის გადამოწმებაა საჭირო.</p>}
    <form onSubmit={generate}>
      <fieldset disabled={!service || busy}>
        <label>კოდის მოქმედების ბოლო თარიღი<input type="date" required value={date} onChange={e => setDate(e.target.value)} /></label>
        <label>მოსწავლეების მაქსიმალური რაოდენობა<input type="number" required min="1" max="2147483647" step="1" value={capacity} onChange={e => setCapacity(e.target.value)} /></label>
        <p>ვადა გამოითვლება თბილისის დროით, მითითებული დღის დასრულებამდე. ახალი კოდი ძველს გააუქმებს.</p>
        <button className="teacher-button" type="submit">კოდის შექმნა</button>{' '}
        <button className="teacher-danger" type="button" onClick={revoke}>კოდის გაუქმება</button>
      </fieldset>
    </form>
    {issuedCode && <div><p>კოდი: <strong className="class-code-value">{issuedCode}</strong></p>
      <button type="button" className="teacher-cancel" onClick={() => { void (async () => { try { if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable'); await navigator.clipboard.writeText(issuedCode); setCopyMessage('კოდი დაკოპირდა.'); } catch { setCopyMessage('მონიშნეთ კოდი და დააკოპირეთ ხელით.'); } })(); }}>კოდის კოპირება</button>
      {copyMessage && <p role="status">{copyMessage}</p>}
    </div>}
    {message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
    {service && <div className="class-code-requests">
      <h4>გაწევრიანების მოთხოვნები</h4>
      {requestsError && <p role="alert">მოთხოვნები ვერ ჩაიტვირთა.</p>}
      {!requestsError && requests === null && <p role="status">მოთხოვნები იტვირთება…</p>}
      {requests !== null && !requests.length && <p>მოლოდინში მოთხოვნები არ არის.</p>}
      {requests !== null && requests.length > 0 && <ul>{requests.map(request => <li key={request.id}>
        <span>{request.name}</span>{' '}
        <button type="button" className="teacher-button" disabled={requestBusy !== null} onClick={() => void decide(request.id, true)}>დადასტურება</button>{' '}
        <button type="button" className="teacher-danger" disabled={requestBusy !== null} onClick={() => void decide(request.id, false)}>უარყოფა</button>
      </li>)}</ul>}
      {requestMessage && <p role="status">{requestMessage}</p>}{requestError && <p role="alert">{requestError}</p>}
    </div>}
  </section>;
}

export function TeacherLessonControls({ classroomId, service }: { classroomId: string; service: TeacherCodeService | null }) {
  const [status, setStatus] = useState<LessonStatus | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const available = Boolean(service?.lessonStatus && service?.lessonStart && service?.lessonEnd);
  useEffect(() => {
    let active = true; setStatusError(false);
    if (available && service?.lessonStatus) void service.lessonStatus(classroomId).then(value => { if (active) setStatus(value); }).catch(() => { if (active) setStatusError(true); });
    return () => { active = false; };
  }, [service, classroomId, available, revision]);
  useEffect(() => {
    if (!status?.active) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [status?.active]);
  const start = async () => {
    if (!service?.lessonStart || busy) return;
    setBusy(true); setError(''); setMessage(''); setCopyMessage('');
    try {
      const started = await service.lessonStart(classroomId);
      if (!started || !/^[A-Z2-9]{6}$/.test(started.code)) throw new Error('Invalid response');
      setRevision(x => x + 1); setNow(Date.now()); setMessage('გაკვეთილი დაიწყო. მოსწავლეებს უთხარი კოდი.');
    } catch { setError('გაკვეთილის დაწყების შედეგი ვერ დადასტურდა. განაახლეთ გვერდი და გადაამოწმეთ მდგომარეობა.'); }
    finally { setBusy(false); }
  };
  const end = async () => {
    if (!service?.lessonEnd || busy) return;
    setBusy(true); setError(''); setMessage(''); setCopyMessage('');
    try { await service.lessonEnd(classroomId); setRevision(x => x + 1); setMessage('გაკვეთილი დასრულდა.'); }
    catch { setError('გაკვეთილის დასრულების შედეგი ვერ დადასტურდა. განაახლეთ გვერდი და გადაამოწმეთ მდგომარეობა.'); }
    finally { setBusy(false); }
  };
  const active = status?.active === true;
  const endsAt = active && status?.endsAt ? Date.parse(status.endsAt) : NaN;
  const remaining = Number.isFinite(endsAt) ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : null;
  const remainingLabel = remaining === null ? '' : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
  return <section className="class-code-panel" aria-labelledby="teacher-lesson-title">
    <h3 id="teacher-lesson-title">გაკვეთილი</h3>
    <p>დაიწყე გაკვეთილი და აჩვენე კოდი კლასს. გაკვეთილის დროს მოსწავლეებს ყველა სავარჯიშო ხელმისაწვდომია. გაკვეთილი გრძელდება 45 წუთი.</p>
    {!available && <p role="status">გაკვეთილის მართვას სჭირდება ავტორიზებული სერვისი.</p>}
    {statusError && <p role="alert">გაკვეთილის მდგომარეობა ვერ ჩაიტვირთა.</p>}
    {active && status && <div>
      <p>გაკვეთილის კოდი: <strong className="class-code-value" style={{ fontSize: 'clamp(2.5rem, 9vw, 5rem)', letterSpacing: '0.16em', display: 'inline-block', lineHeight: 1.1 }}>{status.code}</strong></p>
      <p>დასრულება: {status.endsAt ? new Intl.DateTimeFormat('ka-GE', { timeStyle: 'short', timeZone: 'Asia/Tbilisi' }).format(new Date(status.endsAt)) : '—'}{remainingLabel ? ` · დარჩა ${remainingLabel}` : ''} · შეერთებული მოსწავლეები: {status.joined}</p>
      <button type="button" className="teacher-cancel" onClick={() => { void (async () => { try { if (!navigator.clipboard?.writeText || !status.code) throw new Error('Clipboard unavailable'); await navigator.clipboard.writeText(status.code); setCopyMessage('კოდი დაკოპირდა.'); } catch { setCopyMessage('მონიშნეთ კოდი და დააკოპირეთ ხელით.'); } })(); }}>კოდის კოპირება</button>
      {copyMessage && <p role="status">{copyMessage}</p>}
    </div>}
    {available && <p>
      {!active && <button type="button" className="teacher-button" disabled={busy} onClick={() => void start()}>გაკვეთილის დაწყება</button>}{' '}
      {active && <button type="button" className="teacher-danger" disabled={busy} onClick={() => void end()}>გაკვეთილის დასრულება</button>}
    </p>}
    {message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
  </section>;
}

export function StudentCodeControls({ service }: { service: StudentCodeService | null }) {
  const [code, setCode] = useState(''); const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(''); const [error, setError] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (!service || busy) return;
    const normalized = code.replace(/[ -]/g, '').toUpperCase();
    if (!/^[A-Z2-7]{26}$/.test(normalized)) { setError('შეამოწმე კლასის კოდი.'); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await service.join(normalized);
      setCode('');
      setMessage(result === 'member' ? 'შენ უკვე ხარ ამ კლასში.' : result === 'pending' ? 'მოთხოვნა უკვე გაგზავნილია. დაელოდე მასწავლებლის დადასტურებას.' : 'მოთხოვნა გაიგზავნა. მასწავლებელი უნდა დაადასტუროს.');
    }
    catch { setError('მოთხოვნა ვერ გაიგზავნა. შეამოწმე კოდი ან სცადე მოგვიანებით.'); }
    finally { setBusy(false); }
  };
  return <section className="student-card class-code-panel" aria-labelledby="student-class-code-title">
    <h3 id="student-class-code-title">კლასში გაწევრიანება</h3>
    <p>შეიყვანე მასწავლებლის მიერ გაზიარებული კოდი. მასწავლებელი დაადასტურებს შენს გაწევრიანებას.</p>
    {!service && <p role="status">კლასში გაწევრიანებას სჭირდება ავტორიზებული სერვისი.</p>}
    <form onSubmit={submit}><fieldset disabled={!service || busy}>
      <label>კლასის კოდი<input value={code} onChange={e=>setCode(e.target.value)} maxLength={40} autoComplete="off" spellCheck={false} /></label>
      <button type="submit" className="btn btn-primary">მოთხოვნის გაგზავნა</button>
    </fieldset></form>
    {message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
  </section>;
}
