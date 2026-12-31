/**
 * Anonymous structured-answer log.
 *
 * No student identity is stored: only skill, student answer, mistake tag,
 * attempt number, elapsed time and timestamp. The buffer is bounded and kept
 * in memory for the active session/diagnostics; the app can forward it to an
 * analytics sink later without changing the runner.
 */
export interface AnswerEvent {
  skill: string;
  answer: string;
  mistakeTag?: string;
  attempt: number;
  timeMs: number;
  at: string;
}

const MAX_EVENTS = 300;
const events: AnswerEvent[] = [];

function sink(): AnswerEvent[] {
  const holder = globalThis as typeof globalThis & { __axiomAnswerEvents?: AnswerEvent[] };
  return (holder.__axiomAnswerEvents ??= []);
}

export function recordAnswerEvent(event: AnswerEvent): void {
  const list = sink();
  if (events.length >= MAX_EVENTS) events.shift();
  if (list.length >= MAX_EVENTS) list.shift();
  events.push(event);
  list.push(event);
}

export function getAnswerEvents(): AnswerEvent[] {
  return [...events];
}

export function resetAnswerEvents(): void {
  events.length = 0;
  sink().length = 0;
}
