import { describe, expect, it } from 'vitest';
import { getLessonEntry } from '../src/lessons/catalog';
import { g1ReviewLesson } from '../src/lessons/content/g1-foundations-review';
import { LESSON_CONTENT } from '../src/lessons/content';
import { evaluateAnswer } from '../src/lessons/check';
import { initialAttempt, submitAnswer } from '../src/lessons/attempt';
import { GRADE1_PRACTICE, FOUNDATION_HOMEWORK, REVIEW_SKILLS, REVIEW_100_SKILLS, foundationFollowupId, reviewSkills } from '../src/lessons/grade1Foundations';
import { hasLessonPracticeMapping } from '../src/lessons/followups';
import { hasTemplates } from '../src/practice/generator';
import { getSubtopic } from '../src/practice/curriculum';
import type { QuestionActivity } from '../src/lessons/types';

describe('first grade foundations', () => {
  it('registers the foundations and counting lessons in their topics and has valid independent checks', () => {
    const entries = Object.values(LESSON_CONTENT).filter(lesson => lesson.id.startsWith('g1-'));
    expect(entries).toHaveLength(80);
    for (const lesson of entries) {
      expect(getLessonEntry(lesson.id)).toBeDefined();
      expect(new Set(lesson.activities.map(a => a.id)).size).toBe(lesson.activities.length);
      const checks = lesson.activities.filter((a): a is QuestionActivity => a.kind === 'question' && a.stage === 'check');
      expect(checks.length).toBeGreaterThanOrEqual(2);
      expect(lesson.completion.minCheckCorrect).toBeLessThanOrEqual(checks.length);
      for (const check of checks) {
        expect(check.skill).toBeTruthy();
        if (/^g1-u(?:0[3-9]|1[6789]|2[0-5])-/.test(lesson.id)) expect(check.hints.length).toBeGreaterThan(0);
        else expect(check.hints).toEqual([]);
        const r = check.response;
        const input = r.type === 'choice' ? r.answer : r.type === 'numeric' ? String(r.answer) : r.type === 'line' ? String(r.answer) : r.type === 'takeaway' ? Array.from({length:r.remove}, (_, i) => i).join(',') : r.type === 'order' ? [...r.items].sort((a,b)=>r.direction==='asc'?a-b:b-a).join(',') : r.type === 'collect' ? Array.from({length:r.answer}, (_, i) => i).join(',') : null;
        expect(input, `${lesson.id}/${check.id}`).not.toBeNull();
        expect(evaluateAnswer(check, input!).verdict, `${lesson.id}/${check.id}`).toBe('correct');
      }
    }
    expect(getLessonEntry('g1-u01-l1')?.topicNumber).toBe(9);
    expect(getLessonEntry('g1-u02-l6')).toBeDefined();
  });
  it('records only two review questions and still uses first attempts', () => {
    const checks = LESSON_CONTENT['g1-u02-l6'].activities.filter((a): a is QuestionActivity => a.kind === 'question' && a.stage === 'check');
    expect(checks).toHaveLength(2); expect(new Set(checks.map(a=>a.skill)).size).toBe(2);
    const checks100 = LESSON_CONTENT['g1-u12-l5'].activities.filter((a): a is QuestionActivity => a.kind === 'question' && a.stage === 'check');
    expect(checks100).toHaveLength(2); expect(new Set(checks100.map(a=>a.skill)).size).toBe(2);
    const question = g1ReviewLesson.activities.find((a): a is QuestionActivity => a.kind==='question' && a.response.type === 'numeric')!;
    const wrong = submitAnswer(initialAttempt(), question, 'check', '999');
    const correct = submitAnswer(wrong, question, 'check', String((question.response as {answer:number}).answer));
    expect(correct.status).toBe('correct'); expect(correct.firstTry).toBe(false);
    expect(reviewSkills({ counting: {total: 1, firstCorrect: 0}, tens: {total: 2, firstCorrect: 1}, ordinal: {total: 2, firstCorrect: 2} })).toEqual(['tens']);
  });
  it('maps every follow-up to a real existing bank and excludes old mappings', async () => {
    for (const [lesson, skills] of Object.entries({...FOUNDATION_HOMEWORK, 'g1-u02-l6': REVIEW_SKILLS, 'g1-u12-l5': REVIEW_100_SKILLS})) {
      expect(hasLessonPracticeMapping(lesson)).toBe(false);
      for (const skill of skills) {
        const ref = GRADE1_PRACTICE[skill];
        expect(getSubtopic(ref.grade, ref.topicId, ref.subtopicId)).toBeDefined();
        expect(hasTemplates(ref)).toBe(true);
        expect(hasLessonPracticeMapping(foundationFollowupId(lesson, skill))).toBe(true);
      }
    }
  });
});

// The progress API is browser-backed; exercise it in a DOM test below.
