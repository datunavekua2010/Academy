import {validatePlaneAnswer,validateNumericFields,validateSlider,validateSetFields,validateJudgmentNumber,validateMathFields,validateTriangle,validateGraphMatch,validateLabelPlane,validatePlotJudgment,validateGraphSystem,validateBalance,validateEquationSystem,validateOrderCards,validateSystemSolver,validatePlotDistance,validatePlotThenPoint,validateGeometryAngle,validateAngleCross,validateCircle,validateTriangleBuilder,validateTriangleAngleBuilder,validateSymmetryLines,validateStatisticsData,validateFrequencyBuilder,validateStatisticsPlot,validateSampleBuilder,validateProbabilityBag,validateDiceExperiment,validateProbabilityTree} from './graph-validation';
import {equivalentSolutionSet,equivalentRatio} from './solution-sets';
import { equivalentPolynomials } from './polynomial';
import { isEquivalentScientific } from './scientific';
import { equivalentMonomials } from './symbolic';
import { shownKey } from './identity';
import { clockMinutes } from './templates/generate';
import { applyAnswer, MAX_SCORE, type AnswerResult } from './scoring';
import type { Question, SubtopicRef } from './types';
import { matchingKeysEqual, normalizeCodeAnswer } from './structured/answer';
import { recordAnswerEvent } from './structured/log';

/**
 * The single practice engine.
 *
 * Homework and free practice both create a `SessionState` through
 * `startSession` and answer through `submitAnswer`. Nothing else in the app is
 * allowed to modify a score.
 *
 * Questions are *generated*, so the session carries the variations it has
 * already drawn (`questions`). A generated question id is `templateId~seed`
 * and the generator is deterministic, so a stored session can always be
 * rebuilt into exactly the same questions after a reload.
 *
 * A perfect run needs 35 answers, far more than a small template set can supply
 * without repeating, so the queue is topped up on demand — the caller passes
 * freshly generated questions to `advance`.
 */

/**
 * Compares a student's answer with the answer key.
 *
 * Multiple-choice answers compare exactly. A typed number must compare by
 * VALUE, not by spelling: "07", " 7 " and "7" are the same answer, and a child
 * marked wrong for a leading space would be learning about keyboards rather
 * than about arithmetic. Georgian digits are not accepted — the pad and the
 * keyboard both produce Latin digits, and silently accepting invented ones
 * would make the key ambiguous.
 */
function answersMatch(question: Question, choice: string): boolean {
  // An ordering answer is a sequence of display positions. Compare the numbers
  // in it rather than the spelling, so "2,1,3" and "2, 1, 3" are the same
  // answer and a stray space cannot mark a correct arrangement wrong.
  if (question.answerMode === 'order') {
    const typed = choice
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((value) => Number.isFinite(value));
    if (question.orderValues && question.orderItems && typed.length === question.orderValues.length && new Set(typed).size === typed.length && typed.every(i => Number.isInteger(i) && i >= 1 && i <= question.orderValues!.length)) {
      const values = typed.map(i => question.orderValues![i - 1]);
      const expectedIndices = question.answer.split(',').map(Number);
      const expectedValues = expectedIndices.map(i => question.orderValues![i - 1]);
      return values.every((value, i) => Math.abs(value - expectedValues[i]) < 1e-10);
    }
    const expected = question.answer
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((value) => Number.isFinite(value));
    return typed.length === expected.length && typed.every((value, i) => value === expected[i]);
  }

  // A typed clock time compares by the moment it names, not by its spelling.
  // `7:00`, `07:00` and `7` are the same time on the same clock, and a child
  // who writes the short form has read the clock correctly — marking that wrong
  // would be testing typing, not time.
  if (question.answerMode === 'time') {
    const typed = clockMinutes(choice);
    const expected = clockMinutes(question.answer);
    return typed !== null && expected !== null && typed === expected;
  }

  // Matching: answer map `itemIndex:choiceIndex` pairs; order of pairs does not matter.
  if (question.answerMode === 'matching') {
    const count = question.matchItems?.length ?? 0;
    if (count < 2) return false;
    const pairCount = question.answer.split('|').filter(Boolean).length;
    return pairCount === count && matchingKeysEqual(choice, question.answer);
  }

  // Code (Python / SQL): compare the normalised solution.
  if (question.answerMode === 'code') {
    return normalizeCodeAnswer(choice, question.codeLanguage) === normalizeCodeAnswer(question.answer, question.codeLanguage);
  }

  if (question.answerMode === 'interactive' && question.interaction?.kind === 'statistics-data') return validateStatisticsData(choice,question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'frequency-builder') return validateFrequencyBuilder(choice,question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'statistics-plot') return validateStatisticsPlot(choice,question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'sample-builder') return validateSampleBuilder(choice,question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'probability-bag') return validateProbabilityBag(choice,question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'dice-experiment') return validateDiceExperiment(choice,question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'probability-tree') return validateProbabilityTree(choice);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'route-distance') {const v=choice.split('|'),a=question.answer.split('|');return v.length===3&&v[0]===a[0]&&v[1]===a[1]&&validateNumericFields(v[2]!,a[2]!);}
  if (question.answerMode === 'interactive' && (question.interaction?.kind === 'rectangle-perimeter' || question.interaction?.kind === 'prism-builder')) return validateNumericFields(choice,question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'unit-converter') {const v=choice.split('|'),a=question.answer.split('|');return v.length===2&&v[0]==='cm'&&validateNumericFields(v[1]!,a[1]!);}
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'right-triangle-tool') { const p=choice.split('|'),a=question.answer.split('|');return p.length===3&&a.length===3&&validateNumericFields(p[2]!,a[2]!)&&(validateNumericFields(p.slice(0,2).join('|'),a.slice(0,2).join('|'))||(question.interaction.mode==='legs'&&validateNumericFields(p.slice(0,2).join('|'),[a[1],a[0]].join('|')))); }
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'pythagorean-checker') {const values=choice.split('|'),spec=question.interaction;if(values.length!==4)return false;const remaining=spec.sides.map(String);for(const side of values.slice(0,3)){const i=remaining.findIndex(expected=>validateNumericFields(side,expected));if(i<0)return false;remaining.splice(i,1);}const [a,b,c]=spec.sides.slice().sort((x,y)=>x-y);return a!+b!>c!&&values[3]===(a!**2+b!**2===c!**2?'right':'not-right');}
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'symmetry-lines') return validateSymmetryLines(choice, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'hexagon-symmetry') return validateNumericFields(choice,question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'shape-scale') return validateNumericFields(choice,question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'sas-congruence') return choice === question.answer;
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'corresponding-side') return validateNumericFields(choice,question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'sss-congruence') return choice === question.answer;
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'triangle-exterior-select') { const parts=choice.split('|'), expected=question.answer.split('|'); return parts.length===2 && parts[0]===expected[0] && validateNumericFields(parts[1]!,expected[1]!); }
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'triangle-angle-builder') return validateTriangleAngleBuilder(choice, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'triangle-builder') return validateTriangleBuilder(choice, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'circle-measure') return validateCircle(choice, question.interaction);
  if (question.answerMode === 'interactive' && (question.interaction?.kind === 'isosceles-angle-builder' || question.interaction?.kind === 'area-builder' || question.interaction?.kind === 'triangle-exterior' || question.interaction?.kind === 'triangle-angle-labels')) return validateNumericFields(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'geometry-measure') return validateNumericFields(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'rectangle-builder') return validateNumericFields(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'regular-polygon') return validateNumericFields(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'angle-cross') return validateAngleCross(choice, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'geometry-angle') return validateGeometryAngle(choice, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'plane' && question.interaction.lineAnswer) return validatePlaneAnswer(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'plot-distance') return validatePlotDistance(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'plot-then-point') return validatePlotThenPoint(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'system-solver') return validateSystemSolver(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'graph-system') return validateGraphSystem(choice, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'balance-system') return validateBalance(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'equation-system') return validateEquationSystem(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'order-cards') return validateOrderCards(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'plot-judgment') return validatePlotJudgment(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'label-plane') return validateLabelPlane(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'slope-triangle') return validateTriangle(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'graph-match') return validateGraphMatch(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'math-fields') return validateMathFields(choice, question.answer, question.interaction);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'set-fields') return validateSetFields(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'judgment-number') return validateJudgmentNumber(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'function-machine') return validateNumericFields(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'function-table') return validateNumericFields(choice, question.answer);
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'linear-slider') return validateSlider(choice, question.interaction);

  // A clock the student set is the same moment on a 12-hour dial, however the
  // hour is written: 3:30 and 15:30 are one position of the hands.
  if (question.answerMode === 'interactive' && question.interaction?.kind === 'clock') {
    const typed = clockMinutes(choice);
    const expected = clockMinutes(question.answer);
    return typed !== null && expected !== null && typed % 720 === expected % 720;
  }

  // A multi-select is right only when the marked *set* is the right set: every
  // option that fits, and none that does not. Marking three right ones out of
  // three but also the one wrong option is wrong; so is stopping one short.
  // The marked options are joined by the same separator in the same display
  // order as `question.answer`, which is a list, so the comparison is between
  // two lists rather than two strings.
  if (question.answerMode === 'multi') {
    const parts = (value: string) =>
      value
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part !== '');
    const typed = parts(choice);
    const expected = parts(question.answer);
    return typed.length === expected.length && typed.every((option) => expected.includes(option));
  }

  if (question.answerMode === 'inequality') return equivalentSolutionSet(choice, question.answer, question.inequalityVariable, question.intervalOnly);
  if (question.answerMode === 'ratio') return equivalentRatio(choice, question.answer, question.ratioSimplified);
  if (question.answerMode === 'polynomial' || question.answerMode === 'factored') return equivalentPolynomials(choice, question.answer, question.answerMode === 'factored');
  if (question.answerMode === 'scientific') return isEquivalentScientific(choice, question.answer);
  if (question.answerMode === 'symbolic' && question.unit === 'U15' && question.subtopic === 'U15.8' && question.questionType === 1) return /(?:π|pi)/i.test(choice) && equivalentMonomials(choice.toLowerCase().replace(/π|pi/g,'p'),question.answer.toLowerCase().replace(/π|pi/g,'p'));
  if (question.answerMode === 'symbolic') return equivalentMonomials(choice, question.answer, question.symbolicNonzero, question.symbolicPositiveOnly);
  if (question.answerMode !== 'number') return choice === question.answer;
  if (question.unit === 'U16' && question.subtopic === 'U16.10' && question.questionType === 5 && choice.trim().endsWith('%')) return validateNumericFields(choice.trim().slice(0,-1),question.answer);

  const compact = choice.replace(/\s+/g, '');
  if (question.numericFraction && /^[+-]?\d+\/[1-9]\d*$/.test(compact)) {
    return [question.answer, ...(question.acceptedAnswers ?? [])].some(value => equivalentMonomials(compact, value));
  }
  const typed = Number(choice.trim().replace(',', '.'));
  const expected = Number(question.answer);
  return Number.isFinite(typed) && ((Number.isFinite(expected) && typed === expected) || (question.acceptedAnswers ?? []).some(value => Number(value) === typed));
}

export interface SessionAnswer {
  questionId: string;
  /**
   * The prompt, picture and items as they were shown.
   *
   * Recorded because a question drops out of `questions` once the session has
   * moved past it, and a refill has to know what has already been asked to
   * avoid asking it again. An id alone cannot do that job: a regenerated
   * question carries a new id, so the old one matches nothing.
   */
  prompt?: string;
  visual?: string;
  /** Exact displayed identity, including generated graphics and interactions. */
  shown?: string;
  /** For ordering questions, the items the student was asked to arrange. */
  orderItems?: string[];
  choice: string;
  /** Whether a practice hint was opened before this answer; absent on older records. */
  hintUsed?: boolean;
  correct: boolean;
  previousScore: number;
  scoreAfter: number;
  delta: number;
  at: string;
}

export interface SessionState {
  id: string;
  /** The exact assignment survives local draft reloads. */
  assignmentId?: string | null;
  /** A short voluntary check uses the same questions and scoring, never homework. */
  diagnostic?: boolean;
  diagnosticDone?: boolean;
  ref: SubtopicRef;
  /** Question ids still to be answered, current question first. */
  queue: string[];
  /** Every generated variation in this session, keyed by id. */
  questions: Record<string, Question>;
  score: number;
  correct: number;
  incorrect: number;
  startedAt: string;
  finishedAt: string | null;
  /** True after the score reaches 100 or the question limit is answered. */
  completed: boolean;
  /** Optional homework question limit; the session ends after this many answers. */
  questionLimit?: number;
  /**
   * True when the subtopic's material has run out before 100.
   *
   * This is an ending, not an error: a subtopic with a finite set of questions
   * (nineteen numbers, four shapes) simply cannot supply a 35-question session.
   * The score reached is the result. Distinguishing this from a broken load is
   * what stops the student being told "სცადე თავიდან" after a perfect run.
   */
  exhausted?: boolean;
  /** True when the last answer has been submitted but not advanced past. */
  awaitingNext: boolean;
  answers: SessionAnswer[];
  /** Ids of questions the student skipped; they are never asked again this session. */
  skippedIds?: string[];
  /** Shown identities of skipped questions, so a new draw of the same wording is dropped. */
  skippedShown?: string[];
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Adds questions to the session's own store without touching the queue. */
export function addQuestions(
  state: SessionState,
  questions: Question[],
): Record<string, Question> {
  if (questions.length === 0) return state.questions;
  const next = { ...state.questions };
  // Never overwrite. An id is `templateId~seed`, so a draw that repeats a seed
  // produces the same id — writing it over an existing question silently
  // replaced something the student had not yet been asked, and the prompt it
  // carried could then appear twice in one session.
  for (const question of questions) {
    if (!next[question.id]) next[question.id] = question;
  }
  return next;
}

export function startSession(
  ref: SubtopicRef,
  questions: Question[],
  now = new Date(),
  questionLimit?: number,
): SessionState {
  if (questions.length === 0) {
    throw new Error('Cannot start a practice session without questions');
  }

  // De-duplicated by what the student actually sees, not by id.
  //
  // An id encodes the template and the seed, so two different templates can
  // draw the same wording — two number-line walks that happen to start at 3 and
  // take 2 steps read identically — and both then sit in the opening queue.
  // Measured at 39 in 200 sessions before this filter existed.
  const seenKeys = new Set<string>();
  const opening = shuffle(questions).filter((question) => {
    const key = shownKey(question);
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    return true;
  });

  return {
    id: makeId('session'),
    ref,
    queue: opening.map((question) => question.id),
    questions: Object.fromEntries(questions.map((question) => [question.id, question])),
    score: 0,
    correct: 0,
    incorrect: 0,
    startedAt: now.toISOString(),
    finishedAt: null,
    completed: false,
    ...(questionLimit && questionLimit > 0 ? { questionLimit } : {}),
    awaitingNext: false,
    answers: [],
  };
}

export function currentQuestion(state: SessionState): Question | null {
  if (state.completed) return null;
  const id = state.queue[0];
  return id ? state.questions[id] ?? null : null;
}

/** Number of questions still queued *after* the current one. */
export function remainingInQueue(state: SessionState): number {
  return Math.max(0, state.queue.length - 1);
}

export interface Submission {
  state: SessionState;
  result: AnswerResult;
  question: Question;
}

/**
 * Applies one answer. The score band is determined by the score before the
 * answer (inside `applyAnswer`), the score is clamped to 0…100, and the session
 * finishes exactly at 100.
 *
 * `state.awaitingNext` guards against a second submission for the same
 * question, so a double tap or double click can never score twice.
 */
export function submitAnswer(
  state: SessionState,
  choice: string,
  now = new Date(),
  hintUsed?: boolean,
): Submission | null {
  const question = currentQuestion(state);
  if (!question || state.awaitingNext || state.diagnosticDone) return null;

  const correct = answersMatch(question, choice);
  const result = applyAnswer(state.score, correct);
  const reachedLimit = Boolean(state.questionLimit && state.answers.length + 1 >= state.questionLimit);
  const finished = result.score >= MAX_SCORE || reachedLimit;
  const mistakeTag = correct ? undefined : question.mistakeTags?.[choice] ?? undefined;
  const startedMs = Date.parse(state.startedAt);
  recordAnswerEvent({
    skill: `${state.ref.grade}/${state.ref.topicId}/${state.ref.subtopicId}`,
    answer: choice,
    ...(mistakeTag ? { mistakeTag } : {}),
    attempt: state.answers.length + 1,
    timeMs: Number.isFinite(startedMs) ? Math.max(0, now.getTime() - startedMs) : 0,
    at: now.toISOString(),
  });

  return {
    question,
    result,
    state: {
      ...state,
      score: result.score,
      correct: state.correct + (correct ? 1 : 0),
      incorrect: state.incorrect + (correct ? 0 : 1),
      completed: finished,
      finishedAt: finished ? now.toISOString() : state.finishedAt,
      awaitingNext: true,
      answers: [
        ...state.answers,
        {
          questionId: question.id,
          prompt: question.prompt,
          visual: question.visual,
          shown: shownKey(question),
          orderItems: question.orderItems,
          choice,
          ...(hintUsed === undefined ? {} : { hintUsed }),
          correct,
          previousScore: result.previousScore,
          scoreAfter: result.score,
          delta: result.delta,
          at: now.toISOString(),
        },
      ],
    },
  };
}

/**
 * Moves to the next question.
 *
 * `refill` holds newly generated variations. They are added to the session when
 * the queue runs low, which keeps generation off the critical path: the student
 * always has a next question ready without waiting.
 */
export function advance(
  state: SessionState,
  refill: Question[] = [],
): SessionState {
  if (state.completed || state.exhausted || state.diagnosticDone) return state;

  const [, ...rest] = state.queue;
  let queue = rest;
  let questions = state.questions;

  // An id encodes the drawn question, so answering it means it must never be
  // asked again. Remembering the ids we have stepped past lets the check below
  // catch a repeat whatever route it took into the queue.
  const answeredIds = new Set([
    ...state.answers.map((answer) => answer.questionId),
    ...(state.skippedIds ?? []),
  ]);
  const keyOf = (id: string): string => {
    const question = questions[id];
    return question ? shownKey(question) : id;
  };
  // Everything the student has already been shown this session. A queue entry
  // is dropped if it repeats one of those — otherwise the same wording comes
  // back simply because it was queued under a second id.
  const shownAlready = new Set<string>();
  for (const answer of state.answers) {
    if (answer.prompt) {
      shownAlready.add(
        answer.shown ?? shownKey({ prompt: answer.prompt, visual: answer.visual, orderItems: answer.orderItems }),
      );
    }
  }
  for (const shown of state.skippedShown ?? []) shownAlready.add(shown);
  const keep = new Set<string>();
  queue = queue.filter((id) => {
    if (answeredIds.has(id)) return false;
    const key = keyOf(id);
    if (keep.has(key) || shownAlready.has(key)) return false;
    keep.add(key);
    return true;
  });

  // Runs whenever the queue is short, not only when the refill is non-empty:
  // the de-duplication below also repairs a queue that already carries the same
  // question twice, and skipping it left the student on a question they had
  // just answered.
  if (queue.length < 3) {
    // Only append variations this session has not used yet. The prompt check is
    // the important one: a regenerated question gets a fresh id, so filtering by
    // id alone would let the same wording back into the queue.
    // Keyed on the prompt *and* the picture: a positional question shows a row
    // and asks one of several things about it, so the same sentence over a
    // different row is a different question, and the same row asked about a
    // different position is one too.
    //
    // Answered questions are included. `state.questions` only keeps what is
    // still ahead, so filtering on it alone let a question the student had
    // just finished be queued again.
    const shown = new Set(Object.values(state.questions).map(shownKey));
    for (const answer of state.answers) {
      if (answer.prompt) {
        shown.add(answer.shown ?? shownKey({ prompt: answer.prompt, visual: answer.visual, orderItems: answer.orderItems }));
      }
    }
    for (const skipped of state.skippedShown ?? []) shown.add(skipped);
    // A prompt already waiting in the queue counts as shown, even when it
    // arrived under a different id. `startSession` and a refill can both hand
    // over the same wording, and the queue would then ask it twice.
    for (const id of queue) {
      const waiting = state.questions[id];
      if (waiting) shown.add(shownKey(waiting));
    }
    // `state.questions[id]` is checked even when that id has already been
    // answered: an id encodes the drawn question, so a refill offering the same
    // id is offering the same question again. `addQuestions` deliberately will
    // not overwrite it, so queueing it would point the student at nothing.
    const unused = refill.filter(
      (question) =>
        !state.questions[question.id] &&
        !answeredIds.has(question.id) &&
        !shown.has(shownKey(question)),
    );
    if (unused.length > 0) {
      questions = addQuestions(state, unused);
      const lastId = queue[queue.length - 1];
      // `addQuestions` may have declined an id collision, so only queue the
      // questions that are actually in the session now.
      queue = [
        ...queue,
        ...shuffle(unused)
          .filter((q) => questions[q.id] === q)
          .map((q) => q.id)
          .filter((id) => id !== lastId),
      ];
    }
  }

  // Nothing left to ask and the score is short of 100: the subtopic has run
  // out of material. Ending here is the honest outcome — the alternative is a
  // queue that empties under a student who was doing everything right.
  //
  // Recomputed, never inherited: an earlier refill can legitimately come back
  // empty when the queue is briefly too long, and carrying that flag forward
  // marked the session finished while questions were still waiting.
  const exhausted = !state.completed && queue.length === 0 && state.score < MAX_SCORE;

  return { ...state, queue, questions, awaitingNext: false, exhausted };
}

/**
 * Skips the current question without scoring it.
 *
 * The skipped question is remembered by id and by shown wording, so neither a
 * refill nor a later draw can bring it back. A skip does not count as an answer
 * and does not use up a homework question limit; the score is unchanged.
 */
export function skipQuestion(
  state: SessionState,
  refill: Question[] = [],
): SessionState {
  if (state.completed || state.exhausted || state.diagnosticDone || state.awaitingNext) return state;
  const question = currentQuestion(state);
  if (!question) return state;
  return advance(
    {
      ...state,
      skippedIds: [...(state.skippedIds ?? []), question.id],
      skippedShown: [...(state.skippedShown ?? []), shownKey(question)],
    },
    refill,
  );
}

/** Ends a session before 100 points (the score is kept as the final result). */
export function endSession(state: SessionState, now = new Date()): SessionState {
  return {
    ...state,
    awaitingNext: false,
    finishedAt: state.finishedAt ?? now.toISOString(),
  };
}

export function isFinished(state: SessionState | null): boolean {
  return Boolean(state?.finishedAt) || Boolean(state?.completed) || Boolean(state?.exhausted);
}

/**
 * Rebuilds a stored draft, regenerating any question the stored state lost
 * (older drafts kept a `pool` instead of `questions`).
 */
export function hydrateDraft(
  draft: SessionState,
  resolve: (id: string) => Question | null,
): SessionState {
  const questions: Record<string, Question> = { ...(draft.questions ?? {}) };
  for (const id of draft.queue) {
    if (!questions[id]) {
      const question = resolve(id);
      if (question) questions[id] = question;
    }
  }
  return { ...draft, questions };
}
