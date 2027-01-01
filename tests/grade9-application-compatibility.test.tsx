// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { CURRICULUM, getGrade } from '../src/practice/curriculum';
import { GRADE_IDS, isGradeId, subtopicKey, topicSubtopics, type SubtopicRef } from '../src/practice/types';
import { TEMPLATE_REGISTRY } from '../src/practice/templates/catalog';
import { generateBatch, generateQuestion, hasTemplates, templateCount } from '../src/practice/generator';
import { loadStudentPractice } from '../src/practice/supabaseStore';
import { parseSnapshot } from '../src/learning-path/path';
import { buildSkillEvidence, skillRef } from '../src/adaptive/evidence';
import { connectedClassrooms, previewClassrooms } from '../src/teacher/classroomData';
import { createTestAssignments, readTestAssignments, TEST_ASSIGNMENTS_KEY } from '../src/teacher/testAssignments';
import { drawTemplate, generateSections, newTest, validateContent, validateSections } from '../src/teacher/testMakerData';
import { buildProgressReport, reportMessage, type ReportRow } from '../src/teacher/progressReport';
import { validProfileRequest } from '../src/admin/data';
import { parseStudentGrade } from '../src/student/parseStudentGrade';
import { PracticeProvider, usePractice } from '../src/practice/PracticeProvider';
import { SubtopicRow } from '../src/practice/components/SubtopicRow';
import { TestMakerBrowser } from '../src/teacher/TestMakerBrowser';
import { loadParentChild, loadParentChildren } from '../src/parent/data';
import { LESSON_CONTENT } from '../src/lessons/content';
import type { Attempt } from '../src/practice/store';

const grade9 = getGrade(9);

function findPlayable() {
  for (const topic of grade9.topics) {
    for (const unit of topic.units) {
      for (const subtopic of unit.subtopics) {
        const ref: SubtopicRef = { grade: 9, topicId: topic.id, subtopicId: subtopic.id };
        const templates = TEMPLATE_REGISTRY.forSubtopic(ref);
        if (templates.length < 2) continue;
        const paper = templates.find((template) => {
          for (const seed of [1, 2, 3, 4, 5]) {
            try { drawTemplate(template.id, seed); return true; } catch { /* try another seed */ }
          }
          return false;
        });
        if (paper) return { topic, unit, subtopic, ref, templates, paper };
      }
    }
  }
  throw new Error('No playable Grade 9 subtopic with two templates and a paper variant');
}

function findMissing() {
  const topic = grade9.topics.find((item) => item.id === 'g9-algebraic-identities-and-factorisation')!;
  const unit = topic.units.find((item) => item.subtopics.some((subtopic) => subtopic.id === 'u04-01'))!;
  const subtopic = unit.subtopics.find((item) => item.id === 'u04-01')!;
  const ref: SubtopicRef = { grade: 9, topicId: topic.id, subtopicId: subtopic.id };
  return { topic, unit, subtopic, ref };
}

const playable = findPlayable();
const missing = findMissing();

function practiceClient(rows: { assignments?: unknown[]; attempts?: unknown[] } = {}) {
  const eqCalls: [string, unknown][] = [];
  const client = {
    from(table: string) {
      const q = {
        select: () => q,
        eq: (column: string, value: unknown) => { eqCalls.push([column, value]); return q; },
        order: () => q,
        range: async (start: number, end: number) => ({
          data: (table === 'homework_assignments' ? rows.assignments ?? [] : rows.attempts ?? []).slice(start, end + 1),
          error: null,
        }),
      };
      return q;
    },
  } as unknown as SupabaseClient;
  return { client, eqCalls };
}

function grade9AttemptRow() {
  return {
    attempt_id: 'attempt-1',
    assignment_id: null,
    grade: 9,
    topic_id: playable.ref.topicId,
    subunit_id: playable.ref.subtopicId,
    result: {
      id: 'attempt-1', ref: playable.ref, key: subtopicKey(playable.ref),
      score: 100, correct: 1, incorrect: 0,
      startedAt: '2027-01-10T10:00:00+04:00', finishedAt: '2027-01-10T10:00:05+04:00',
      seconds: 5, completed: true, answers: [],
    },
  };
}

function grade9AnswerAttempt(id: string, questions: string[], correct: boolean, at: string): Attempt {
  return {
    id, ref: playable.ref, key: subtopicKey(playable.ref),
    score: correct ? 100 : 0, correct: correct ? questions.length : 0, incorrect: correct ? 0 : questions.length,
    startedAt: at, finishedAt: at, seconds: 1, completed: true,
    answers: questions.map((questionId) => ({ questionId, choice: 'x', correct, at })),
  };
}

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });

describe('shared Grade 1-9 validation', () => {
  it('uses one shared range and rejects invalid grades', () => {
    expect(GRADE_IDS).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(CURRICULUM.map((item) => item.grade)).toEqual([...GRADE_IDS]);
    for (const grade of GRADE_IDS) expect(isGradeId(grade)).toBe(true);
    for (const invalid of [0, 10, -1, 1.5, NaN, Infinity, '9', 'IX', null, undefined, {}]) {
      expect(isGradeId(invalid)).toBe(false);
    }
    for (const grade of [1, 2, 3, 4, 5, 6, 7, 8, 9]) expect(parseStudentGrade(String(grade))).toBe(grade);
    expect(parseStudentGrade('IX')).toBe(9);
    expect(parseStudentGrade('IX კლასი')).toBe(9);
    for (const invalid of ['0', '10', '-1', 'X', '9.5', '']) expect(parseStudentGrade(invalid)).toBeNull();
  });

  it('accepts Grades 1-9 and rejects invalid grades in admin, teacher, path and evidence validators', async () => {
    const actor = '00000000-0000-4000-8000-000000000001';
    const request = {
      requestId: '10000000-0000-4000-8000-000000000001',
      targetId: '00000000-0000-4000-8000-000000000002',
      role: 'student' as const, displayName: 'Child', firstName: 'Child', grade: 9, reference: 'AUTH-1',
    };
    for (const grade of GRADE_IDS) expect(validProfileRequest(actor, { ...request, grade })).toBe(true);
    for (const grade of [0, 10, -1, 1.5, NaN, '9' as unknown as number]) {
      expect(validProfileRequest(actor, { ...request, grade })).toBe(false);
    }

    const snapshot = {
      id: 'path-1', grade: 9, curriculumVersion: '2027-01',
      createdAt: '2027-01-01T00:00:00Z', status: 'active',
      topics: grade9.topics.map((topic, position) => ({ id: topic.id, title: topic.title, position })),
      baseline: { status: 'incomplete', reason: 'not assessed', scores: {} },
    };
    expect(parseSnapshot(snapshot)).not.toBeNull();
    for (const grade of [0, 10, -1, 1.5, '9', null]) {
      expect(parseSnapshot({ ...snapshot, grade })).toBeNull();
    }
    expect(skillRef(9, playable.ref.topicId, playable.ref.subtopicId)).toEqual(playable.ref);
    for (const grade of [0, 10, -1, 1.5, NaN]) {
      expect(skillRef(grade, playable.ref.topicId, playable.ref.subtopicId)).toBeNull();
    }
    const at = '2027-01-10T10:00:00+04:00';
    const templateId = playable.templates[0].id;
    const validAttempt = grade9AnswerAttempt('one', [`${templateId}~1`], false, at);
    expect(buildSkillEvidence([validAttempt], Date.parse('2027-01-10T20:00:00Z'))[0].status).toBe('insufficient');
    const invalidGrade = { ...validAttempt, ref: { ...playable.ref, grade: 10 as never } };
    expect(buildSkillEvidence([invalidGrade], Date.parse('2027-01-10T20:00:00Z'))).toEqual([]);
    expect(buildSkillEvidence([{ ...validAttempt, ref: { ...playable.ref, subtopicId: missing.subtopicId } }], Date.parse('2027-01-10T20:00:00Z'))).toEqual([]);

    const store = previewClassrooms([]);
    await expect(store.save({ name: 'Grade 9', grade: 9, description: '' }, null)).resolves.toBeUndefined();
    for (const grade of [0, 10, -1, 1.5]) {
      await expect(store.save({ name: 'Invalid', grade, description: '' }, null)).rejects.toThrow('Invalid classroom');
    }
    const connectedRoom = { id: 'class9', name: 'Grade 9', grade: 9, description: '', archived_at: null, created_at: '2027-01-01T00:00:00Z', revision: 1, student_count: 0 };
    const connected = connectedClassrooms({
      rpc: (name: string) => name === 'teacher_classrooms_list'
        ? { order() { return this; }, range: async () => ({ data: [connectedRoom], error: null }) }
        : Promise.resolve({ data: true, error: null }),
    } as unknown as SupabaseClient);
    expect((await connected.list())[0].grade).toBe(9);

    const base = newTest();
    expect(() => validateContent({ ...base, grade: 9 })).not.toThrow();
    for (const grade of [0, 10, -1, 1.5, NaN]) {
      expect(() => validateContent({ ...base, grade })).toThrow('Invalid test');
    }
    const section = {
      id: 'one', grade: 9, quantity: 1,
      topicId: playable.ref.topicId, unitId: playable.unit.id, subtopicId: playable.ref.subtopicId, templateId: playable.paper.id,
    };
    expect(validateSections([section], true)).toBe(1);
    for (const grade of [0, 10, -1, 1.5]) {
      expect(() => validateSections([{ ...section, grade }], true)).toThrow('Invalid sections');
    }
  });

  it('accepts Grade 9 parent child and attempt rows while rejecting invalid grades', async () => {
    const parentId = '00000000-0000-4000-8000-000000000001';
    const childId = '00000000-0000-4000-8000-000000000002';
    let childGrade = 9;
    const rpc = vi.fn(async (name: string) => {
      if (name === 'parent_review_children') return { data: [{ student_id: childId, display_name: 'Child', grade: childGrade }], error: null };
      if (name === 'parent_review_recent_attempts') return { data: [{ attempt_id: 'a1', created_at: '2027-01-10T10:00:00Z', grade: 9, topic_id: playable.ref.topicId, subunit_id: playable.ref.subtopicId, score: null }], error: null };
      if (name === 'parent_published_lesson_notes') return { data: [], error: null };
      return { data: null, error: null };
    });
    const client = {
      auth: { getUser: async () => ({ data: { user: { id: parentId } }, error: null }) },
      from: () => { const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: { role: 'parent' }, error: null }) }; return q; },
      rpc,
    } as unknown as SupabaseClient;
    expect(await loadParentChildren(client, parentId)).toEqual([{ studentId: childId, name: 'Child', grade: 9 }]);
    const detail = await loadParentChild(client, parentId, childId);
    expect(detail.attempts[0].grade).toBe(9);
    childGrade = 10;
    await expect(loadParentChildren(client, parentId)).rejects.toThrow('Unavailable');
  });
});

describe('Grade 9 practice and curriculum access', () => {
  it('retrieves Grade 9 curriculum, registered templates and generated questions', () => {
    expect(grade9.topics).toHaveLength(18);
    expect(grade9.topics.flatMap((topic) => topicSubtopics(topic))).toHaveLength(180);
    expect(TEMPLATE_REGISTRY.all.filter((template) => template.grade === 9)).toHaveLength(900);
    expect(templateCount(playable.ref)).toBeGreaterThanOrEqual(2);
    expect(generateQuestion(playable.ref, 1)).not.toBeNull();
    expect(generateBatch(playable.ref, 4, { seed: 1 }).length).toBeGreaterThan(0);
  });

  it('shows missing-template Grade 9 subtopics as unavailable and cannot start an empty practice session', () => {
    expect(missing.ref.subtopicId).toBe('u04-01');
    expect(hasTemplates(missing.ref)).toBe(false);
    expect(templateCount(missing.ref)).toBe(0);
    expect(generateQuestion(missing.ref, 1)).toBeNull();
    expect(generateBatch(missing.ref, 8)).toEqual([]);

    const noProgress = { bestScore: 0, lastScore: null, attempts: 0, completed: false, correct: 0, incorrect: 0, lastAttemptAt: null };
    render(
      <SubtopicRow
        topic={missing.topic}
        subtopic={missing.subtopic}
        progress={noProgress}
        questionCount={0}
        playable={false}
        onStart={() => { throw new Error('must not start'); }}
      />,
    );
    expect(screen.getAllByText('მალე დაემატება').length).toBeGreaterThan(0);
    expect(screen.getByText('კითხვები ჯერ არ არის დამატებული')).toBeTruthy();
    expect((screen.getByRole('button', { name: /მალე დაემატება/ }) as HTMLButtonElement).disabled).toBe(true);
    cleanup();

    function StartMissing() {
      const { startPractice, session, isPlayable } = usePractice();
      return <>
        <button type="button" onClick={() => startPractice(missing.ref)}>start missing</button>
        <span data-testid="session">{session?.id ?? 'none'}</span>
        <span data-testid="playable">{String(isPlayable(missing.ref))}</span>
      </>;
    }
    render(<PracticeProvider mode="demo" studentId="student" initialGrade={9}><StartMissing /></PracticeProvider>);
    expect(screen.getByTestId('playable').textContent).toBe('false');
    fireEvent.click(screen.getByText('start missing'));
    expect(screen.getByTestId('session').textContent).toBe('none');
  });

  it('keeps learner data scoped to the student and preserves Grade 1-8 and Grade 9 rows', async () => {
    const assignment = {
      id: 'hw-g9', grade: 9, topic_id: playable.ref.topicId, subunit_id: playable.ref.subtopicId,
      assigned_at: '2027-01-09T00:00:00Z', due_at: null, status: 'published', question_count: 10,
    };
    const { client, eqCalls } = practiceClient({ assignments: [assignment], attempts: [grade9AttemptRow()] });
    const loaded = await loadStudentPractice(client, 'student-a');
    expect(loaded.assignments).toHaveLength(1);
    expect(loaded.assignments[0].ref.grade).toBe(9);
    expect(loaded.attempts).toHaveLength(1);
    expect(loaded.attempts[0].ref.grade).toBe(9);
    expect(eqCalls.length).toBeGreaterThanOrEqual(2);
    expect(eqCalls.every(([column, value]) => column === 'student_id' && value === 'student-a')).toBe(true);

    for (const invalidGrade of [0, 10, -1, 1.5]) {
      const invalid = practiceClient({ assignments: [{ ...assignment, grade: invalidGrade }] });
      await expect(loadStudentPractice(invalid.client, 'student-a')).rejects.toThrow('Invalid curriculum grade');
    }
    const oldGrade = { ...assignment, id: 'hw-g8', grade: 8, topic_id: 'g8-real-numbers', subunit_id: 'u01-01' };
    const old = await loadStudentPractice(practiceClient({ assignments: [oldGrade] }).client, 'student-a');
    expect(old.assignments[0].ref.grade).toBe(8);
  });

  it('attaches the number-line ZIP widget to Grade 9 authored lessons', () => {
    const lesson = LESSON_CONTENT['g9-u01-l3'] as any;
    expect(lesson).toBeTruthy();
    const tools = lesson.activities.flatMap((activity: any) =>
      activity.kind === 'explain'
        ? [activity.interactive, ...(activity.additionalInteractives ?? [])].filter(Boolean).map((tool: any) => tool?.tool?.tool)
        : [],
    );
    expect(tools).toContain('zip-number-line');
  });

  it('renders the Grade IX selector and marks missing-template subtopics unavailable in teacher browsers', () => {
    render(<TestMakerBrowser grade={9} onGradeChange={() => {}} canSelectSubtopic={() => false} />);
    expect(document.querySelector('.grade-tab[data-grade="9"]')).toBeTruthy();
    expect(document.querySelector('.grade-tab[data-grade="8"]')).toBeTruthy();
    cleanup();
    render(<TestMakerBrowser grade={9} onGradeChange={() => {}} selectedSubtopicId={missing.subtopic.id} canSelectSubtopic={() => false} />);
    fireEvent.click(screen.getByText(missing.unit.code, { selector: '.accordion-unit-code' }).closest('button')!);
    const button = document.querySelector(`[data-subtopic-id="${missing.subtopic.id}"]`) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('მიუწვდომელია');
  });
});

describe('Grade 9 homework, assessment and reporting', () => {
  it('accepts Grade 9 homework only when templates exist and never creates invented questions', async () => {
    const future = new Date(Date.now() + 86400000).toISOString();
    createTestAssignments({ title: 'G9', instructions: '', dueAt: future, questionCount: 5, subtopics: [playable.ref] });
    expect(readTestAssignments().filter((item) => item.ref.grade === 9)).toHaveLength(1);
    localStorage.removeItem(TEST_ASSIGNMENTS_KEY);
    expect(() => createTestAssignments({ title: 'G9 missing', instructions: '', dueAt: future, subtopics: [missing.ref] })).toThrow('Invalid curriculum');
    expect(readTestAssignments()).toEqual([]);

    const section = {
      id: 'one', grade: 9, quantity: 1,
      topicId: playable.ref.topicId, unitId: playable.unit.id, subtopicId: playable.ref.subtopicId, templateId: playable.paper.id,
    };
    let seed = 0;
    const generated = await generateSections([section], 1, () => ++seed);
    expect(generated).toHaveLength(1);
    expect(generated[0].question.templateId).toBe(playable.paper.id);
    expect(drawTemplate(playable.paper.id, 1)).toBeTruthy();
    expect(() => drawTemplate('g9-missing-template', 1)).toThrow('Unknown template');

    const missingSection = { ...section, topicId: missing.topic.id, unitId: missing.unit.id, subtopicId: missing.subtopic.id, templateId: '' };
    expect(() => validateSections([missingSection], true)).toThrow('Invalid sections');
    await expect(generateSections([missingSection], 1, () => 1)).rejects.toThrow('Invalid sections');
  });

  it('accepts Grade 9 report rows and keeps missing evidence distinct from low mastery', () => {
    const start = '2027-01-10', end = '2027-01-10';
    const at = '2027-01-10T10:00:00+04:00';
    const templates = playable.templates.slice(0, 2);
    const questionIds = [`${templates[0].id}~1`, `${templates[1].id}~1`, `${templates[0].id}~2`, `${templates[1].id}~2`];
    const row = (id: string, answers: number, grade = 9): ReportRow => ({
      attempt_id: id, student_id: 'student', grade, topic_id: playable.ref.topicId, subunit_id: playable.ref.subtopicId,
      result: { answers: Array.from({ length: answers }, (_, index) => ({ questionId: questionIds[index], correct: false, choice: 'x', at })) },
    });

    const noEvidence = buildProgressReport([], 'student', 'Student', start, end);
    expect(noEvidence.topics).toEqual([]);
    expect(noEvidence.skills).toEqual([]);
    expect(reportMessage(noEvidence)).toContain('შენახული პასუხები არ მოიძებნა');
    expect(reportMessage(noEvidence)).not.toContain('0%');

    const oneAnswer = buildProgressReport([row('one', 1)], 'student', 'Student', start, end);
    expect(oneAnswer.topics[0].metadataMissing).toBe(false);
    expect(oneAnswer.skills[0].status).toBe('insufficient');
    expect(reportMessage(oneAnswer)).toContain('მონაცემი არასაკმარისია');
    expect(reportMessage(oneAnswer)).not.toContain('დამატებითი ვარჯიში');

    const lowMastery = buildProgressReport([row('one', 4), row('two', 4)], 'student', 'Student', start, end);
    expect(lowMastery.skills[0].status).toBe('developing');
    expect(reportMessage(lowMastery)).toContain('დამატებითი ვარჯიში');

    const outOfRange = buildProgressReport([row('ten', 4, 10)], 'student', 'Student', start, end);
    expect(outOfRange.topics[0].metadataMissing).toBe(true);
    expect(outOfRange.skills).toEqual([]);
    expect(reportMessage(outOfRange)).toContain('თემა მიუწვდომელია');
  });
});
