// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { advance, startSession, submitAnswer } from '../src/practice/session';
import { newAttempt, progressForAssignment, type Assignment } from '../src/practice/store';
import type { Question, SubtopicRef } from '../src/practice/types';
import { createHomework } from '../src/teacher/homework';
import { createTestAssignments, readTestAssignments } from '../src/teacher/testAssignments';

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

describe('homework question limit', () => {
  it('ends the session after exactly the chosen number of answers', () => {
    let state = startSession(ref, pool, new Date(), 5);
    for (let i = 0; i < 4; i += 1) {
      const current = state.questions[state.queue[0]]!;
      const submission = submitAnswer(state, current.answer)!;
      expect(submission.state.completed).toBe(false);
      state = advance(submission.state, pool);
    }
    const last = submitAnswer(state, state.questions[state.queue[0]]!.answer)!;
    expect(last.state.completed).toBe(true);
    expect(last.state.finishedAt).not.toBeNull();
    expect(last.state.answers).toHaveLength(5);
    expect(submitAnswer(last.state, 'right')).toBeNull();
  });

  it('still ends at 100 points before the question limit', () => {
    let state = startSession(ref, pool, new Date(), 100);
    let guard = 0;
    let next = 100;
    while (state.score < 100 && guard < 100) {
      const submission = submitAnswer(state, state.questions[state.queue[0]]!.answer)!;
      state = advance(submission.state, [question(`extra${next++}`)]);
      guard += 1;
    }
    expect(state.score).toBe(100);
    expect(state.completed).toBe(true);
    expect(state.answers).toHaveLength(35);
  });

  it('marks the attempt and the assignment completed when the limit is reached', () => {
    let state = startSession(ref, pool, new Date(), 2);
    state = submitAnswer(state, 'wrong')!.state;
    const done = submitAnswer(advance(state, pool), 'wrong')!.state;
    expect(done.score).toBeLessThan(100);
    const attempt = newAttempt(done, done.startedAt);
    expect(attempt.completed).toBe(true);
    const assignment: Assignment = {
      id: 'a1',
      key: `${ref.grade}/${ref.topicId}/${ref.subtopicId}`,
      ref,
      assignedAt: done.startedAt,
      dueAt: null,
      assignedBy: 'teacher',
      tracking: 'assignment',
      questionCount: 2,
    };
    expect(progressForAssignment([{ ...attempt, assignmentId: 'a1' }], assignment).completed).toBe(true);
  });
});

describe('homework question count form data', () => {
  it('stores the chosen count and rejects out-of-range values', () => {
    localStorage.clear();
    const subtopics: SubtopicRef[] = [{ grade: 1, topicId: 'Sekreba', subtopicId: 'SuratiT-10' }];
    const base = { title: 'T', instructions: '', dueAt: '2099-01-01T12:00', subtopics };
    for (const bad of [0, 101, 1.5, Number.NaN]) {
      expect(() => createTestAssignments({ ...base, questionCount: bad })).toThrow();
    }
    expect(readTestAssignments()).toEqual([]);
    createTestAssignments({ ...base, questionCount: 25 });
    expect(readTestAssignments()[0]?.questionCount).toBe(25);
    createTestAssignments(base);
    expect(readTestAssignments()[1]?.questionCount).toBe(10);
  });

  it('sends the chosen count to the homework create function', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: ['id1'], error: null });
    const client = { rpc } as unknown as SupabaseClient;
    const subtopics: SubtopicRef[] = [{ grade: 1, topicId: 'Sekreba', subtopicId: 'SuratiT-10' }];
    await createHomework(client, {
      requestId: 'r1',
      studentId: 'child',
      title: 'T',
      instructions: '',
      dueAt: null,
      subtopics,
      questionCount: 15,
    });
    expect(rpc).toHaveBeenCalledWith('teacher_homework_create', expect.objectContaining({ p_question_count: 15 }));
  });
});
