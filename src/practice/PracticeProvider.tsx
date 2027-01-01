import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { PracticeSessionHost } from './components/PracticeSessionHost';
import { CURRICULUM, getGrade, getSubtopic, getTopic } from './curriculum';
import { generateBatch, hasTemplates, regenerateFromId, templateCount } from './generator';
import { refillAvoid } from './refill';
import { advance, currentQuestion, endSession, hydrateDraft, skipQuestion, startSession, submitAnswer } from './session';
import type { SessionState, Submission } from './session';
import {
  buildDemoAssignments,
  gradeStats,
  loadAttempts,
  loadDraft,
  newAttempt,
  overallStats,
  progressFor,
  progressForAssignment,
  recordAttempt,
  saveAttempts,
  saveDraft,
} from './store';
import type { Assignment, Attempt, GradeStats, SubtopicProgress } from './store';
import type { GradeId, SubtopicRef } from './types';
import { levelForScore, usesLevelBands } from './levels';
import { topicSubtopics } from './types';
import { supabaseConfiguration } from '../lib/supabase';
import { TEST_ACCOUNT_ID } from '../student/accountMode';
import { loadStudentPractice, saveStudentAttempt, saveStudentEvent } from './supabaseStore';
import { emitLearningEvent, questionMetadata, setLearningEventSink } from './learningEvents';
import { ConnectedPracticeMemory } from './connectedMemory';
import { readFinding, saveFinding, parseFinding, type DiagnosticFinding } from '../adaptive/diagnostic';
import { readGrade1Finding, saveGrade1Finding, parseGrade1Finding, type Grade1Finding } from '../adaptive/grade1-diagnostic';
import { loadGrade1Remote, saveGrade1Remote } from '../adaptive/grade1-remote';
import { CONNECTED_HOMEWORK_REVIEW } from '../teacher/homework';
import { readTestAssignments, TEST_ASSIGNMENTS_KEY } from '../teacher/testAssignments';

interface PracticeContextValue {
  preview: boolean;
  attempts: Attempt[];
  diagnosticFinding: DiagnosticFinding | null;
  diagnosticStorage: 'memory' | 'device' | 'account';
  grade1Finding: Grade1Finding | null;
  saveGrade1Finding: (finding: Grade1Finding) => Promise<boolean>;
  saveDiagnosticFinding: (finding: DiagnosticFinding) => boolean;
  practiseDiagnosticSkill: (ref: SubtopicRef) => boolean;
  assignments: Assignment[];
  session: SessionState | null;
  suspendedSession: SessionState | null;
  sessionHost: HTMLDivElement | null;
  grade: GradeId;
  setGrade: (grade: GradeId) => void;
  activeAssignment: Assignment | null;
  refreshAssignments: (() => Promise<void>) | null;
  startPractice: (ref: SubtopicRef, assignment?: Assignment | null, options?: {diagnostic?: boolean}) => void;
  /** Records an explicit practice-hint opening for the current question. */
  recordHint: () => void;
  answer: (choice: string, hintUsed?: boolean) => Submission | null;
  next: () => void;
  /** Skips the current question without scoring it or asking it again. */
  skip: () => void;
  /** Ends the current session early and records the score reached. */
  stop: () => void;
  /** Leaves the session screen (used after a completed session is closed). */
  clearSession: () => void;
  /** Home for the 100-point rules and the first screen after sign-in. */
  stats: GradeStats;
  overall: ReturnType<typeof overallStats>;
  progressFor: (ref: SubtopicRef) => SubtopicProgress;
  progressForAssignment: (assignment: Assignment) => SubtopicProgress;
  /** How many templates cover a subtopic (variations are unlimited). */
  templateCountFor: (ref: SubtopicRef) => number;
  /** True when a subtopic can be practised (it has at least one template). */
  isPlayable: (ref: SubtopicRef) => boolean;
  access: StudentAccess | null;
  accessError: boolean;
  canFreePractice: boolean;
  refreshAccess: () => void;
}

export interface StudentAccess { inLesson: boolean; paid: boolean; plan: string | null; canFreePractice: boolean }
const LOCAL_ACCESS: StudentAccess = { inLesson: false, paid: true, plan: null, canFreePractice: true };

const PracticeContext = createContext<PracticeContextValue | null>(null);

function demoAssignments(grade: GradeId): Assignment[] {
  const curriculum = getGrade(grade);
  const all = curriculum.topics.flatMap((topic) =>
    topicSubtopics(topic).map((subtopic) => ({
      topicId: topic.id,
      topicTitle: topic.title,
      subtopicId: subtopic.id,
    })),
  );

  // Assign only subtopics that actually have a template, otherwise the
  // homework list would offer work the student cannot start. When the academy
  // sends its templates, coverage grows and assignments follow automatically.
  const playable = all.filter(
    (item) =>
      hasTemplates({ grade, topicId: item.topicId, subtopicId: item.subtopicId }),
  );

  // Do not fabricate upper-grade homework in the demo; assignments are teacher-created.
  if (grade >= 8) return [];
  return buildDemoAssignments(grade, playable.length > 0 ? playable : all);
}

/**
 * How many questions a session opens with.
 *
 * Small on purpose. The ladder (levels.ts) is re-read every time the queue is
 * refilled, so a short opening batch is what lets the difficulty actually move
 * with the score: at four points an answer, eight questions is exactly the
 * 0 → 30 stretch where the first band ends.
 */
const OPENING_BATCH = 8;

/**
 * How many questions a refill adds.
 *
 * Kept small for the same reason as `OPENING_BATCH`: every refill re-reads the
 * ladder, so the smaller the batch, the sooner the difficulty matches the score.
 * The queue is topped up when three questions are left, so a batch of four
 * means the new level takes effect within a question or two of being earned.
 */
const REFILL_BATCH = 4;

export function PracticeProvider({ children, studentId, mode, initialGrade, practiceMemory, practiceRevision }: { children: ReactNode; studentId: string; mode: 'demo' | 'connected' | 'guest'; initialGrade: GradeId; practiceMemory?: ConnectedPracticeMemory | null; practiceRevision?: number }) {
  const live = mode === 'connected';
  const preview = mode === 'guest';
  const testAccount = mode === 'demo' && studentId === TEST_ACCOUNT_ID;
  const attemptsKey = testAccount ? 'axiom-academy.test.practice.v1' : undefined;
  const draftKey = testAccount ? 'axiom-academy.test.practice.draft.v1' : undefined;
  const client = live ? supabaseConfiguration.client : null;
  const [attempts, setAttempts] = useState<Attempt[]>(() => live || preview ? [] : loadAttempts(undefined, attemptsKey));
  const [diagnosticFinding, setDiagnosticFinding] = useState<DiagnosticFinding | null>(() => preview || live ? null : readFinding(studentId));
  const [grade1Finding, setGrade1Finding] = useState<Grade1Finding | null>(() => preview || live ? null : readGrade1Finding(studentId));
  const suspended = useRef<SessionState | null>(null);
  // The runner stays mounted across student-page navigation. The page only
  // attaches this per-provider portal container when it is visible.
  const sessionHost = useRef<HTMLDivElement | null>(null);
  if (!sessionHost.current && typeof document !== 'undefined') { sessionHost.current = document.createElement('div'); sessionHost.current.dataset.practiceHost = 'true'; }
  const [remoteAssignments, setRemoteAssignments] = useState<Assignment[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>(live ? 'loading' : 'ready');
  const [reload, setReload] = useState(0);
  const [syncError, setSyncError] = useState(false);
  const fallbackMemory = useRef(new ConnectedPracticeMemory());
  const memory = practiceMemory ?? fallbackMemory.current;
  const mounted = useRef(false);
  useEffect(() => {
    if (!live || !client) return;
    let active=true;
    setDiagnosticFinding(memory.diagnosticFinding);
    setGrade1Finding(memory.grade1Finding);
    void loadGrade1Remote(client,studentId).then(result=>{
      if(!active || !result) return;
      const current=memory.grade1Finding;
      if(!current || Date.parse(result.at)>Date.parse(current.at)){memory.grade1Finding=result;setGrade1Finding(result);}
    }).catch(()=>{/* No durable finding is better than breaking ordinary practice. */});
    return()=>{active=false;};
  }, [live, client, memory, studentId]);
  const [session, setSession] = useState<SessionState | null>(() => {
    const draft = live ? memory.draft : preview ? null : loadDraft(undefined, draftKey);
    if (!draft || draft.diagnostic) return null;
    // A draft holds generated question ids ("templateId~seed"); the generator
    // reproduces each one exactly, so a reload never loses the session.
    return hydrateDraft(draft, (id) => regenerateFromId(id));
  });
  const [grade, setGrade] = useState<GradeId>(initialGrade);
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(() => session?.assignmentId ?? null);
  const [testAssignments, setTestAssignments] = useState<Assignment[]>([]);
  const [testAssignmentError, setTestAssignmentError] = useState(false);
  const [access, setAccess] = useState<StudentAccess | null>(live ? null : LOCAL_ACCESS);
  const [accessError, setAccessError] = useState(false);
  const [accessRevision, setAccessRevision] = useState(0);
  const refreshAccess = useCallback(() => setAccessRevision((value) => value + 1), []);
  useEffect(() => {
    if (!live || !client) return;
    if (typeof client.rpc !== 'function') { setAccess(LOCAL_ACCESS); return; }
    let active = true;
    const load = async () => {
      try {
        const { data, error } = await client.rpc('student_access_state');
        if (!active) return;
        const row = !error && Array.isArray(data) && data.length === 1 && data[0] && typeof data[0] === 'object' ? data[0] as Record<string, unknown> : null;
        if (!row || typeof row.in_lesson !== 'boolean' || typeof row.paid !== 'boolean' || typeof row.can_free_practice !== 'boolean' || !(row.plan === null || typeof row.plan === 'string')) {
          setAccess({ inLesson: false, paid: false, plan: null, canFreePractice: false });
          setAccessError(true);
          return;
        }
        setAccess({ inLesson: row.in_lesson, paid: row.paid, plan: row.plan as string | null, canFreePractice: row.can_free_practice });
        setAccessError(false);
      } catch {
        if (active) { setAccess({ inLesson: false, paid: false, plan: null, canFreePractice: false }); setAccessError(true); }
      }
    };
    void load();
    const timer = window.setInterval(() => void load(), 60000);
    return () => { active = false; window.clearInterval(timer); };
  }, [live, client, accessRevision]);
  const canFreePractice = live ? access?.canFreePractice === true : true;
  useEffect(() => {
    if (!testAccount) return;
    const refresh = () => { try { setTestAssignments(readTestAssignments().filter((a) => !a.cancelled)); setTestAssignmentError(false); } catch { setTestAssignmentError(true); } };
    refresh();
    const changed = (event: StorageEvent) => { if (event.key === TEST_ASSIGNMENTS_KEY || event.key === null) refresh(); };
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, [testAccount]);

  const assignments = useMemo(() => preview ? [] : live ? remoteAssignments.filter((item) => item.ref.grade === grade) : [...demoAssignments(grade), ...(testAccount ? testAssignments.filter((item) => item.ref.grade === grade) : [])], [grade, live, preview, remoteAssignments, testAccount, testAssignments]);

  useEffect(() => {
    if (!live || !client) return;
    let active = true;
    setLoadState('loading');
    loadStudentPractice(client, studentId).then((data) => {
      if (!active) return;
      setAttempts(memory.mergeFetched(data.attempts));
      setRemoteAssignments(data.assignments);
      setLoadState('ready');
    }).catch(() => { if (active) setLoadState('error'); });
    return () => { active = false; };
  }, [client, live, studentId, reload, memory]);

  const refreshAssignments = useCallback(async () => {
    if (!live || !client || !CONNECTED_HOMEWORK_REVIEW) return;
    const data = await loadStudentPractice(client, studentId);
    setRemoteAssignments(data.assignments);
  }, [client, live, studentId]);

  const syncPending = useCallback(async () => {
    if (!live || !client) return;
    const okAttempts = await memory.drain((item) => saveStudentAttempt(client, studentId, item), () => mounted.current);
    const okEvents = await memory.drainEvents((event) => saveStudentEvent(client, studentId, event), () => mounted.current);
    if (mounted.current) setSyncError(!okAttempts || !okEvents);
  }, [live, client, studentId, memory]);
  useEffect(() => {
    mounted.current = true;
    // A token refresh can unmount this provider while a request is uncertain.
    // The per-user memory remains above it and resumes only after re-verification.
    if (live && (memory.size || memory.eventSize)) void syncPending();
    return () => { mounted.current = false; };
  }, [live, memory, syncPending, practiceRevision]);
  // Connected events flow through the same per-user memory and retry worker.
  useEffect(() => {
    if (!live || !client) { setLearningEventSink(null); return; }
    setLearningEventSink({
      studentId,
      deliver: (event) => {
        if (event.studentId !== studentId) return;
        memory.enqueueEvent(event);
        void syncPending();
      },
    });
    return () => { setLearningEventSink(null); };
  }, [live, client, studentId, memory, syncPending]);
  useEffect(() => {
    if (!live) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (memory.size || memory.eventSize) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [live, memory]);
  useEffect(() => {
    if (!suspended.current) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [session]);
  const persistDraft = useCallback((draft: SessionState | null) => {
    if (suspended.current) return;
    if (live) memory.draft = draft;
    else if (!preview) saveDraft(draft, undefined, draftKey);
  }, [live, preview, draftKey, memory]);

  const templateCountFor = useCallback((ref: SubtopicRef) => templateCount(ref), []);
  const isPlayable = useCallback((ref: SubtopicRef) => hasTemplates(ref), []);

  const persistAttempt = useCallback((state: SessionState, startedAt: string) => {
    if (preview || state.diagnostic) return;
    const attempt = { ...newAttempt(state, startedAt), assignmentId: activeAssignmentId };
    setAttempts((current) => {
      const updated = recordAttempt(current, attempt);
      if (!live) saveAttempts(updated, undefined, attemptsKey);
      return updated;
    });
    if (live) {
      memory.enqueue({ attempt, assignmentId: activeAssignmentId });
      void syncPending();
    }
  }, [live, preview, attemptsKey, activeAssignmentId, syncPending, memory]);

  const startPractice = useCallback((ref: SubtopicRef, assignment: Assignment | null = null, options?: {diagnostic?: boolean}) => {

    // The former scored diagnostic mode is retired; checks now live outside practice.
    if (options?.diagnostic || suspended.current) return;
    // Free practice needs an open lesson or a paid plan. Homework is always allowed.
    if (live && assignment === null && access?.canFreePractice !== true) return;
    // A session starts on level 1 and follows the ladder as the score moves
    // (see levels.ts), so the first questions are the recognising ones.
    //
    // The batch is deliberately short: the first 30 points are worth 4 each, so
    // a student crosses the level-1/level-2 threshold after about eight answers.
    // A longer opening batch would leave them on level-1 questions long after
    // they had earned the harder ones.
    const questions = generateBatch(ref, OPENING_BATCH, {
      level: usesLevelBands(ref.grade) ? 1 : undefined,
    });
    if (questions.length === 0) return;
    const nextSession = { ...startSession(ref, questions, new Date(), assignment?.questionCount), assignmentId: assignment?.id ?? null };
    setSession(nextSession);
    setGrade(ref.grade);
    setActiveAssignmentId(assignment?.id ?? null);
    persistDraft(nextSession);
    if (live) {
      emitLearningEvent({
        eventType: 'session_started',
        studentId,
        sessionId: nextSession.id,
        grade: nextSession.ref.grade,
        topicId: nextSession.ref.topicId,
        subunitId: nextSession.ref.subtopicId,
        templateId: null,
        questionId: null,
        payload: {
          purpose: assignment ? 'homework' : 'practice',
          assignmentId: assignment?.id ?? null,
          questionLimit: assignment?.questionCount ?? null,
        },
      });
    }
  }, [persistDraft, live, access, studentId]);

  const recordHint = useCallback(() => {
    if (!live || !session) return;
    const question = currentQuestion(session);
    if (!question || session.awaitingNext) return;
    const meta = questionMetadata(question.id);
    emitLearningEvent({
      eventType: 'hint_opened',
      studentId,
      sessionId: session.id,
      grade: session.ref.grade,
      topicId: session.ref.topicId,
      subunitId: session.ref.subtopicId,
      templateId: meta.templateId,
      questionId: question.id,
      payload: { hintId: 'practice-hint', level: 1 },
    });
  }, [live, session, studentId]);

  const answer = useCallback(
    (choice: string, hintUsed?: boolean): Submission | null => {
      // Guests (preview) may answer locally; persistAttempt above still skips saving for them.
      if (!session) return null;
      const submission = submitAnswer(session, choice, new Date(), hintUsed);
      if (!submission) return null;

      setSession(submission.state);
      persistDraft(submission.state);
      if (submission.state.completed) persistAttempt(submission.state, session.startedAt);
      if (live) {
        const question = submission.question;
        const meta = questionMetadata(question.id);
        const priorAttempts = session.answers.filter((item) => item.questionId === question.id).length;
        const base = {
          studentId,
          sessionId: submission.state.id,
          grade: submission.state.ref.grade,
          topicId: submission.state.ref.topicId,
          subunitId: submission.state.ref.subtopicId,
        };
        emitLearningEvent({
          ...base,
          eventType: 'answer_submitted',
          templateId: meta.templateId,
          questionId: question.id,
          payload: {
            answer: choice,
            correct: submission.result.correct,
            attempt: priorAttempts + 1,
            hintUsed: hintUsed === true,
            difficulty: question.difficulty,
            generationSeed: meta.generationSeed,
          },
        });
        if (submission.state.completed) {
          emitLearningEvent({
            ...base,
            eventType: 'session_ended',
            templateId: null,
            questionId: null,
            payload: { completed: true, reason: 'completed' },
          });
        }
      }
      return submission;
    },
    [session, preview, persistAttempt, persistDraft, live, studentId],
  );

  const next = useCallback(() => {
    if (!session) return;
    // Generate only when the queue is running low, so generation never blocks
    // the answer the student just gave.
    // Top up with questions at the level the *current* score has unlocked, so
    // the next question belongs to the band the student has just reached.
    const refill =
      session.queue.length <= 3
        ? generateBatch(session.ref, REFILL_BATCH, {
            avoid: refillAvoid(session),
            level: usesLevelBands(session.ref.grade)
              ? levelForScore(session.score)
              : undefined,
          })
        : [];
    const updated = advance(session, refill);
    setSession(updated);
    persistDraft(updated);
    if (live && updated.exhausted && !session.exhausted) {
      emitLearningEvent({
        eventType: 'session_ended',
        studentId,
        sessionId: updated.id,
        grade: updated.ref.grade,
        topicId: updated.ref.topicId,
        subunitId: updated.ref.subtopicId,
        templateId: null,
        questionId: null,
        payload: { completed: false, reason: 'exhausted' },
      });
    }
  }, [session, persistDraft, live, studentId]);

  const skip = useCallback(() => {
    if (!session) return;
    const refill =
      session.queue.length <= 3
        ? generateBatch(session.ref, REFILL_BATCH, {
            avoid: refillAvoid(session),
            level: usesLevelBands(session.ref.grade)
              ? levelForScore(session.score)
              : undefined,
          })
        : [];
    const skipped = session.queue[0] ? session.questions[session.queue[0]] : null;
    const updated = skipQuestion(session, refill);
    if (updated === session) return;
    setSession(updated);
    persistDraft(updated);
    if (live && skipped) {
      const meta = questionMetadata(skipped.id);
      emitLearningEvent({
        eventType: 'question_skipped',
        studentId,
        sessionId: session.id,
        grade: session.ref.grade,
        topicId: session.ref.topicId,
        subunitId: session.ref.subtopicId,
        templateId: meta.templateId,
        questionId: skipped.id,
        payload: { attemptedBefore: false },
      });
    }
  }, [session, persistDraft, live, studentId]);

  const stop = useCallback(() => {
    if (!session) return;
    const ended = endSession(session);
    persistAttempt(ended, session.startedAt);
    if (live && !session.completed && !session.exhausted) {
      emitLearningEvent({
        eventType: 'session_ended',
        studentId,
        sessionId: ended.id,
        grade: ended.ref.grade,
        topicId: ended.ref.topicId,
        subunitId: ended.ref.subtopicId,
        templateId: null,
        questionId: null,
        payload: { completed: false, reason: 'stopped' },
      });
    }
    const original = suspended.current;
    suspended.current = null;
    persistDraft(original);
    setSession(original);
    setGrade(original?.ref.grade ?? grade);
    setActiveAssignmentId(original?.assignmentId ?? null);
  }, [session, grade, persistAttempt, persistDraft, live, studentId]);

  const clearSession = useCallback(() => {
    const original = suspended.current;
    suspended.current = null;
    persistDraft(original);
    setSession(original);
    if (original) setGrade(original.ref.grade);
    setActiveAssignmentId(original?.assignmentId ?? null);
  }, [persistDraft]);
  const saveDiagnosticFinding = useCallback((finding: DiagnosticFinding) => {
    if (preview || !parseFinding(finding)) return false;
    if (live) memory.diagnosticFinding = finding;
    else if (!saveFinding(studentId, finding)) return false;
    setDiagnosticFinding(finding);
    return true;
  }, [preview, live, memory, studentId]);
  const saveGrade1Result = useCallback(async (finding: Grade1Finding) => {
    const validated=parseGrade1Finding(finding);
    if (preview || !validated) return false;
    if (live) {
      memory.grade1Finding = validated;
      setGrade1Finding(validated);
      if (!client) return false;
      try { await saveGrade1Remote(client,studentId,validated); return true; }
      catch { return false; }
    }
    if (!saveGrade1Finding(studentId, validated)) return false;
    setGrade1Finding(validated);
    return true;
  }, [preview, live, client, memory, studentId]);
  const practiseDiagnosticSkill = useCallback((ref: SubtopicRef) => {
    if (live && access?.canFreePractice !== true) return false;
    if (!session || session.completed || session.exhausted || suspended.current || !getSubtopic(ref.grade, ref.topicId, ref.subtopicId) || !hasTemplates(ref)) return false;
    const questions = generateBatch(ref, OPENING_BATCH, { level: usesLevelBands(ref.grade) ? 1 : undefined });
    if (!questions.length) return false;
    // Preserve the original draft, including homework, until returning from practice.
    suspended.current = session;
    const targeted = { ...startSession(ref, questions), assignmentId: null };
    setSession(targeted);
    setGrade(ref.grade);
    setActiveAssignmentId(null);
    if (live) {
      emitLearningEvent({
        eventType: 'session_started',
        studentId,
        sessionId: targeted.id,
        grade: targeted.ref.grade,
        topicId: targeted.ref.topicId,
        subunitId: targeted.ref.subtopicId,
        templateId: null,
        questionId: null,
        payload: { purpose: 'practice', assignmentId: null, questionLimit: null },
      });
    }
    return true;
  }, [session, live, access, studentId]);

  const value = useMemo<PracticeContextValue>(() => {
    // A free-practice session is not homework merely because its subtopic matches.
    const activeAssignment = assignments.find((assignment) => assignment.id === activeAssignmentId) ?? null;

    return {
      preview,
      diagnosticFinding,
      grade1Finding,
      saveGrade1Finding: saveGrade1Result,
      diagnosticStorage: live ? 'account' : 'device',
      saveDiagnosticFinding,
      practiseDiagnosticSkill,
      attempts,
      assignments,
      session,
      suspendedSession: suspended.current,
      sessionHost: sessionHost.current,
      grade,
      setGrade,
      activeAssignment,
      refreshAssignments: live && CONNECTED_HOMEWORK_REVIEW ? refreshAssignments : null,
      startPractice,
      recordHint,
      answer,
      next,
      skip,
      stop,
      clearSession,
      stats: gradeStats(attempts, grade, assignments),
      overall: overallStats(attempts, assignments),
      progressFor: (ref: SubtopicRef) => progressFor(attempts, ref),
      progressForAssignment: (assignment: Assignment) => progressForAssignment(attempts, assignment),
      templateCountFor,
      isPlayable,
      access: live ? access : LOCAL_ACCESS,
      accessError: live ? accessError : false,
      canFreePractice,
      refreshAccess,
    };
  }, [preview, diagnosticFinding, grade1Finding, saveGrade1Result, saveDiagnosticFinding, practiseDiagnosticSkill, attempts, assignments, grade, session, activeAssignmentId, live, refreshAssignments, startPractice, recordHint, answer, next, skip, stop, clearSession, templateCountFor, isPlayable, access, accessError, canFreePractice, refreshAccess]);

  if (loadState === 'loading') return <div className="student-container" role="status">მონაცემები იტვირთება…</div>;
  if (loadState === 'error') return <div className="student-container" role="alert"><p>მონაცემები ვერ ჩაიტვირთა. სცადე ხელახლა ან დაუკავშირდი აკადემიას.</p><button type="button" className="btn btn-primary" onClick={() => setReload((v) => v + 1)}>ხელახლა ცდა</button></div>;
  return <PracticeContext.Provider value={value}>
    {testAssignmentError && <div className="student-container" role="alert">დავალებები ვერ ჩაიტვირთა. შეამოწმე ბრაუზერის საცავი.</div>}
    {syncError && <div className="student-container" role="alert"><p>შედეგი ვერ შეინახა. არ დახურო გვერდი და სცადე ხელახლა.</p><button type="button" className="btn btn-primary" onClick={() => void syncPending()}>ხელახლა შენახვა</button></div>}
    {children}
    {sessionHost.current && createPortal(<PracticeSessionHost />, sessionHost.current)}
  </PracticeContext.Provider>;
}

/** Attach the persistent runner without remounting it when a student page changes. */
export function PracticeHostSlot() {
  const {sessionHost}=usePractice();
  const slot=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const element=slot.current;
    if(!sessionHost || !element)return;
    element.appendChild(sessionHost);
    // A catalog can be very tall. When its runner replaces the list, the old
    // scroll position otherwise leaves the new question above the viewport.
    window.scrollTo({top: 0, left: 0, behavior: 'instant'});
    sessionHost.querySelector<HTMLElement>('.session-title')?.focus({preventScroll: true});
    return ()=>{if(sessionHost.parentElement===element){sessionHost.dispatchEvent(new Event('axi-practice-detached'));element.removeChild(sessionHost);}};
  },[sessionHost]);
  return <div ref={slot}/>;
}

/** Keeps the original runner mounted while a separate targeted session is active. */
export function PracticeSnapshot({session,children}:{session:SessionState;children:ReactNode}) {
  const context=usePractice();
  const activeAssignment=context.assignments.find(item=>item.id===session.assignmentId) ?? null;
  const value=useMemo(()=>({...context,session,grade:session.ref.grade,activeAssignment}),[context,session,activeAssignment]);
  return <PracticeContext.Provider value={value}>{children}</PracticeContext.Provider>;
}

export function usePractice(): PracticeContextValue {
  const ctx = useContext(PracticeContext);
  if (!ctx) throw new Error('usePractice must be used inside PracticeProvider');
  return ctx;
}

export { CURRICULUM, getGrade, getSubtopic, getTopic };
