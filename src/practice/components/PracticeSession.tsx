import { useEffect, useRef, useState } from 'react';
import { usePractice } from '../PracticeProvider';
import { getSubtopic, getTopic } from '../curriculum';
import { signed } from '../format';
import { MAX_SCORE } from '../scoring';
import type { Submission } from '../session';
import { bandForLevel, levelForScore, usesLevelBands } from '../levels';
import { ScoreMeter } from './ScoreMeter';
import { learningStage } from '../../ui/learningStage';
import { Encouragement } from './Encouragement';
import { PictureView, pictureTargets } from '../pictures/PictureView';
import type { PickProps } from '../pictures/PictureView';
import { describedPictures, pictorialize } from '../pictures/parse';
import type { Picture, Segment } from '../pictures/types';
import { InteractionView } from '../interactions/InteractionView';
import { AxiHelp } from '../../adaptive/AxiHelp';

const LETTERS = ['ა', 'ბ', 'გ', 'დ', 'ე', 'ვ'];

/**
 * Is this picture a character-drawn clock face?
 *
 * The dial is drawn on a grid of spaces and `·`/`●`/`┼`, so it needs a
 * monospace font and its whitespace preserved — the general `.question-visual`
 * is proportional and `pre-line`, which is right for a row of objects and
 * destroys a dial. The centre mark is the tell: nothing else in the app draws
 * one.
 */
const isDial = (visual: string): boolean => visual.includes('┼');

/**
 * Is this picture a row of coins drawn as character tokens?
 *
 * Same reason as the dial, and the same failure if it is missed: a coin is a
 * rounded box containing its denomination, so it needs a fixed-width font and
 * its padding kept. The tell is the token corner, which nothing else draws.
 */
const isCoins = (visual: string): boolean => visual.includes('╭');

/**
 * The picture in words, for a student who cannot see it.
 *
 * The visual is `aria-hidden` because a clock dial or a purse of box-drawing
 * characters read aloud is noise — a screen reader announces „box drawing light
 * down and right, horizontal, …“ for every token. But hiding it also hides the
 * question: „რამდენი თეთრია ყულაბაში“ with no prompt figure is unanswerable.
 *
 * So the picture gets a sentence instead. Only the two drawn shapes need it —
 * a coin purse becomes „5, 5 და 10 თეთრი მონეტები“, an amount tag becomes its
 * amount — and a visual that is already words (a row of emoji does not occur in
 * U14) falls back to the text itself.
 */
function visualText(visual: string): string {
  if (!visual.includes('╭') && !visual.includes('◆')) return visual;
  // Every token's middle row, in the order they appear, labelled per purse.
  const lines = visual.split('\n');
  const parts: string[] = [];
  let current: number[] = [];
  let label: string | null = null;
  const flush = () => {
    if (current.length === 0) return;
    const coins = current.map((coin) => `${coin}`);
    parts.push(`${label ? `${label}: ` : ''}${coins.join(', ')} თეთრი მონეტა`);
    current = [];
    label = null;
  };
  for (const line of lines) {
    const tagged = line.match(/^◆\s*(\d+)\s*თეთრი/);
    if (tagged) {
      flush();
      parts.push(`${tagged[1]} თეთრი`);
      continue;
    }
    const labelled = line.match(/^(#?\d*)\s*$/);
    if (labelled && line.trim() !== '') {
      // A purse or an item label standing on its own line: „ანა“, „①“, „#2“.
      flush();
      label = line.trim();
      continue;
    }
    for (const match of line.matchAll(/│\s*(\d+)\s*│/g)) current.push(Number(match[1]));
  }
  flush();
  return parts.join('; ');
}

/** Every per-picture class a visual needs, so the stylesheet rule is one place. */
const visualClass = (visual: string): string => {
  const classes = ['question-visual'];
  if (isDial(visual)) classes.push('question-visual-dial');
  if (isCoins(visual)) classes.push('question-visual-coins');
  return classes.join(' ');
};

/**
 * One question runner for every practice session. Assigned homework and free
 * practice both land here — there is no second activity component.
 */
export function PracticeSession({ onExit }: { onExit: () => void }) {
  const { session, answer, next, skip, stop, recordHint, activeAssignment, saveDiagnosticFinding, practiseDiagnosticSkill, diagnosticStorage, saveGrade1Finding } = usePractice();
  const [choice, setChoice] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  /** Positions (1-based) the student has tapped so far, in order. */
  const [sequence, setSequence] = useState<number[]>([]);
  /** Matching: selected choice index per item index. */
  const [matchPicks, setMatchPicks] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState<Submission | null>(null);
  const [confirmStop, setConfirmStop] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  // Reset only when the question itself changes — NOT when it is answered,
  // otherwise the feedback card would disappear immediately.
  const currentId = session?.queue[0];
  useEffect(() => {
    setChoice(null);
    setTyped('');
    setSequence([]);
    setMatchPicks({});
    setFeedback(null);
    setConfirmStop(false);
    setHintUsed(false);
  }, [session?.id, currentId]);

  if (!session) return null;

  // The session carries its own generated questions (id = templateId~seed),
  // so the screen never needs to reach back into a question bank.
  const question = currentId ? session.questions[currentId] : undefined;
  const topic = getTopic(session.ref.grade, session.ref.topicId);
  const subtopic = getSubtopic(session.ref.grade, session.ref.topicId, session.ref.subtopicId);

  // Decided before the guard, because an ended session legitimately has no
  // current question left to render.
  const limitReached = session.completed && session.score < MAX_SCORE && Boolean(session.questionLimit) && session.answers.length >= (session.questionLimit ?? 0);
  const finished = session.completed || session.score >= MAX_SCORE;
  // The material running out is an ending, not a failed load — the branch below
  // renders it. Only a genuinely missing topic/subtopic/question is an error.
  if (!topic || !subtopic || (!question && !finished && !session.exhausted)) {
    return (
      <div className="practice-stage" data-learning-stage={learningStage(session.ref.grade)} data-grade-band={session.ref.grade <= 3 ? 'young' : 'older'} data-grade={session.ref.grade}>
        <p className="demo-note">სესია ვერ ჩაიტვირთა. სცადე თავიდან.</p>
        <button type="button" className="btn btn-primary" onClick={onExit}>
          დაბრუნება
        </button>
      </div>
    );
  }

  // The engine owns the questions; the view only renders the current one.
  const answered = session.awaitingNext;
  const complete = finished;
  // The subtopic ran out of questions before the score was complete.
  const exhausted = !complete && Boolean(session.exhausted) && !limitReached;
  const diagnosticDone = Boolean(session.diagnosticDone);
  // The level the *current* score has earned. It moves down as well as up, so a
  // student who slips back gets the easier questions again rather than being
  // stuck with material they have just failed.
  const level = usesLevelBands(session.ref.grade) ? levelForScore(session.score) : 1;
  const attemptMode = activeAssignment ? 'საშინაო დავალება' : session.diagnostic ? 'მოკლე შემოწმება' : 'ვარჯიში';

  const submit = (value: string) => {
    if (answered || value.trim() === '') return;
    const submission = answer(value, hintUsed);
    if (!submission) return;
    setChoice(value);
    setFeedback(submission);
    window.requestAnimationFrame(() =>
      feedbackRef.current?.focus({ preventScroll: false }),
    );
  };

  const choose = (option: string) => submit(option);
  const symbolicMode = question?.answerMode === 'symbolic';
  const inequalityMode = question?.answerMode === 'inequality';
  const ratioMode = question?.answerMode === 'ratio';
  const polynomialMode = question?.answerMode === 'polynomial' || question?.answerMode === 'factored';
  const scientificMode = question?.answerMode === 'scientific';
  const entryMode = question?.answerMode === 'number' || symbolicMode || scientificMode || polynomialMode || inequalityMode || ratioMode;
  const timeMode = question?.answerMode === 'time';
  const orderMode = question?.answerMode === 'order';
  const multiMode = question?.answerMode === 'multi';
  const matchingMode = question?.answerMode === 'matching';
  const codeMode = question?.answerMode === 'code';

  /**
   * Multi-select: the student toggles options, then checks the set.
   *
   * The marked set is not an answer on its own — a set of one is indistinguishable
   * from a single choice, and a question with two right answers would be marked
   * wrong the moment the first was tapped. So the taps accumulate and only the
   * button submits, in display order, which is the order `question.answer` is
   * written in.
   */
  const toggleMulti = (option: string) => {
    if (answered) return;
    setChoice((current) => {
      const marked = current === null ? [] : current.split('\n');
      return (marked.includes(option)
        ? marked.filter((entry) => entry !== option)
        : [...marked, option]
      ).join('\n');
    });
  };

  /** The marked set in the order the options are printed, joined as the key is. */
  const markedAnswer = (): string => {
    const marked = choice === null ? [] : choice.split('\n');
    return (question?.options ?? []).filter((option) => marked.includes(option)).join(', ');
  };

  /** Tapping an item appends it to the sequence; tapping it again removes it. */
  const tapOrder = (position: number) => {
    if (answered) return;
    setSequence((current) =>
      current.includes(position)
        ? current.filter((entry) => entry !== position)
        : [...current, position],
    );
  };

  // The question's pictures. Templates draw them as text; `pictorialize` reads
  // that text back as data and the renderer draws real artwork instead. The
  // wording of the question is untouched — only the lines that were a picture
  // are lifted out of it.
  const visualSegments: Segment[] = question?.visual
    ? pictorialize(question.visual, { isVisual: true, clocks: question.clocks })
    : [];
  const promptSegments: Segment[] = question ? pictorialize(question.prompt, { isVisual: false }) : [];
  // A picture the question's words describe but never drew (a model of tens and ones).
  const described: Picture[] =
    question && !question.interaction && !question.pictures?.length && !question.visual && !pictorialize(question.prompt, { isVisual: false }).some((s) => s.type === 'picture')
      ? describedPictures(question.prompt)
      : [];
  const hasVisualPicture = visualSegments.some((segment) => segment.type === 'picture');
  const hasPromptPicture = promptSegments.some((segment) => segment.type === 'picture');
  const allPictures: Picture[] = [...visualSegments, ...promptSegments].flatMap((segment) =>
    segment.type === 'picture' ? [segment.picture] : [],
  );

  /**
   * Answering on the picture. If the answer to the question is something the
   * picture itself shows — a number on the chart, a coin, a day, a shape — the
   * student may tap it there instead of choosing it from the list. The tap is
   * submitted exactly like a chosen option, so the engine marks it the same way.
   * A „how many“ question is never answered by tapping, because a count is not
   * one of the things drawn.
   */
  const answerText = question ? String(question.answer) : '';
  const targetValues = allPictures.flatMap((picture) => pictureTargets(picture));
  const asksCount = question ? /რამდენ/.test(question.prompt) : false;
  const pickable =
    Boolean(question) &&
    (question?.answerMode === 'choice' || question?.answerMode === 'number' || question?.answerMode === undefined) &&
    !asksCount &&
    targetValues.some((value) => normalisePick(value, answerText) === answerText);
  const pick: PickProps | undefined = pickable
    ? {
        enabled: !answered,
        onPick: (value) => submit(normalisePick(value, answerText)),
        stateOf: (value) => {
          if (!answered) return undefined;
          const normalised = normalisePick(value, answerText);
          if (normalised === answerText) return 'correct';
          return normalised === choice ? 'wrong' : undefined;
        },
      }
    : undefined;

  const renderSegment = (segment: Segment, index: number, asVisual: boolean) =>
    segment.type === 'picture' ? (
      <PictureView key={`${asVisual ? 'v' : 'p'}${index}`} picture={segment.picture} pick={pick} />
    ) : asVisual ? (
      <p key={`v${index}`} className={visualClass(segment.text)}>
        {segment.text}
      </p>
    ) : (
      <p key={`p${index}`} className="question-prompt">
        {segment.text}
      </p>
    );

  return (
    <div className="practice-stage" data-learning-stage={learningStage(session.ref.grade)} data-grade-band={session.ref.grade <= 3 ? 'young' : 'older'} data-grade={session.ref.grade}>
      <div className="session-top">
        <button type="button" className="back-link as-button" onClick={onExit}>
          <span aria-hidden="true">←</span> სესიიდან გასვლა
        </button>
        <span className={`session-mode ${activeAssignment ? 'is-homework' : ''}`}>
          {activeAssignment ? '📌 ' : '✦ '}{attemptMode}
        </span>
      </div>

      <div className="session-head">
        <div>
          <span className="session-path">
            {topic.emoji} {topic.title} <span aria-hidden="true">/</span> {subtopic.title}
          </span>
          <h1 className="session-title" tabIndex={-1}>
            {activeAssignment ? 'საშინაო დავალება' : subtopic.title}
          </h1>
          <p className="session-meta">
            {session.questionLimit && <>მიზანი: <strong>{session.questionLimit}</strong> კითხვა · </>}
            {session.correct + session.incorrect}{' '}
            {session.correct + session.incorrect === 1 ? 'პასუხი' : 'პასუხი'} · სწორი{' '}
            <strong>{session.correct}</strong> · არასწორი <strong>{session.incorrect}</strong>
            {session.skippedIds && session.skippedIds.length > 0 && (
              <> · გამოტოვებული <strong>{session.skippedIds.length}</strong></>
            )}
            {usesLevelBands(session.ref.grade) && (
              <>
                {' '}
                · დონე <strong>{level}</strong> — {bandForLevel(level).label}
              </>
            )}
          </p>
        </div>
        <ScoreMeter score={session.score} label="სესიის ქულა" />
      </div>

      {diagnosticDone ? (
        <div className="session-complete" role="status"><h2>მოკლე შემოწმება დასრულდა</h2><p>{session.correct} სწორი და {session.incorrect} არასწორი პასუხი. ეს პასუხები შემდგომი რჩევისთვის გამოიყენება; ერთი შემოწმება ცოდნის საბოლოო შეფასება არ არის.</p><button type="button" className="btn btn-primary" onClick={onExit}>გაგრძელება</button></div>
      ) : exhausted ? (
        <div className="session-complete" role="status">
          <div className="complete-badge" aria-hidden="true">
            ✓
          </div>
          <h2>ამ თემის კითხვები ამოიწურა.</h2>
          <p>
            ქულა: <strong>{session.score}</strong> / {MAX_SCORE} · {session.correct} სწორი და{' '}
            {session.incorrect} არასწორი პასუხი. ეს თემა ჯერ ამ რაოდენობის კითხვას გვაძლევს,
            ამიტომ სესია აქ სრულდება.
          </p>
          <div className="page-actions">
            <button type="button" className="btn btn-primary" onClick={onExit}>
              გაგრძელება
            </button>
          </div>
        </div>
      ) : limitReached ? (
        <div className="session-complete" role="status">
          <div className="complete-badge" aria-hidden="true">
            ✓
          </div>
          <h2>დავალება დასრულდა — {session.questionLimit} კითხვა.</h2>
          <p>
            ქულა: <strong>{session.score}</strong> / {MAX_SCORE} · {session.correct} სწორი და{' '}
            {session.incorrect} არასწორი პასუხი.
          </p>
          <div className="page-actions">
            <button type="button" className="btn btn-primary" onClick={onExit}>
              გაგრძელება
            </button>
          </div>
        </div>
      ) : complete ? (
        <div className="session-complete" role="status">
          <div className="complete-badge" aria-hidden="true">
            ✓
          </div>
          <h2>{MAX_SCORE} ქულა! სესია დასრულებულია.</h2>
          {feedback && <Encouragement correct={feedback.result.correct} />}
          <div className="complete-stats">
            <div className="complete-stat">
              <span>სწორი</span>
              <strong>{session.correct}</strong>
            </div>
            <div className="complete-stat">
              <span>არასწორი</span>
              <strong>{session.incorrect}</strong>
            </div>
            <div className="complete-stat">
              <span>ქულა</span>
              <strong>{session.score}</strong>
            </div>
          </div>
          <div className="page-actions">
            <button type="button" className="btn btn-primary" onClick={onExit}>
              გაგრძელება
            </button>
          </div>
        </div>
      ) : question ? (
        <div className="question-card">
          <div className="question-progress-row">
            <span className="question-count">კითხვა #{session.correct + session.incorrect + 1}{session.questionLimit ? ` / ${session.questionLimit}` : ''}</span>
            <span className="question-progress" aria-hidden="true">
              <span
                className="question-progress-fill"
                style={{ width: `${Math.max(0, Math.min(100, Math.round(session.score)))}%` }}
              />
            </span>
            <span className="question-score-pill">
              ქულა <strong>{session.score}</strong>
            </span>
            <span className="question-bank-hint">ავტომატურად გენერირებული</span>
          </div>
          <AxiHelp key={`help:${question.id}`} question={question} sessionId={session.id} originalChoice={session.answers.find(item=>item.questionId===question.id)?.choice} subtopic={subtopic} answered={answered} correct={feedback?.result.correct ?? session.answers.find(item=>item.questionId===question.id)?.correct} repeatedMistakes={session.answers.slice(-3).filter(item=>!item.correct).length >= 2} onHint={()=>{recordHint();setHintUsed(true);}} diagnosticStorage={diagnosticStorage} onSaveGrade1={saveGrade1Finding} onSaveDiagnostic={saveDiagnosticFinding} onPractiseDiagnostic={practiseDiagnosticSkill} homework={Boolean(activeAssignment)} />
          {(question.pictures ?? []).map((picture, index) => (
            <PictureView key={`t${index}`} picture={picture} />
          ))}
          {described.map((picture, index) => (
            <PictureView key={`d${index}`} picture={picture} />
          ))}
          {hasVisualPicture ? (
            visualSegments.map((segment, index) => renderSegment(segment, index, true))
          ) : (
            question.visual && (
              /* Text visuals that could not be read as a picture keep their
                 old drawing: a row of objects, or the character grid. */
              <>
                <p className={visualClass(question.visual)} aria-hidden="true">
                  {question.visual}
                </p>
                <p className="visually-hidden">{visualText(question.visual)}</p>
              </>
            )
          )}
          {hasPromptPicture ? (
            promptSegments.map((segment, index) => renderSegment(segment, index, false))
          ) : (
            <p className="question-prompt">{question.prompt}</p>
          )}
          {pick?.enabled && (
            <p className="pic-pick-hint">შეგიძლია პასუხი სურათზეც მონიშნო — შეეხე სწორ ადგილს.</p>
          )}

          {question.answerMode === 'interactive' && question.interaction ? (
            <InteractionView
              key={question.id}
              spec={question.interaction}
              answer={question.answer}
              done={answered}
              chosen={answered ? choice : null}
              onSubmit={submit}
            />
          ) : matchingMode ? (
            <div className="answer-matching">
              <p className="answer-matching-hint">
                შეუსაბამე თითოეულ ელემენტს ერთი შესაბამისი ვარიანტი.
              </p>
              <div className="answer-matching-list">
                {(question.matchItems ?? []).map((item, index) => (
                  <label key={`${item}-${index}`} className="answer-matching-row">
                    <span className="answer-matching-item">{index + 1}. {item}</span>
                    <select
                      className="answer-matching-select"
                      value={matchPicks[index] ?? ''}
                      disabled={answered}
                      onChange={(event) =>
                        setMatchPicks((current) => ({ ...current, [index]: event.target.value }))
                      }
                      aria-label={`${index + 1}-ე ელემენტის შესაბამისი ვარიანტი`}
                    >
                      <option value="">აირჩიე...</option>
                      {(question.matchChoices ?? []).map((choice, choiceIndex) => (
                        <option key={`${choice}-${choiceIndex}`} value={String(choiceIndex)}>
                          {choice}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-primary"
                disabled={answered || (question.matchItems ?? []).some((_, index) => matchPicks[index] === undefined || matchPicks[index] === '')}
                onClick={() =>
                  submit((question.matchItems ?? []).map((_, index) => `${index}:${matchPicks[index]}`).join('|'))
                }
              >
                შემოწმება
              </button>
              {answered && (
                <p className={`answer-entry-result ${feedback?.result.correct ? 'is-correct' : 'is-wrong'}`}>
                  სწორი შესაბამისობაა:{' '}
                  <strong>
                    {question.answer
                      .split('|')
                      .filter(Boolean)
                      .map((pair) => {
                        const [itemIndex, choiceIndex] = pair.split(':').map(Number);
                        return `${question.matchItems?.[itemIndex!] ?? ''} → ${question.matchChoices?.[choiceIndex!] ?? ''}`;
                      })
                      .join('; ')}
                  </strong>
                </p>
              )}
            </div>
          ) : codeMode ? (
            <form
              className="answer-code"
              onSubmit={(event) => {
                event.preventDefault();
                submit(typed);
              }}
            >
              <label className="answer-entry-label" htmlFor="answer-code-input">
                {question.codeLanguage === 'sql' ? 'დაწერე SQL მოთხოვნა' : 'დაწერე Python კოდი'}
              </label>
              <div className="answer-code-tests">
                {(question.codeTests ?? []).map((test, index) => (
                  <span key={index} className="answer-code-test">
                    შეყვანა: <code>{test.input}</code> → <code>{test.expected}</code>
                  </span>
                ))}
              </div>
              <textarea
                id="answer-code-input"
                className="answer-code-input"
                rows={6}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                placeholder={question.codeStarter ?? ''}
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                disabled={answered}
              />
              <button type="submit" className="btn btn-primary" disabled={answered || typed.trim() === ''}>
                შემოწმება
              </button>
              {answered && (
                <p className={`answer-entry-result ${feedback?.result.correct ? 'is-correct' : 'is-wrong'}`}>
                  სწორი ამოხსნა: <strong><code>{question.answer}</code></strong>
                </p>
              )}
            </form>
          ) : orderMode ? (
            <div className="answer-order">
              <p className="answer-order-hint">
                შეეხე საგნებს იმ თანმიმდევრობით, როგორც უნდა იდგეს.
              </p>
              <ol className="answer-order-list" aria-label="არჩეული თანმიმდევრობა">
                {(question.orderItems ?? []).map((item, index) => {
                  const position = index + 1;
                  const place = sequence.indexOf(position);
                  return (
                    <li key={`${item}-${position}`}>
                      <button
                        type="button"
                        className={`answer-order-item ${place >= 0 ? 'is-picked' : ''}`}
                        onClick={() => tapOrder(position)}
                        disabled={answered}
                        aria-pressed={place >= 0}
                      >
                        <span className="answer-order-badge" aria-hidden="true">
                          {place >= 0 ? place + 1 : position}
                        </span>
                        <span className="answer-order-text">{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <button
                type="button"
                className="btn btn-primary"
                disabled={answered || sequence.length !== (question.orderItems ?? []).length}
                onClick={() => submit(sequence.join(','))}
              >
                შემოწმება
              </button>
              {answered && (
                <p className={`answer-entry-result ${feedback?.result.correct ? 'is-correct' : 'is-wrong'}`}>
                  სწორი თანმიმდევრობაა: <strong>{question.answer.split(',').map(part => question.orderItems?.[Number(part.trim()) - 1] ?? part).join(' → ')}</strong>
                </p>
              )}
            </div>
          ) : entryMode || timeMode ? (
            <form
              className="answer-entry"
              onSubmit={(event) => {
                event.preventDefault();
                submit(typed);
              }}
            >
              <label className="answer-entry-label" htmlFor="answer-entry-input">
                {timeMode ? 'ჩაწერე დრო' : 'ჩაწერე პასუხი'}
              </label>
              <div className="answer-entry-row">
                <input
                  id="answer-entry-input"
                  className="answer-entry-input"
                  // inputMode brings up the number pad on a phone; `type=text`
                  // keeps it usable with a physical keyboard and screen reader.
                  //
                  // A clock time needs the colon, so the keypad would be a trap:
                  // `numeric` hides it on most phones and the child could not
                  // type the answer at all. Times get the full keyboard and a
                  // hint that says which shape to write.
                  inputMode={timeMode || session.ref.grade === 8 ? 'text' : 'numeric'}
                  pattern={timeMode ? '[0-9]{1,2}:[0-9]{2}' : undefined}
                  placeholder={timeMode ? 'სთ:წთ' : undefined}
                  autoComplete="off"
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  disabled={answered}
                  aria-describedby="answer-entry-hint"
                />
                <button type="submit" className="btn btn-primary" disabled={answered || typed.trim() === ''}>
                  შემოწმება
                </button>
              </div>
              <p id="answer-entry-hint" className="answer-entry-hint">
                {answered ? '' : timeMode ? 'ჩაწერე დრო ასე: 07:30.' : inequalityMode ? (question?.intervalOnly ? 'ჩაწერე ინტერვალის სახით, მაგალითად [4,inf). უსასრულობისთვის გამოიყენე inf ან ∞.' : `ჩაწერე, მაგალითად ${question?.inequalityVariable ?? 'x'}>=4 ან 2<${question?.inequalityVariable ?? 'x'}<=7; გამოიყენე <, >, <= ან >=.`) : ratioMode ? (question?.ratioSimplified ? 'ჩაწერე გამარტივებული შეფარდება, მაგალითად 2:3.' : 'ჩაწერე შეფარდება, მაგალითად 2:3.') : polynomialMode ? (question?.answerMode === 'factored' ? 'ჩაწერე ნამრავლის სახით, მაგალითად (x+2)(x+3); გამოიყენე ^ ხარისხისთვის.' : 'გამოიყენე ფრჩხილები, +, −, * და ^; მაგალითად 2x^2+3x+1.') : scientificMode ? 'ჩაწერე, მაგალითად, 4.5*10^5 ან 4.5e5; პირველი მამრავლის მოდული უნდა იყოს არანაკლებ 1-ისა და 10-ზე ნაკლები.' : symbolicMode ? (question?.unit === 'U16' ? 'შეიყვანე წილადი ან ტოლფასი ათწილადი, მაგალითად 1/2 ან 0.5.' : question?.unit === 'U15' ? 'გამოიყენე π ან pi, მაგალითად 14π ან 14*pi.' : 'გამოიყენე ^ ხარისხისთვის, * გამრავლებისთვის და / გაყოფისთვის; მაგალითად x^3 ან 1/x^2.') : question?.numericFraction ? 'შეიყვანე რიცხვი ან წილადი, მაგალითად 3/2.' : 'შეიყვანე რიცხვი კლავიატურით.'}
              </p>
              {answered && (
                <p className={`answer-entry-result ${feedback?.result.correct ? 'is-correct' : 'is-wrong'}`}>
                  სწორი პასუხია: <strong>{question.answerDisplay ?? question.answer}</strong>
                </p>
              )}
            </form>
          ) : multiMode ? (
          /**
           * „Mark every one that fits.“ Tapping toggles; nothing is marked until
           * the set is checked, because marking as you go would score a
           * half-built set as a wrong single answer.
           *
           * After checking, the *correct* options are highlighted and the marked
           * ones are badged, so a student who missed one can see which — the
           * whole point of the exercise is the set, not the tap.
           */
          <div className="answer-multi">
            <p className="answer-multi-hint">
              აირჩიე ყველა, რაც ერგება, და შემდეგ შეამოწმე.
            </p>
            <div className="answer-list" role="group" aria-label="პასუხის ვარიანტები">
              {question.options.map((option, index) => {
                const isCorrect = question.answer.split(',').map((part) => part.trim()).includes(option);
                const isMarked = choice !== null && choice.split('\n').includes(option);
                const state = !answered
                  ? isMarked
                    ? 'is-picked'
                    : ''
                  : isCorrect
                    ? 'is-correct'
                    : isMarked
                      ? 'is-wrong'
                      : 'is-dim';
                return (
                  <button
                    key={option}
                    type="button"
                    className={`answer-option ${state}`}
                    onClick={() => toggleMulti(option)}
                    disabled={answered}
                    aria-pressed={isMarked}
                  >
                    <span className="answer-letter answer-letter-check" aria-hidden="true">
                      {isMarked ? '✓' : LETTERS[index] ?? index + 1}
                    </span>
                    <span className="answer-text">{option}</span>
                    {answered && isCorrect && <span className="answer-badge">სწორი</span>}
                    {answered && isMarked && !isCorrect && (
                      <span className="answer-badge is-wrong">შენი პასუხი</span>
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={answered || markedAnswer() === ''}
              onClick={() => submit(markedAnswer())}
            >
              შემოწმება
            </button>
            {answered && (
              <p className={`answer-entry-result ${feedback?.result.correct ? 'is-correct' : 'is-wrong'}`}>
                სწორია: <strong>{question.answer}</strong>
              </p>
            )}
          </div>
          ) : (
          <div className="answer-list" role="group" aria-label="პასუხის ვარიანტები">
            {question.options.map((option, index) => {
              const isCorrect = option === question.answer;
              const isChosen = option === choice;
              const state = !answered
                ? ''
                : isCorrect
                  ? 'is-correct'
                  : isChosen
                    ? 'is-wrong'
                    : 'is-dim';
              return (
                <button
                  key={option}
                  type="button"
                  className={`answer-option ${state}`}
                  onClick={() => choose(option)}
                  disabled={answered}
                  aria-pressed={isChosen}
                >
                  <span className="answer-letter" aria-hidden="true">
                    {LETTERS[index] ?? index + 1}
                  </span>
                  <span className="answer-text">{option}</span>
                  {answered && isCorrect && <span className="answer-badge">სწორი</span>}
                  {answered && isChosen && !isCorrect && (
                    <span className="answer-badge is-wrong">შენი პასუხი</span>
                  )}
                </button>
              );
            })}
          </div>
          )}


          <div aria-live="polite" ref={feedbackRef} tabIndex={-1} className="feedback-region">
            {answered && feedback && (
              <div className={`answer-feedback ${feedback.result.correct ? 'is-correct' : 'is-wrong'}`}>
                <div className="feedback-top">
                  <strong>
                    {feedback.result.correct ? 'სწორია!' : 'ჯერ არ გამოვიდა.'}{' '}
                    <span className="delta">{signed(feedback.result.delta)} ქულა</span>
                  </strong>
                  <span className="feedback-score">
                    {feedback.result.previousScore} → {feedback.result.score}
                  </span>
                </div>
                <Encouragement correct={feedback.result.correct} />
                <p>{question.explanation}</p>
              </div>
            )}
          </div>

          {answered && !complete && (
            <div className="session-actions">
              <button type="button" className="btn btn-primary" onClick={next}>
                შემდეგი კითხვა <span aria-hidden="true">→</span>
              </button>
            </div>
          )}

          <div className="session-footer-actions">
            {!answered && (
              <span className="score-hint">
                შესაძლო ქულა: <strong>{potential(session.score)}</strong>
              </span>
            )}
            {!answered && (
              <button type="button" className="text-button" onClick={skip}>
                გამოტოვება <span aria-hidden="true">→</span>
              </button>
            )}
            {!confirmStop ? (
              <button type="button" className="text-button" onClick={() => setConfirmStop(true)}>
                სესიის დასრულება
              </button>
            ) : (
              <span className="stop-confirm">
                დარწმუნებული ხარ? ქულა {session.score} დარჩება.
                <button type="button" className="text-button is-danger" onClick={stop}>
                  კი, დასრულდეს
                </button>
                <button type="button" className="text-button" onClick={() => setConfirmStop(false)}>
                  გაუქმება
                </button>
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/**
 * A tapped picture target, written the way the question's answer is written.
 * A coin is tapped as „50“ but a question may expect „50 თეთრი“.
 */
function normalisePick(value: string, answer: string): string {
  if (/^\d+$/.test(value) && answer === `${value} თეთრი`) return answer;
  return value;
}

/** How many correct answers remain until 100, using the current band. */
function potential(score: number): string {
  if (score >= 90) return `${MAX_SCORE - score} სწორი პასუხი`;
  if (score >= 80) return `${Math.ceil((MAX_SCORE - score) / 2)} სწორი პასუხი`;
  return `${Math.ceil((MAX_SCORE - score) / 4)} სწორი პასუხი`;
}
