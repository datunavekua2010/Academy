import { describe, expect, it } from 'vitest';
import { advance, skipQuestion, startSession, submitAnswer } from '../src/practice/session';
import type { Question, SubtopicRef } from '../src/practice/types';

const ref: SubtopicRef = { grade: 5 as never, topicId: 't', subtopicId: 's' };

const question = (id: string): Question => ({
  id,
  grade: 5,
  topicId: 't',
  subtopicId: 's',
  prompt: `question ${id}`,
  options: ['right', 'other'],
  answer: 'right',
  explanation: 'e',
  difficulty: 1,
});

const pool = Array.from({ length: 10 }, (_, i) => question(`q${i}`));

describe('skipping a question', () => {
  it('moves to the next question without changing the score or the answer count', () => {
    let state = startSession(ref, pool, new Date(), 2);
    const skipped = state.queue[0]!;
    const before = state.queue.slice(1);
    state = skipQuestion(state);
    expect(state.queue[0]).toBe(before[0]);
    expect(state.score).toBe(0);
    expect(state.correct).toBe(0);
    expect(state.incorrect).toBe(0);
    expect(state.answers).toHaveLength(0);
    expect(state.completed).toBe(false);
    expect(state.skippedIds).toEqual([skipped]);
    expect(state.awaitingNext).toBe(false);
  });

  it('does not count a skip toward the homework question limit', () => {
    let state = startSession(ref, pool, new Date(), 2);
    state = skipQuestion(state);
    state = submitAnswer(state, 'right')!.state;
    expect(state.completed).toBe(false);
    state = advance(state, pool);
    state = skipQuestion(state);
    expect(state.completed).toBe(false);
    state = submitAnswer(state, 'right')!.state;
    expect(state.completed).toBe(true);
    expect(state.answers).toHaveLength(2);
    expect(state.skippedIds).toHaveLength(2);
    expect(state.score).toBe(8);
  });

  it('never asks a skipped question again, even when a refill offers its wording under a new id', () => {
    let state = startSession(ref, pool, new Date());
    const skipped = state.questions[state.queue[0]!]!;
    state = skipQuestion(state);
    const copy = { ...skipped, id: 'copy~seed' };
    state = advance(state, [copy]);
    expect(state.queue).not.toContain(skipped.id);
    expect(state.queue).not.toContain(copy.id);
  });

  it('ignores a skip after the question is answered or the session is finished', () => {
    const state = startSession(ref, pool, new Date(), 1);
    const answered = submitAnswer(state, 'right')!.state;
    expect(answered.completed).toBe(true);
    expect(skipQuestion(answered)).toBe(answered);
    expect(skipQuestion(state)).not.toBe(state);
  });

  it('ends as exhausted when every question is skipped', () => {
    let state = startSession(ref, [question('only')], new Date());
    state = skipQuestion(state);
    expect(state.queue).toHaveLength(0);
    expect(state.exhausted).toBe(true);
  });
});
