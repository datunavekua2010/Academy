import type { GradeId } from './types';

/**
 * Shared learning-event contract.
 *
 * Events are observations recorded at the moment of an interaction. They are
 * not mastery claims: a skip is never an incorrect answer and response timing
 * is never treated as proof of knowledge. `occurredAt` is the client event time
 * in ISO 8601 UTC; the database adds a separate ingestion time (`created_at`).
 */
export const LEARNING_EVENT_TYPES = [
  'session_started',
  'answer_submitted',
  'hint_opened',
  'question_skipped',
  'session_ended',
  'lesson_check_answered',
  'lesson_completed',
] as const;

export type LearningEventType = (typeof LEARNING_EVENT_TYPES)[number];
export type SessionEndReason = 'completed' | 'stopped' | 'exhausted';

export interface LearningEventPayloads {
  session_started: {
    purpose: 'practice' | 'homework';
    assignmentId: string | null;
    questionLimit: number | null;
  };
  answer_submitted: {
    /** The submitted answer as the grading flow saw it. */
    answer: string;
    correct: boolean;
    /** 1-based attempt number for this question inside this session. */
    attempt: number;
    /** True only when a practice hint was explicitly opened before the answer. */
    hintUsed: boolean;
    /** Existing question metadata when available; no invented difficulty is stored. */
    difficulty?: 1 | 2 | 3;
    /** Seed part of a generated question id (`templateId~seed`) when present. */
    generationSeed: string | null;
  };
  hint_opened: {
    hintId: string;
    level: number | null;
  };
  question_skipped: {
    /** Skipping an unanswered question is not an incorrect answer. */
    attemptedBefore: boolean;
  };
  session_ended: {
    completed: boolean;
    reason: SessionEndReason;
  };
  lesson_check_answered: {
    lessonId: string;
    checkId: string;
    response: string | string[] | null;
    correct: boolean;
    attempt: number;
  };
  lesson_completed: {
    lessonId: string;
    status: 'completed';
  };
}

export interface LearningEvent<T extends LearningEventType = LearningEventType> {
  eventId: string;
  eventType: T;
  /** Client event time, ISO 8601 UTC. */
  occurredAt: string;
  studentId: string;
  sessionId: string | null;
  grade: GradeId;
  topicId: string | null;
  subunitId: string | null;
  templateId: string | null;
  questionId: string | null;
  payload: LearningEventPayloads[T];
}

export type LearningEventInput<T extends LearningEventType = LearningEventType> = Omit<
  LearningEvent<T>,
  'eventId' | 'occurredAt'
> & { eventId?: string; occurredAt?: string };

export const MAX_EVENT_BYTES = 16384;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SESSION_REASONS: readonly SessionEndReason[] = ['completed', 'stopped', 'exhausted'];
const EVENT_TYPE_SET = new Set<string>(LEARNING_EVENT_TYPES);

export function isLearningEventType(value: unknown): value is LearningEventType {
  return typeof value === 'string' && EVENT_TYPE_SET.has(value);
}

export function newLearningEventId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') return cryptoApi.randomUUID();
  // Deterministic fallback for very old runtimes; still a valid v4-shaped UUID.
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
const isNullableText = (value: unknown, max: number): value is string | null =>
  value === null || isText(value, max);
const isGrade = (value: unknown): value is GradeId =>
  Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 9;
const isIsoDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(value) && Number.isFinite(Date.parse(value));
const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

function validPayload(type: LearningEventType, payload: unknown): boolean {
  if (!isPlainObject(payload)) return false;
  switch (type) {
    case 'session_started':
      return (payload.purpose === 'practice' || payload.purpose === 'homework')
        && isNullableText(payload.assignmentId, 100)
        && (payload.questionLimit === null || (Number.isInteger(payload.questionLimit) && (payload.questionLimit as number) >= 1 && (payload.questionLimit as number) <= 100));
    case 'answer_submitted':
      return typeof payload.answer === 'string' && payload.answer.length <= 4000
        && typeof payload.correct === 'boolean'
        && Number.isInteger(payload.attempt) && (payload.attempt as number) >= 1 && (payload.attempt as number) <= 1000
        && typeof payload.hintUsed === 'boolean'
        && (payload.difficulty === undefined || payload.difficulty === 1 || payload.difficulty === 2 || payload.difficulty === 3)
        && isNullableText(payload.generationSeed, 80);
    case 'hint_opened':
      return isText(payload.hintId, 100)
        && (payload.level === null || (Number.isInteger(payload.level) && (payload.level as number) >= 0 && (payload.level as number) <= 20));
    case 'question_skipped':
      return typeof payload.attemptedBefore === 'boolean';
    case 'session_ended':
      return typeof payload.completed === 'boolean' && SESSION_REASONS.includes(payload.reason as SessionEndReason);
    case 'lesson_check_answered':
      return isText(payload.lessonId, 120) && isText(payload.checkId, 120)
        && (payload.response === null || (typeof payload.response === 'string' && payload.response.length <= 4000)
          || (Array.isArray(payload.response) && payload.response.length <= 40 && payload.response.every((part) => typeof part === 'string' && part.length <= 500)))
        && typeof payload.correct === 'boolean'
        && Number.isInteger(payload.attempt) && (payload.attempt as number) >= 1 && (payload.attempt as number) <= 1000;
    case 'lesson_completed':
      return isText(payload.lessonId, 120) && payload.status === 'completed';
  }
}

/** Validates a complete event, including its event-specific payload. */
export function parseLearningEvent(value: unknown): LearningEvent | null {
  if (!isPlainObject(value)) return null;
  const event = value as Record<string, unknown>;
  if (!UUID.test(String(event.eventId ?? '')) || !isLearningEventType(event.eventType)) return null;
  if (!isIsoDate(event.occurredAt)) return null;
  if (!isText(event.studentId, 100)) return null;
  if (!isNullableText(event.sessionId, 120)) return null;
  if (!isGrade(event.grade)) return null;
  if (!isNullableText(event.topicId, 120) || !isNullableText(event.subunitId, 120)) return null;
  // Subtopic context is a pair: both present or both absent.
  if ((event.topicId === null) !== (event.subunitId === null)) return null;
  if (!isNullableText(event.templateId, 120) || !isNullableText(event.questionId, 160)) return null;
  if (!validPayload(event.eventType, event.payload)) return null;
  const practiceTypes: readonly LearningEventType[] = ['session_started', 'answer_submitted', 'hint_opened', 'question_skipped', 'session_ended'];
  if (practiceTypes.includes(event.eventType) && event.sessionId === null) return null;
  if (practiceTypes.includes(event.eventType) && (event.topicId === null || event.subunitId === null)) return null;
  try {
    const bytes = new TextEncoder().encode(JSON.stringify(event)).byteLength;
    if (bytes > MAX_EVENT_BYTES) return null;
  } catch {
    return null;
  }
  return event as unknown as LearningEvent;
}

/** Returns a validated event with a stable id and ISO UTC time, or null. */
export function createLearningEvent<T extends LearningEventType>(input: LearningEventInput<T>): LearningEvent<T> | null {
  let occurredAt: string;
  if (input.occurredAt !== undefined) {
    const when = new Date(input.occurredAt);
    if (!Number.isFinite(when.getTime())) return null;
    occurredAt = when.toISOString();
  } else {
    occurredAt = new Date().toISOString();
  }
  const candidate = {
    ...input,
    eventId: input.eventId ?? newLearningEventId(),
    occurredAt,
  };
  const parsed = parseLearningEvent(candidate);
  return parsed ? (parsed as LearningEvent<T>) : null;
}

export type LearningEventSink = {
  /** The verified student identity that owns events for this sink. */
  studentId: string;
  deliver: (event: LearningEvent) => void;
};

let activeSink: LearningEventSink | null = null;

/**
 * The connected practice provider installs a sink for the lifetime of the
 * provider. Other modes have no sink, so emissions are local no-ops.
 */
export function setLearningEventSink(sink: LearningEventSink | null): void {
  activeSink = sink;
}

/**
 * Emits a validated event to the active sink. Practice callers may pass the
 * student id; lesson callers omit it and the sink's verified owner is used.
 * Never throws into UI code.
 */
export function emitLearningEvent<T extends LearningEventType>(
  input: Omit<LearningEventInput<T>, 'studentId'> & { studentId?: string },
): LearningEvent<T> | null {
  const sink = activeSink;
  if (!sink) return null;
  const studentId = input.studentId ?? sink.studentId;
  if (!studentId || studentId !== sink.studentId) return null;
  const event = createLearningEvent({ ...input, studentId } as LearningEventInput<T>);
  if (!event) return null;
  try {
    sink.deliver(event as LearningEvent);
  } catch {
    /* Event capture must never break a lesson or practice session. */
  }
  return event;
}

/** Splits a generated question id (`templateId~seed`) without inventing metadata. */
export function questionMetadata(questionId: string | null | undefined): { templateId: string | null; generationSeed: string | null } {
  if (typeof questionId !== 'string' || !questionId) return { templateId: null, generationSeed: null };
  const index = questionId.indexOf('~');
  if (index <= 0) return { templateId: questionId.slice(0, 120), generationSeed: null };
  const templateId = questionId.slice(0, index);
  const seed = questionId.slice(index + 1);
  return {
    templateId: templateId.slice(0, 120),
    generationSeed: /^\d+$/.test(seed) ? seed : null,
  };
}
