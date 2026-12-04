import { describe, expect, it } from 'vitest';
import { CURRICULUM } from '../src/practice/curriculum';
import { topicSubtopics } from '../src/practice/types';
import { generateBatch, regenerateFromId, hasTemplates } from '../src/practice/generator';
import { startSession, submitAnswer, advance } from '../src/practice/session';

/**
 * Grades I, II, and III are placeholder content until the academy's real questions arrive, and
 * a few placeholders are fixed-wording multiple choice with only three distinct
 * phrasings. Any non-empty batch is still a playable session.
 */
const batchSizeFor = (grade: number): number => (grade <= 3 ? 1 : 5);

describe('end to end: generate → play → restore', () => {
  it('every subtopic can be played and the answers are self-consistent', () => {
    let checked = 0;

    for (const grade of CURRICULUM) {
      for (const topic of grade.topics) {
        for (const subtopic of topicSubtopics(topic)) {
          const ref = { grade: grade.grade, topicId: topic.id, subtopicId: subtopic.id };
          if (subtopic.placeholderQuestion && !hasTemplates(ref)) continue; // Non-playable placeholders only.
          const size = batchSizeFor(grade.grade);
          // Seeded so the run is reproducible. Without a seed, `generateBatch`
          // picks a random seed and a randomly-scrambled ordering question can
          // come out already sorted, which leaves no question at all — the run
          // then failed roughly one time in three with no real bug behind it.
          const batch = generateBatch(ref, size, { seed: 20260101 });
          expect(batch.length).toBe(size);

          const state = startSession(ref, batch);
          const current = state.questions[state.queue[0]];
          // A choice question must include its answer among the options; a
          // typed-answer question has no options and must not.
          if (current.answerMode === 'choice') {
            expect(current.options).toContain(current.answer);
          } else if (current.answerMode === 'multi') {
            const marked = current.answer.split(',').map(part => part.trim());
            expect(marked.length).toBeGreaterThan(0);
            expect(marked.length).toBeLessThan(current.options.length);
            expect(marked.every(option => current.options.includes(option))).toBe(true);
          } else {
            // Typed, symbolic, interactive, and ordering questions carry their key instead of options.
            expect(current.options).toEqual([]);
          }

          const submission = submitAnswer(state, current.answer)!;
          expect(submission.result.correct).toBe(true);
          expect(submission.result.score).toBe(4);
          expect(advance(submission.state).awaitingNext).toBe(false);
          checked += 1;
        }
      }
    }

    // 16 grade-I topics of 113 subtopics plus the other grades' subtopics.
    expect(checked).toBeGreaterThanOrEqual(113);
  });

  it('a session restored from storage keeps the same question', () => {
    const ref = { grade: 2 as const, topicId: 'g2-ricxvebi100', subtopicId: 'u01-hundred-chart' };
    const state = startSession(ref, generateBatch(ref, 6, { seed: 1 }));
    const before = state.questions[state.queue[0]];

    // Simulate a reload: keep only ids (as an older draft would) and rebuild.
    const restored = regenerateFromId(before.id)!;
    expect(restored.prompt).toBe(before.prompt);
    expect(restored.options).toEqual(before.options);
    expect(restored.explanation).toBe(before.explanation);
  });

  it('never repeats a question inside one long session', () => {
    const ref = { grade: 1 as const, topicId: 'Sekreba', subtopicId: 'SuratiT-10' };

    let state = startSession(ref, generateBatch(ref, 24));
    const seen = new Set<string>();
    let guard = 0;

    while (state.score < 100 && guard < 200) {
      const current = state.questions[state.queue[0]];
      const key = current.prompt;
      expect(seen.has(key), `repeated prompt: ${key}`).toBe(false);
      seen.add(key);

      const submission = submitAnswer(state, current.answer)!;

      // The provider's refill rule: regenerate when the queue runs low, and
      // exclude every question and every wording this session has shown.
      const used = new Set(Object.keys(submission.state.questions));
      const seenPrompts = submission.state.answers.map(
        (answer) => submission.state.questions[answer.questionId]?.prompt ?? answer.questionId,
      );
      const refill =
        submission.state.queue.length <= 3
          ? generateBatch(ref, 8, { avoid: new Set([...used, ...seenPrompts]) })
          : [];

      state = advance(submission.state, refill);
      guard += 1;
    }

    expect(state.score).toBe(100);
    expect(state.answers).toHaveLength(35);
    expect(seen.size).toBe(35);
  });
});
