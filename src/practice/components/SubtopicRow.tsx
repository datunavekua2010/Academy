import { dueLabel } from '../format';
import { ScoreMeter } from './ScoreMeter';
import type { Assignment, SubtopicProgress } from '../store';
import type { Topic } from '../types';

interface SubtopicRowProps {
  topic: Topic;
  subtopic: { id: string; title: string; summary: string };
  progress: SubtopicProgress;
  assignment?: Assignment;
  onStart: () => void;
  /** Number of templates covering this subtopic (variations are unlimited). */
  questionCount: number;
  /** Unscored placeholder, not an actual practice question. */
  questionPlaceholder?: string;
  /** False when no template exists yet — the row explains instead of starting. */
  playable?: boolean;
  /** True when free practice is not available for this student. */
  locked?: boolean;
}

/** One subtopic: status, best score, and the single "start / continue" action. */
export function SubtopicRow({
  topic,
  subtopic,
  progress,
  assignment,
  onStart,
  questionCount,
  questionPlaceholder,
  playable = true,
  locked = false,
}: SubtopicRowProps) {
  const canStart = playable && !(locked && !assignment);
  const status = !playable
    ? { label: 'მალე დაემატება', cls: 'is-unavailable' }
    : progress.completed
    ? { label: 'დასრულებული', cls: 'is-complete' }
    : progress.attempts > 0
      ? { label: 'მიმდინარე', cls: 'is-progress' }
      : { label: 'დასაწყები', cls: 'is-new' };

  return (
    <article className={`subtopic-row tone-${topic.tone} ${status.cls}`}>
      <div className="subtopic-main">
        <div className="subtopic-head">
          <h3>{subtopic.title}</h3>
          <span className={`status-pill ${status.cls}`}>{status.label}</span>
          {assignment && (
            <span className="status-pill is-assigned" title="მასწავლებლის მიერ მინიჭებული">
              📌 ვადა: {dueLabel(assignment)}
            </span>
          )}
        </div>
        <p>{subtopic.summary}</p>
        {questionPlaceholder && !playable && <p>{questionPlaceholder}</p>}
        <div className="subtopic-meta">
          <span className="meta-chip">
            {playable
              ? `${questionCount} ტიპის კითხვა`
              : 'კითხვები ჯერ არ არის დამატებული'}
          </span>
          {progress.attempts > 0 && (
            <>
              <span className="meta-chip">საუკეთესო: {progress.bestScore}</span>
              <span className="meta-chip">მცდელობა: {progress.attempts}</span>
            </>
          )}
        </div>
      </div>

      <div className="subtopic-side">
        {progress.attempts > 0 ? (
          <ScoreMeter score={progress.bestScore} markers={false} label="საუკეთესო ქულა" />
        ) : (
          <p className="subtopic-empty">ჯერ არ დაწყებულა</p>
        )}
        <button
          type="button"
          className={`btn ${status.cls === 'is-complete' ? 'btn-ghost' : 'btn-primary'} btn-small`}
          onClick={onStart}
          disabled={!canStart}
          title={!playable ? 'ამ ქვეთემაზე კითხვები ჯერ არ არის დამატებული' : locked && !assignment ? 'თავისუფალი ვარჯიში მიუწვდომელია — საჭიროა გაკვეთილი ან გეგმა' : undefined}
        >
          {!playable
            ? 'მალე დაემატება'
            : locked && !assignment
              ? 'გეგმა ან გაკვეთილი'
            : status.cls === 'is-complete'
              ? 'ხელახლა ვარჯიში'
              : status.cls === 'is-progress'
                ? 'გაგრძელება'
                : assignment
                  ? 'დავალების დაწყება'
                  : 'ვარჯიშის დაწყება'}
          {canStart && <span aria-hidden="true">→</span>}
        </button>
      </div>
    </article>
  );
}
