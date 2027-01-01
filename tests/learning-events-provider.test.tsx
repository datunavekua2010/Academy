// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { LearningEvent } from '../src/practice/learningEvents';
import type { Assignment } from '../src/practice/store';

const mock = vi.hoisted(() => ({
  failEvents: false,
  failAttempts: false,
  events: [] as LearningEvent[],
  eventCalls: [] as LearningEvent[],
  attemptCalls: [] as string[],
}));

vi.mock('../src/lib/supabase', () => ({
  supabaseConfiguration: {
    mode: 'connected',
    client: {
      rpc: undefined,
      from: () => ({
        select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
      }),
    },
  },
}));

vi.mock('../src/practice/supabaseStore', () => ({
  loadStudentPractice: async () => ({ attempts: [], assignments: [] }),
  saveStudentAttempt: async (_client: unknown, _studentId: string, item: { attempt: { id: string } }) => {
    mock.attemptCalls.push(item.attempt.id);
    if (mock.failAttempts) throw new Error('offline');
  },
  saveStudentEvent: async (_client: unknown, studentId: string, event: LearningEvent) => {
    mock.eventCalls.push(event);
    if (mock.failEvents) throw new Error('offline');
    if (event.studentId !== studentId) throw new Error('owner mismatch');
    mock.events.push(event);
  },
}));

import { PracticeProvider, usePractice } from '../src/practice/PracticeProvider';
import { ConnectedPracticeMemory } from '../src/practice/connectedMemory';

const REF = { grade: 2 as const, topicId: 'g2-ricxvebi100', subtopicId: 'u01-roman-numerals' };

function Controls() {
  const { session, startPractice, answer, next, skip, stop, recordHint } = usePractice();
  const question = session ? session.questions[session.queue[0]] : null;
  return (
    <>
      <button onClick={() => startPractice(REF)}>start</button>
      <button onClick={() => startPractice(REF, { id: '00000000-0000-4000-8000-000000000099', key: 'k', ref: REF, assignedAt: new Date().toISOString(), dueAt: null, assignedBy: 'teacher', tracking: 'assignment', questionCount: 1 } as Assignment)}>start hw</button>
      <button onClick={recordHint}>hint</button>
      <button onClick={skip}>skip</button>
      <button onClick={() => { if (question) answer(question.answer); }}>answer</button>
      <button onClick={next}>next</button>
      <button onClick={stop}>stop</button>
      <span data-testid="session">{session?.id ?? 'none'}</span>
    </>
  );
}

function renderProvider(memory = new ConnectedPracticeMemory()) {
  const utils = render(
    <PracticeProvider mode="connected" studentId="student-a" initialGrade={2} practiceMemory={memory}>
      <Controls />
    </PracticeProvider>,
  );
  return { ...utils, memory };
}

beforeEach(() => {
  mock.failEvents = false;
  mock.failAttempts = false;
  mock.events = [];
  mock.eventCalls = [];
  mock.attemptCalls = [];
});
afterEach(cleanup);

it('emits session, hint, skip and answer events as they happen without finishing the session', async () => {
  const { memory } = renderProvider();
  await screen.findByText('start');
  fireEvent.click(screen.getByText('start'));
  await waitFor(() => expect(mock.events.map((e) => e.eventType)).toEqual(['session_started']));
  fireEvent.click(screen.getByText('hint'));
  await waitFor(() => expect(mock.events.map((e) => e.eventType)).toContain('hint_opened'));
  fireEvent.click(screen.getByText('skip'));
  await waitFor(() => expect(mock.events.map((e) => e.eventType)).toContain('question_skipped'));
  fireEvent.click(screen.getByText('answer'));
  await waitFor(() => expect(mock.events.map((e) => e.eventType)).toEqual(['session_started', 'hint_opened', 'question_skipped', 'answer_submitted']));

  const started = mock.events[0];
  expect(started.sessionId).toBe(screen.getByTestId('session').textContent);
  expect(started).toMatchObject({ studentId: 'student-a', grade: 2, topicId: REF.topicId, subunitId: REF.subtopicId, payload: { purpose: 'practice', assignmentId: null, questionLimit: null } });
  expect(mock.events[1].payload).toEqual({ hintId: 'practice-hint', level: 1 });
  expect(mock.events[2]).toMatchObject({ sessionId: started.sessionId, payload: { attemptedBefore: false } });
  expect(mock.events[2].templateId).toBeTruthy();
  expect(mock.events[3].payload).toMatchObject({ correct: true, attempt: 1, hintUsed: false });
  // Interrupted: no session_ended and no session-level attempt saved yet.
  expect(mock.events.some((e) => e.eventType === 'session_ended')).toBe(false);
  expect(mock.attemptCalls).toEqual([]);
  expect(memory.eventSize).toBe(0);
});

it('emits session_ended with the real reason on stop and on homework completion', async () => {
  const { unmount } = renderProvider();
  await screen.findByText('start');
  fireEvent.click(screen.getByText('start'));
  await waitFor(() => expect(mock.events).toHaveLength(1));
  fireEvent.click(screen.getByText('stop'));
  await waitFor(() => expect(mock.events.map((e) => e.eventType)).toEqual(['session_started', 'session_ended']));
  expect(mock.events[1].payload).toEqual({ completed: false, reason: 'stopped' });
  unmount();

  mock.events = [];
  mock.eventCalls = [];
  renderProvider();
  await screen.findByText('start hw');
  fireEvent.click(screen.getByText('start hw'));
  await waitFor(() => expect(mock.events).toHaveLength(1));
  expect(mock.events[0]).toMatchObject({ payload: { purpose: 'homework', assignmentId: '00000000-0000-4000-8000-000000000099', questionLimit: 1 } });
  fireEvent.click(screen.getByText('answer'));
  await waitFor(() => expect(mock.events.map((e) => e.eventType)).toEqual(['session_started', 'answer_submitted', 'session_ended']));
  expect(mock.events[2].payload).toEqual({ completed: true, reason: 'completed' });
});

it('does not emit duplicate events when the provider rerenders', async () => {
  const memory = new ConnectedPracticeMemory();
  const first = renderProvider(memory);
  await screen.findByText('start');
  fireEvent.click(screen.getByText('start'));
  await waitFor(() => expect(mock.events).toHaveLength(1));
  const id = screen.getByTestId('session').textContent;
  first.rerender(
    <PracticeProvider mode="connected" studentId="student-a" initialGrade={2} practiceMemory={memory} practiceRevision={1}>
      <Controls />
    </PracticeProvider>,
  );
  first.rerender(
    <PracticeProvider mode="connected" studentId="student-a" initialGrade={2} practiceMemory={memory} practiceRevision={2}>
      <Controls />
    </PracticeProvider>,
  );
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(mock.events).toHaveLength(1);
  expect(mock.events[0].eventType).toBe('session_started');
  expect(screen.getByTestId('session').textContent).toBe(id);
});

it('retains a failed event, retries the same event id, and clears it only after success', async () => {
  mock.failEvents = true;
  const memory = new ConnectedPracticeMemory();
  renderProvider(memory);
  await screen.findByText('start');
  fireEvent.click(screen.getByText('start'));
  await waitFor(() => expect(mock.eventCalls).toHaveLength(1));
  expect(memory.eventSize).toBe(1);
  expect(mock.events).toHaveLength(0);
  const eventId = mock.eventCalls[0].eventId;
  expect(await screen.findByText('ხელახლა შენახვა')).toBeTruthy();

  mock.failEvents = false;
  fireEvent.click(screen.getByText('ხელახლა შენახვა'));
  await waitFor(() => expect(memory.eventSize).toBe(0));
  expect(mock.events).toHaveLength(1);
  expect(mock.events[0].eventId).toBe(eventId);
  expect(mock.eventCalls.every((event) => event.eventId === eventId)).toBe(true);
});

it('ignores events for a different student', async () => {
  const memory = new ConnectedPracticeMemory();
  renderProvider(memory);
  await screen.findByText('start');
  const { emitLearningEvent } = await import('../src/practice/learningEvents');
  act(() => {
    emitLearningEvent({
      eventType: 'lesson_completed', studentId: 'student-b', sessionId: null, grade: 1,
      topicId: null, subunitId: null, templateId: null, questionId: null,
      payload: { lessonId: 'g1-u01-l1', status: 'completed' },
    });
  });
  expect(memory.eventSize).toBe(0);
  expect(mock.events).toHaveLength(0);
});
