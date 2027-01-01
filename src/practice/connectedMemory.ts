import type { PendingAttempt } from './supabaseStore';
import type { SessionState } from './session';
import type { Attempt } from './store';
import type { DiagnosticFinding } from '../adaptive/diagnostic';
import type { Grade1Finding } from '../adaptive/grade1-diagnostic';
import type { LearningEvent } from './learningEvents';

/** Bounded so an unreachable backend cannot grow memory without limit. */
export const MAX_PENDING_EVENTS = 200;

/** Per-authenticated-user, in-memory state. Never browser storage or a durable outbox. */
export class ConnectedPracticeMemory {
  draft: SessionState | null = null;
  diagnosticFinding: DiagnosticFinding | null = null;
  grade1Finding: Grade1Finding | null = null;
  private pending: PendingAttempt[] = [];
  private pendingEvents: LearningEvent[] = [];
  private recent = new Map<string, Attempt>();
  private running: Promise<boolean> | null = null;
  private runningEvents: Promise<boolean> | null = null;
  private paused = false;
  pause(): void { this.paused = true; }
  resume(): void { this.paused = false; }

  get size(): number { return this.pending.length; }
  get eventSize(): number { return this.pendingEvents.length; }
  enqueue(item: PendingAttempt): void {
    this.pending.push(item);
    this.recent.set(item.attempt.id, item.attempt);
  }
  /** Keeps the oldest unsent events when the local queue is full. */
  enqueueEvent(event: LearningEvent): void {
    if (this.pendingEvents.length >= MAX_PENDING_EVENTS) return;
    if (this.pendingEvents.some((item) => item.eventId === event.eventId)) return;
    this.pendingEvents.push(event);
  }
  /** One worker per user, in emission order; stops at the first failure. */
  async drainEvents(send: (event: LearningEvent) => Promise<void>, active: () => boolean): Promise<boolean> {
    while (this.runningEvents) {
      const ok = await this.runningEvents;
      if (!ok || !active() || this.paused) return ok;
    }
    if (!active() || this.paused || !this.pendingEvents.length) return true;
    const worker = (async () => {
      try {
        while (active() && !this.paused && this.pendingEvents.length) {
          const event = this.pendingEvents[0];
          await send(event);
          if (this.pendingEvents[0] === event) this.pendingEvents.shift();
        }
        return true;
      } catch { return false; }
    })();
    this.runningEvents = worker;
    try { return await worker; }
    finally { if (this.runningEvents === worker) this.runningEvents = null; }
  }

  /** Do not let a stale read hide a newly saved or still-pending attempt. */
  mergeFetched(fetched: Attempt[]): Attempt[] {
    const pendingIds = new Set(this.pending.map((item) => item.attempt.id));
    for (const item of fetched) {
      if (!pendingIds.has(item.id)) this.recent.delete(item.id);
    }
    const recent = this.recent;
    return [...fetched.filter((item) => !recent.has(item.id)), ...recent.values()];
  }

  /** A single worker per user; a remounted provider waits for the old worker. */
  async drain(send: (item: PendingAttempt) => Promise<void>, active: () => boolean): Promise<boolean> {
    while (this.running) {
      const ok = await this.running;
      if (!ok || !active() || this.paused) return ok;
    }
    if (!active() || this.paused || !this.pending.length) return true;
    const worker = (async () => {
      try {
        while (active() && !this.paused && this.pending.length) {
          const item = this.pending[0];
          await send(item);
          // Only remove the item actually acknowledged, not an item added later.
          if (this.pending[0] === item) this.pending.shift();
        }
        return true;
      } catch { return false; }
    })();
    this.running = worker;
    try { return await worker; }
    finally { if (this.running === worker) this.running = null; }
  }
}
