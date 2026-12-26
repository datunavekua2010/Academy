import { useEffect } from 'react';
import { Check, FileText, ListChecks, PlayCircle, X } from 'lucide-react';
import { LESSON_CONTENT } from '../content';
import type { FlatLesson } from './catalogData';
import { cn } from './cn';
import { gradeVars } from './ui';

/**
 * Lesson detail sheet, copied from the prototype's LessonSheet.tsx (same
 * markup and classes). The prototype's ვიდეო slot and skeleton bars were
 * placeholders, so the three content cards instead show real counts from
 * the lesson itself (გამოკვლევა = interactive tools, ახსნა = explanation
 * pages, ამოცანები = questions) plus the lesson objective, and a
 * full-width button opens the actual lesson in the player.
 */

export function LessonSheet({
  item,
  done,
  started,
  onToggle,
  onClose,
  onStart,
}: {
  item: FlatLesson;
  done: boolean;
  started: boolean;
  onToggle: () => void;
  onClose: () => void;
  onStart: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const { lesson, grade, topic, block } = item;
  const planned = lesson.planned;
  const content = LESSON_CONTENT[lesson.id];
  const activities = content?.activities ?? [];
  const exploreTools = activities.reduce(
    (n, a) =>
      n +
      (a.kind === 'explore' ? 1 : 0) +
      (a.kind === 'explain' ? (a.interactive ? 1 : 0) + (a.additionalInteractives?.length ?? 0) : 0),
    0
  );
  const explainPages = activities.filter((a) => a.kind === 'explain').length;
  const tasks = activities.filter((a) => a.kind === 'question' || a.kind === 'tiles').length;

  const slots = [
    {
      icon: PlayCircle,
      label: 'გამოკვლევა',
      detail: planned ? 'დაგეგმილია' : exploreTools > 0 ? `${exploreTools} ხელსაწყო` : 'არ არის',
    },
    {
      icon: FileText,
      label: 'ახსნა',
      detail: planned ? 'დაგეგმილია' : explainPages > 0 ? `${explainPages} გვერდი` : 'არ არის',
    },
    {
      icon: ListChecks,
      label: 'ამოცანები',
      detail: planned ? 'დაგეგმილია' : `${tasks} შეკითხვა`,
    },
  ];

  const startLabel = planned
    ? 'დაგეგმილია'
    : done
      ? 'გაკვეთილის ხელახლა გახსნა'
      : started
        ? 'გაგრძელება'
        : 'გაკვეთილის დაწყება';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" style={gradeVars(grade.color)}>
      <div className="animate-fade absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={lesson.title}
        className="animate-sheet card-shadow relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] border border-line bg-surface sm:rounded-[2rem]"
      >
        <div className="g-head relative px-6 pb-6 pt-7 sm:px-8">
          <span className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-ink/15 sm:hidden" />
          <button
            onClick={onClose}
            aria-label="დახურვა"
            className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-surface/80 text-muted hover:text-ink"
          >
            <X className="size-5" />
          </button>
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold">
            <span className="g-solid rounded-full px-3 py-1 tabular-nums">{lesson.code}</span>
            <span className="rounded-full border border-line bg-surface px-3 py-1 text-muted">{grade.roman} კლასი</span>
            <span className="rounded-full border border-line bg-surface px-3 py-1 tabular-nums text-muted">
              თემა {topic.number}
            </span>
            <span className="rounded-full border border-line bg-surface px-3 py-1 tabular-nums text-muted">{block.code}</span>
          </div>
          <h2 className="mt-5 pr-8 font-serif text-2xl font-bold leading-[1.3] text-ink sm:text-3xl">{lesson.title}</h2>
        </div>

        <div className="space-y-3 overflow-y-auto p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-faint">შინაარსი</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {slots.map(({ icon: Icon, label, detail }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-paper/60 px-4 py-6 text-center"
              >
                <span className="g-tint g-text grid size-11 place-items-center rounded-xl">
                  <Icon className="size-5" />
                </span>
                <span className="text-sm font-semibold text-ink">{label}</span>
                <span className="block w-full truncate text-xs font-semibold text-muted">{detail}</span>
                <span className="-mt-1 block w-full truncate px-2 text-[11px] leading-4 text-faint">
                  {content?.objective ?? '—'}
                </span>
              </div>
            ))}
          </div>
          <button
            onClick={onStart}
            disabled={planned}
            className={cn(
              'inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold transition-colors',
              planned ? 'g-tint-strong g-text cursor-default' : 'g-solid g-glow'
            )}
          >
            {startLabel}
          </button>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line bg-paper/60 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-7">
          <button
            onClick={onClose}
            className="h-12 rounded-full border border-line bg-surface px-6 text-[15px] font-semibold text-muted hover:text-ink"
          >
            დახურვა
          </button>
          <button
            onClick={onToggle}
            disabled={planned}
            className={cn(
              'inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold transition-colors',
              planned ? 'g-tint-strong g-text cursor-default' : done ? 'g-tint-strong g-text' : 'g-solid g-glow'
            )}
          >
            <Check className="size-[18px]" strokeWidth={3} />
            {planned ? 'დაგეგმილია' : done ? 'დასრულებულია' : 'დასრულებულად მონიშვნა'}
          </button>
        </div>
      </div>
    </div>
  );
}
