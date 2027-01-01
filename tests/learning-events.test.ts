import { describe, expect, it, vi } from 'vitest';
import {
  LEARNING_EVENT_TYPES,
  MAX_EVENT_BYTES,
  createLearningEvent,
  emitLearningEvent,
  parseLearningEvent,
  questionMetadata,
  setLearningEventSink,
  type LearningEvent,
  type LearningEventInput,
} from '../src/practice/learningEvents';
import { ConnectedPracticeMemory, MAX_PENDING_EVENTS } from '../src/practice/connectedMemory';
import { saveStudentEvent } from '../src/practice/supabaseStore';

const STUDENT = '00000000-0000-4000-8000-000000000001';
const base = {
  studentId: STUDENT,
  sessionId: 'session-1',
  grade: 2 as const,
  topicId: 'g2-ricxvebi100',
  subunitId: 'u01-tens-and-ones',
  templateId: 'tpl-1',
  questionId: 'tpl-1~42',
};

function answerInput(overrides: Partial<LearningEventInput<'answer_submitted'>> = {}): LearningEventInput<'answer_submitted'> {
  return {
    ...base,
    eventType: 'answer_submitted',
    payload: { answer: '5', correct: true, attempt: 1, hintUsed: false, difficulty: 2, generationSeed: '42' },
    ...overrides,
  };
}

describe('learning-event contract', () => {
  it('accepts every supported event type with its required payload', () => {
    const inputs: LearningEventInput[] = [
      { ...base, eventType: 'session_started', templateId: null, questionId: null, payload: { purpose: 'homework', assignmentId: '00000000-0000-4000-8000-000000000099', questionLimit: 10 } },
      answerInput(),
      { ...base, eventType: 'hint_opened', payload: { hintId: 'practice-hint', level: 1 } },
      { ...base, eventType: 'question_skipped', payload: { attemptedBefore: false } },
      { ...base, eventType: 'session_ended', templateId: null, questionId: null, payload: { completed: false, reason: 'stopped' } },
      { studentId: STUDENT, sessionId: null, grade: 6, topicId: null, subunitId: null, templateId: null, questionId: null, eventType: 'lesson_check_answered', payload: { lessonId: 'g6-u10-l3', checkId: 'check-1', response: '13k', correct: true, attempt: 1 } },
      { studentId: STUDENT, sessionId: null, grade: 6, topicId: null, subunitId: null, templateId: null, questionId: null, eventType: 'lesson_completed', payload: { lessonId: 'g6-u10-l3', status: 'completed' } },
    ];
    expect(LEARNING_EVENT_TYPES).toHaveLength(7);
    for (const input of inputs) {
      const event = createLearningEvent(input);
      expect(event, input.eventType).not.toBeNull();
      expect(parseLearningEvent(event)).toEqual(event);
      expect(event!.eventId).toMatch(/^[0-9a-f-]{36}$/i);
      expect(event!.occurredAt).toMatch(/Z$/);
    }
  });

  it('rejects unknown event types, malformed payloads and oversized events', () => {
    expect(parseLearningEvent({ ...createLearningEvent(answerInput()), eventType: 'mastery_claimed' })).toBeNull();
    expect(createLearningEvent({ ...answerInput(), payload: { ...answerInput().payload, correct: 'yes' } } as never)).toBeNull();
    expect(createLearningEvent({ ...answerInput(), payload: { ...answerInput().payload, attempt: 0 } })).toBeNull();
    expect(createLearningEvent({ ...answerInput(), eventType: 'session_ended', payload: { completed: false, reason: 'closed' } } as never)).toBeNull();
    expect(createLearningEvent({ ...answerInput(), sessionId: null })).toBeNull();
    expect(createLearningEvent({ ...answerInput(), topicId: null })).toBeNull();
    expect(createLearningEvent({ ...answerInput(), payload: { ...answerInput().payload, answer: 'x'.repeat(MAX_EVENT_BYTES + 10) } })).toBeNull();
    expect(createLearningEvent({ ...answerInput(), occurredAt: 'not-a-date' })).toBeNull();
    expect(createLearningEvent({ ...base, eventType: 'lesson_completed', sessionId: null, topicId: null, subunitId: null, payload: { lessonId: 'l', status: 'started' } } as never)).toBeNull();
  });

  it('keeps a stable id across retries and derives template metadata without inventing it', () => {
    const first = createLearningEvent(answerInput({ eventId: '11111111-1111-4111-8111-111111111111' }));
    const retry = createLearningEvent(answerInput({ eventId: '11111111-1111-4111-8111-111111111111' }));
    expect(first?.eventId).toBe(retry?.eventId);
    expect(questionMetadata('tpl-1~42')).toEqual({ templateId: 'tpl-1', generationSeed: '42' });
    expect(questionMetadata('plain-template')).toEqual({ templateId: 'plain-template', generationSeed: null });
    expect(questionMetadata(null)).toEqual({ templateId: null, generationSeed: null });
  });

  it('emits only to a matching verified sink and never throws', () => {
    const delivered: LearningEvent[] = [];
    setLearningEventSink({ studentId: STUDENT, deliver: (event) => delivered.push(event) });
    const lesson = emitLearningEvent({
      eventType: 'lesson_completed',
      sessionId: null,
      grade: 1,
      topicId: null,
      subunitId: null,
      templateId: null,
      questionId: null,
      payload: { lessonId: 'g1-u01-l1', status: 'completed' },
    });
    expect(lesson).not.toBeNull();
    expect(delivered[0].studentId).toBe(STUDENT);
    // A caller cannot submit as another student.
    expect(emitLearningEvent(answerInput({ studentId: '00000000-0000-4000-8000-000000000002' }))).toBeNull();
    setLearningEventSink(null);
    expect(emitLearningEvent(answerInput())).toBeNull();
    setLearningEventSink({ studentId: STUDENT, deliver: () => { throw new Error('sink broke'); } });
    expect(emitLearningEvent(answerInput())).not.toBeNull();
    setLearningEventSink(null);
  });
});

describe('connected memory event queue', () => {
  it('keeps all events in one session, stops at failure, and retries with the same event id', async () => {
    const memory = new ConnectedPracticeMemory();
    const first = createLearningEvent(answerInput({ eventId: '11111111-1111-4111-8111-111111111111', payload: { ...answerInput().payload, answer: 'first' } }))!;
    const second = createLearningEvent({ ...base, eventType: 'question_skipped', payload: { attemptedBefore: false } })!;
    memory.enqueueEvent(first);
    memory.enqueueEvent(first); // same id is not queued twice
    memory.enqueueEvent(second);
    expect(memory.eventSize).toBe(2);

    const sent: string[] = [];
    let offline = true;
    const send = vi.fn(async (event: LearningEvent) => {
      if (offline) throw new Error('offline');
      sent.push(event.eventId);
    });
    expect(await memory.drainEvents(send, () => true)).toBe(false);
    expect(sent).toEqual([]);
    expect(memory.eventSize).toBe(2);
    expect(send).toHaveBeenCalledTimes(1);
    offline = false;
    expect(await memory.drainEvents(send, () => true)).toBe(true);
    expect(sent).toEqual([first.eventId, second.eventId]);
    expect(memory.eventSize).toBe(0);
  });

  it('bounds the queue and keeps order', async () => {
    const memory = new ConnectedPracticeMemory();
    for (let i = 0; i < MAX_PENDING_EVENTS + 5; i += 1) {
      const event = createLearningEvent({ ...base, eventType: 'question_skipped', payload: { attemptedBefore: false } })!;
      memory.enqueueEvent(event);
    }
    expect(memory.eventSize).toBe(MAX_PENDING_EVENTS);
    const order: string[] = [];
    await memory.drainEvents(async (event) => { order.push(event.eventId); }, () => true);
    expect(order).toHaveLength(MAX_PENDING_EVENTS);
    expect(new Set(order).size).toBe(MAX_PENDING_EVENTS);
  });
});

describe('saveStudentEvent duplicate handling', () => {
  const clientWith = (handlers: { insert?: unknown; selectRow?: unknown }) => ({
    from: () => ({
      insert: async () => handlers.insert ?? { error: null },
      select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => handlers.selectRow ?? { data: null, error: null } }) }) }),
    }),
  }) as never;

  it('acknowledges only the exact existing row and rejects a conflicting duplicate', async () => {
    const event = createLearningEvent(answerInput({ eventId: '11111111-1111-4111-8111-111111111111' }))!;
    const row = {
      student_id: STUDENT,
      event_id: event.eventId.toLowerCase(),
      session_id: event.sessionId,
      event_type: event.eventType,
      occurred_at: event.occurredAt,
      grade: event.grade,
      topic_id: event.topicId,
      subunit_id: event.subunitId,
      template_id: event.templateId,
      question_id: event.questionId,
      payload: event.payload,
    };
    await expect(saveStudentEvent(clientWith({ insert: { error: { code: '23505' } }, selectRow: { data: row, error: null } }), STUDENT, event)).resolves.toBeUndefined();
    await expect(saveStudentEvent(clientWith({ insert: { error: { code: '23505' } }, selectRow: { data: { ...row, payload: { ...row.payload, correct: false } }, error: null } }), STUDENT, event)).rejects.toThrow('could not be saved');
    await expect(saveStudentEvent(clientWith({ insert: { error: { code: '42501' } } }), STUDENT, event)).rejects.toThrow('could not be saved');
    await expect(saveStudentEvent(clientWith({}), '00000000-0000-4000-8000-000000000002', event)).rejects.toThrow('Invalid learning event');
  });
});
