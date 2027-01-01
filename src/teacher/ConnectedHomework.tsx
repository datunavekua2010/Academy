import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getGrade } from '../practice/curriculum';
import { hasTemplates } from '../practice/generator';
import { topicSubtopics, type GradeId, type SubtopicRef } from '../practice/types';
import type { TeacherData } from './data';
import { TestMakerBrowser } from './TestMakerBrowser';
import { cancelHomework, createHomework, resolveHomeworkRequest, readHomeworkMarker, rememberHomeworkMarker, clearHomeworkMarker, type HomeworkRequest } from './homework';

type Operation = { kind: 'create'; input: HomeworkRequest } | { kind: 'cancel'; id: string; revision: number };
/** Review-only UI: an uncertain response must be retried with the exact same operation. */
export function ConnectedHomework({ client, teacherId, data, onRefresh }: { client: SupabaseClient; teacherId: string; data: TeacherData; onRefresh: () => void }) {
  const [student, setStudent] = useState('');
  const [title, setTitle] = useState(''); const [instructions, setInstructions] = useState(''); const [deadline, setDeadline] = useState('');
  const [questionCount, setQuestionCount] = useState('10');
  const [grade, setGrade] = useState<GradeId>(1);
  const [selected, setSelected] = useState<SubtopicRef[]>([]);
  const [pending, setPending] = useState<Operation | null>(null); const [busy, setBusy] = useState(false); const running = useRef(false);
  const [error, setError] = useState('');
  const [marker] = useState(() => { try { return { id: readHomeworkMarker(sessionStorage, teacherId), failed: false }; } catch { return { id: null, failed: true }; } });
  const [recoveredId, setRecoveredId] = useState(marker.id);
  const [storageError, setStorageError] = useState(marker.failed);
  const [resolved, setResolved] = useState<'published' | 'abandoned' | null>(null);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const blocked = !!pending || !!recoveredId || busy || storageError || !!resolved;

  useEffect(() => {
    if (!pending && !recoveredId) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [pending, recoveredId]);
  const subtopicTitle = (ref: SubtopicRef) => {
    const topic = getGrade(ref.grade).topics.find((item) => item.id === ref.topicId);
    const subtopic = topic ? topicSubtopics(topic).find((item) => item.id === ref.subtopicId) : undefined;
    return `${ref.grade} კლასი · ${topic?.title ?? ref.topicId} / ${subtopic?.title ?? ref.subtopicId}`;
  };
  const toggleSubtopic = (ref: SubtopicRef) => {
    const same = (item: SubtopicRef) => item.grade === ref.grade && item.topicId === ref.topicId && item.subtopicId === ref.subtopicId;
    setSelected((old) => old.some(same) ? old.filter((item) => !same(item)) : [...old, { grade: ref.grade, topicId: ref.topicId, subtopicId: ref.subtopicId }]);
  };
  const run = async (operation: Operation) => {
    if (running.current) return;
    running.current = true; setPending(operation); setBusy(true); setError('');
    try {
      if (operation.kind === 'create') {
        await createHomework(client, operation.input);
        if (!mounted.current) return;
        clearHomeworkMarker(sessionStorage, teacherId, operation.input.requestId);
      } else await cancelHomework(client, operation.id, operation.revision);
      if (mounted.current) { setPending(null); onRefresh(); }
    } catch { if (mounted.current) setError('პასუხი ვერ დადასტურდა. ოპერაცია შესაძლოა უკვე შესრულდა. ხელახლა სცადეთ ან შეამოწმეთ მდგომარეობა; ლიმიტის შემთხვევაში დაელოდეთ და საჭიროებისას დაუკავშირდით მხარდაჭერას.'); }
    finally { running.current = false; if (mounted.current) setBusy(false); }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault(); if (blocked || running.current) return;
    const due = deadline ? new Date(deadline) : null;
    const count = Number(questionCount);
    if (!data.students.some(s => s.id === student) || !title.trim() || !selected.length || selected.length > 50 || !Number.isInteger(count) || count < 1 || count > 100 || (due !== null && (!Number.isFinite(due.getTime()) || due.getTime() <= Date.now()))) { setError('აირჩიეთ მოსწავლე და 1–50 ქვეთემა, შეავსეთ სათაური და კითხვების რაოდენობა 1–100-დან. ვადა არასავალდებულოა; მითითებისას ის მომავალი უნდა იყოს.'); return; }
    try {
      const requestId = crypto.randomUUID();
      rememberHomeworkMarker(sessionStorage, teacherId, requestId);
      void run({ kind: 'create', input: { requestId, studentId: student, title: title.trim(), instructions: instructions.trim(), dueAt: due ? due.toISOString() : null, subtopics: selected, questionCount: count } });
    } catch { setStorageError(true); setError('მოთხოვნის უსაფრთხოდ შენახვა ვერ მოხერხდა. ახალი დავალება არ გაგზავნილა; შეამოწმეთ ბრაუზერის საცავი და არსებული დავალებები.'); }
  };
  const reconcile = async () => {
    const requestId = recoveredId ?? (pending?.kind === 'create' ? pending.input.requestId : null);
    if (!requestId || running.current) return;
    running.current = true; setBusy(true); setError('');
    try {
      const outcome = await resolveHomeworkRequest(client, requestId);
      if (!mounted.current) return;
      clearHomeworkMarker(sessionStorage, teacherId, requestId);
      setPending(null); setRecoveredId(null); setResolved(outcome);
    } catch { if (mounted.current) setError('მდგომარეობა ვერ დადასტურდა. ხელახლა სცადეთ; ლიმიტის შემთხვევაში დაელოდეთ და საჭიროებისას დაუკავშირდით მხარდაჭერას. მანამდე ახალ მოთხოვნას ნუ გაგზავნით.'); }
    finally { running.current = false; if (mounted.current) setBusy(false); }
  };
  return <>
    <section className="teacher-panel"><h2>დავალების შექმნა</h2><p>თითოეული ქვეთემა ცალკე დავალებად გამოჩნდება. ვადა არასავალდებულოა და მითითებულია თქვენი მოწყობილობის დროით.</p>
      <form className="teacher-assignment-form" onSubmit={submit}><fieldset disabled={blocked}>
        <label>მოსწავლე<select required value={student} onChange={e => setStudent(e.target.value)}><option value="">აირჩიეთ მოსწავლე</option>{data.students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>სათაური<input required maxLength={120} value={title} onChange={e => setTitle(e.target.value)} /></label>
        <label>მითითება<textarea maxLength={1000} value={instructions} onChange={e => setInstructions(e.target.value)} /></label>
        <div className="homework-browser">
          <TestMakerBrowser
            grade={grade}
            onGradeChange={setGrade}
            selectedSubtopicIds={selected.map((item) => item.subtopicId)}
            onToggleSubtopic={toggleSubtopic}
            canSelectSubtopic={(ref) => hasTemplates({ grade: ref.grade, topicId: ref.topicId, subtopicId: ref.subtopicId })}
          />
        </div>
        <p>არჩეულია: {selected.length} / 50</p>{selected.length > 0 && <ul>{selected.map(r => <li key={`${r.grade}/${r.topicId}/${r.subtopicId}`}>{subtopicTitle(r)} <button type="button" onClick={() => toggleSubtopic(r)}>წაშლა</button></li>)}</ul>}
        <label>კითხვების რაოდენობა<input type="number" required min={1} max={100} step={1} value={questionCount} onChange={e => setQuestionCount(e.target.value)} /></label>
        <label>ვადა<input type="datetime-local" value={deadline} onChange={e => setDeadline(e.target.value)} /></label><button className="teacher-button" type="submit">დავალების გაგზავნა</button>
      </fieldset></form>
      {storageError && !error && <p role="alert">მოთხოვნის ჩანაწერი ვერ იკითხება. ახალი დავალების გაგზავნამდე შეამოწმეთ ბრაუზერის საცავი და დაუკავშირდით მხარდაჭერას.</p>}
      {error && <p role="alert">{error}</p>}
      {pending && <><p>შეგიძლიათ იგივე მოთხოვნა გაიმეოროთ.</p><button className="teacher-button" type="button" disabled={busy} onClick={() => void run(pending)}>ხელახლა ცდა</button></>}
      {(recoveredId || pending?.kind === 'create') && <><p>შეამოწმეთ წინა მოთხოვნა. თუ ის არ შესრულდა, შემოწმება მის დაგვიანებულ გაგზავნასაც შეაჩერებს. მხოლოდ შემთხვევითი იდენტიფიკატორი ინახება ამ ჩანართში.</p><button className="teacher-button" type="button" disabled={busy} onClick={() => void reconcile()}>მოთხოვნის შემოწმება</button></>}
      {resolved && <div role="status"><p>{resolved === 'published' ? 'წინა მოთხოვნა შესრულდა. განაახლეთ სია ახალი მოთხოვნის გაგზავნამდე.' : 'წინა მოთხოვნა არ შესრულდა და ვეღარ შესრულდება. განაახლეთ სია ახალი მოთხოვნის გაგზავნამდე.'}</p><button className="teacher-button" type="button" onClick={onRefresh}>სიის განახლება და გაგრძელება</button></div>}
    </section>
    <section className="teacher-panel"><h2>თქვენი დავალებები</h2><p className="teacher-notice">სესიები და პასუხები მოსწავლის მოწყობილობაზე ფასდება; ისინი სერვერის მიერ დადასტურებული არ არის და შესრულების მტკიცებულებას არ წარმოადგენს. გაუქმების შემდეგ ძველი სესიები ინახება.</p>
      <button className="teacher-button" type="button" disabled={blocked} onClick={onRefresh}>სიის განახლება</button>
      {data.assignments.length ? <ul className="teacher-list">{data.assignments.map(a => <li key={a.id}><div><strong>{a.title}</strong><p>{data.students.find(s => s.id === a.studentId)?.name} · {a.grade} კლასი · {a.subunitId}{a.questionCount ? ` · ${a.questionCount} კითხვა` : ''}</p>{a.instructions && <p>{a.instructions}</p>}<small>ვადა: {a.dueAt ? new Date(a.dueAt).toLocaleString() : 'ვადა არ არის'} · {a.status === 'cancelled' ? 'გაუქმებული' : 'აქტიური'} · {data.attempts.filter(at => at.assignmentId === a.id && at.studentId === a.studentId).length} დაუდასტურებელი სესია</small></div>{a.status === 'published' && Number.isSafeInteger(a.revision) && <button type="button" className="teacher-danger" disabled={blocked} onClick={() => void run({kind:'cancel',id:a.id,revision:a.revision!})}>გაუქმება</button>}</li>)}</ul> : <p>დავალებები ვერ მოიძებნა.</p>}
    </section>
  </>;
}
