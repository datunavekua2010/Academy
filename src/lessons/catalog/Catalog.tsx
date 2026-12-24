import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Layers,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { ALL_LESSONS, GRADES, flatten, type FlatLesson, type Grade } from './catalogData';
import { cn } from './cn';
import { Collapse, Eyebrow, ProgressBar, gradeVars } from './ui';
import type { GradeNumber } from '../types';

/**
 * The lesson catalog page, copied from the edtech-lesson-catalog-redesign
 * prototype's Catalog.tsx (same markup and classes) and wired to Academy's
 * real catalog/progress. Differences, all data-side: titles always exist,
 * grades are I–IX, denominators count only lessons with content, and
 * `planned` lessons show a „დაგეგმილია" tag instead of the done checkbox.
 */

type Props = {
  gradeNum: GradeNumber;
  onGrade: (g: GradeNumber) => void;
  done: Set<string>;
  onToggle: (id: string) => void;
  onOpen: (item: FlatLesson) => void;
  onBack: () => void;
};

/* ------------------------------------------------------------------ */
/* Lesson row                                                          */
/* ------------------------------------------------------------------ */
function LessonRow({
  item,
  done,
  onToggle,
  onOpen,
  context,
  last,
}: {
  item: FlatLesson;
  done: boolean;
  onToggle: () => void;
  onOpen: () => void;
  context?: boolean;
  last?: boolean;
}) {
  const { lesson, grade } = item;
  const planned = lesson.planned;
  return (
    <li
      className="group relative"
      style={gradeVars(grade.color)}
      data-testid="catalog-lesson-row"
      data-lesson-id={lesson.id}
      data-planned={planned ? 'true' : undefined}
    >
      <div
        className={cn(
          'relative flex items-stretch gap-1 rounded-2xl transition-colors hover:bg-sunken/70',
          done && 'bg-(--g)/[0.045]'
        )}
      >
        <button
          onClick={onOpen}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl py-3 pl-2 pr-1 text-left sm:gap-4 sm:py-3.5"
        >
          <span
            className={cn(
              'inline-flex h-9 min-w-[4.5rem] shrink-0 items-center justify-center rounded-xl px-2.5 text-[13px] font-bold tabular-nums transition-colors',
              done ? 'g-solid' : 'g-tint g-text'
            )}
            style={{ color: done ? '#fff' : 'color-mix(in oklab, var(--g) 82%, var(--ink))' }}
          >
            {lesson.code}
          </span>
          <span className="min-w-0 flex-1">
            {context && (
              <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-wide text-faint">
                {grade.roman} კლასი · თემა {item.topic.number}
              </span>
            )}
            <span
              className={cn(
                'block text-[15px] font-medium leading-snug text-ink sm:text-base',
                (done || planned) && 'text-muted'
              )}
            >
              {lesson.title}
            </span>
          </span>
        </button>
        {planned ? (
          <span className="grid w-11 shrink-0 place-items-center rounded-2xl sm:w-12">
            <span className="text-[11px] font-semibold text-faint">დაგეგმილია</span>
          </span>
        ) : (
          <button
            onClick={onToggle}
            role="checkbox"
            aria-checked={done}
            aria-label={done ? 'დასრულების მოხსნა' : 'დასრულებულად მონიშვნა'}
            className="grid w-11 shrink-0 place-items-center rounded-2xl sm:w-12"
          >
            <span
              className={cn(
                'grid size-6 place-items-center rounded-full border-2 transition-all',
                done
                  ? 'border-(--g) bg-(--g) text-white scale-100'
                  : 'border-line bg-surface text-transparent group-hover:border-faint'
              )}
            >
              <Check className="size-3.5" strokeWidth={3.5} />
            </span>
          </button>
        )}
      </div>
      {!last && <span aria-hidden className="pointer-events-none absolute inset-x-3 bottom-0 h-px bg-line/60" />}
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Grade picker                                                        */
/* ------------------------------------------------------------------ */
function GradePicker({
  gradeNum,
  onGrade,
  progress,
}: {
  gradeNum: GradeNumber;
  onGrade: (g: GradeNumber) => void;
  progress: Record<number, number>;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="კლასის არჩევა"
      className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-3"
    >
      {GRADES.map((g) => {
        const active = g.num === gradeNum;
        return (
          <button
            key={g.num}
            role="radio"
            aria-checked={active}
            aria-label={`${g.roman} კლასი`}
            onClick={() => onGrade(g.num)}
            style={gradeVars(g.color)}
            className={cn(
              'group relative flex aspect-[1/0.95] flex-col items-center justify-center overflow-hidden rounded-2xl border transition-all duration-200',
              active
                ? 'g-solid g-glow -translate-y-0.5 border-transparent'
                : 'g-tint g-border hover:-translate-y-0.5 hover:shadow-md'
            )}
          >
            <span
              className={cn(
                'font-serif text-[1.35rem] font-bold leading-none sm:text-2xl',
                active ? 'text-white' : 'g-text'
              )}
              style={{ color: active ? '#fff' : 'color-mix(in oklab, var(--g) 82%, var(--ink))' }}
            >
              {g.roman}
            </span>
            <span
              className={cn('mt-1.5 text-[11px] font-semibold', active ? 'text-white/85' : 'text-muted')}
              style={{ color: active ? 'rgba(255,255,255,.85)' : 'var(--muted)' }}
            >
              კლასი
            </span>
            <span className="absolute inset-x-3 bottom-2 h-1 overflow-hidden rounded-full bg-black/10">
              <span
                className={cn('block h-full rounded-full', active ? 'bg-white' : 'bg-(--g)')}
                style={{ width: `${(progress[g.num] ?? 0) * 100}%` }}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hierarchy legend                                                    */
/* ------------------------------------------------------------------ */
function Hierarchy() {
  const steps = [
    { label: 'კლასი', color: '#d0314f' },
    { label: 'თემა', color: '#b86a00' },
    { label: 'ბლოკი', color: '#0b8576' },
    { label: 'გაკვეთილი', color: '#5b4bd6' },
  ];
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2" aria-label="სტრუქტურა">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-1.5" style={gradeVars(s.color)}>
          <span className="g-tint g-border inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-[13px] font-semibold text-ink">
            <span className="g-solid grid size-5 place-items-center rounded-full text-[11px] font-bold">{i + 1}</span>
            {s.label}
          </span>
          {i < steps.length - 1 && <ChevronRight className="size-4 text-faint" />}
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* Curriculum for one grade                                            */
/* ------------------------------------------------------------------ */

/** Lessons that can actually be opened/completed (planned ones excluded). */
const openable = (items: FlatLesson[]): FlatLesson[] => items.filter((i) => !i.lesson.planned);

function Curriculum({
  grade,
  done,
  onToggle,
  onOpen,
}: {
  grade: Grade;
  done: Set<string>;
  onToggle: (id: string) => void;
  onOpen: (i: FlatLesson) => void;
}) {
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const items = useMemo(() => flatten(grade), [grade]);

  const topicKeys = grade.topics.map((_, ti) => `t${ti}`);
  const blockKeys = grade.topics.flatMap((t, ti) => t.blocks.map((_, bi) => `b${ti}.${bi}`));
  const allKeys = [...topicKeys, ...blockKeys];
  const anyOpen = allKeys.some((k) => !closed.has(k));

  const flip = (k: string) =>
    setClosed((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const total = openable(items).length;
  const doneCount = items.filter((i) => done.has(i.id)).length;

  return (
    <div style={gradeVars(grade.color)} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">
          <span className="g-text font-bold">{grade.roman} კლასი</span> · {grade.topics.length} თემა · {total} გაკვეთილი ·{' '}
          <span className="tabular-nums">
            {doneCount}/{total}
          </span>{' '}
          დასრულებული
        </p>
        <button
          onClick={() => setClosed(anyOpen ? new Set(allKeys) : new Set())}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-[13px] font-semibold text-muted transition-colors hover:text-ink"
        >
          {anyOpen ? <ChevronsDownUp className="size-4" /> : <ChevronsUpDown className="size-4" />}
          {anyOpen ? 'ყველას დახურვა' : 'ყველას გახსნა'}
        </button>
      </div>

      {grade.topics.map((topic, ti) => {
        const tKey = `t${ti}`;
        const tOpen = !closed.has(tKey);
        const tItems = items.filter((i) => i.topicIndex === ti);
        const tDone = tItems.filter((i) => done.has(i.id)).length;
        const lessonCount = openable(tItems).length || tItems.length;
        return (
          <section
            key={tKey}
            data-testid="catalog-topic"
            className="card-shadow animate-rise overflow-hidden rounded-[1.75rem] border border-line bg-surface"
          >
            <button
              onClick={() => flip(tKey)}
              aria-expanded={tOpen}
              className="g-head flex w-full flex-col gap-4 p-5 text-left sm:p-7"
            >
              <div className="flex w-full items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="g-solid g-glow grid size-12 place-items-center rounded-2xl sm:size-14">
                    <Layers className="size-6" />
                  </span>
                  <span className="g-solid g-glow inline-flex h-9 items-center rounded-full px-4 text-sm font-bold tabular-nums">
                    თემა {topic.number}
                  </span>
                </div>
                <span
                  className={cn(
                    'grid size-10 place-items-center rounded-full border border-(--g)/30 bg-surface g-text transition-transform duration-300',
                    tOpen && 'rotate-180'
                  )}
                >
                  <ChevronDown className="size-5" />
                </span>
              </div>

              <div className="w-full">
                <h2 className="font-serif text-[1.6rem] font-bold leading-[1.3] text-ink sm:text-3xl">{topic.title}</h2>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px] font-semibold">
                  <span className="rounded-full border border-line bg-surface px-3 py-1 text-muted">
                    {topic.blocks.length} ბლოკი
                  </span>
                  <span className="rounded-full border border-line bg-surface px-3 py-1 text-muted">
                    {lessonCount} გაკვეთილი
                  </span>
                  <span className="g-text ml-auto tabular-nums">
                    {tDone}/{lessonCount}
                  </span>
                </div>
                <ProgressBar value={lessonCount ? tDone / lessonCount : 0} className="mt-2.5 h-2" />
              </div>
            </button>

            <Collapse open={tOpen}>
              <div className="space-y-3 p-3 sm:p-5">
                {topic.blocks.map((block, bi) => {
                  const bKey = `b${ti}.${bi}`;
                  const bOpen = !closed.has(bKey);
                  const bItems = tItems.filter((i) => i.blockIndex === bi);
                  const bDone = bItems.filter((i) => done.has(i.id)).length;
                  const bCount = openable(bItems).length || bItems.length;
                  return (
                    <div key={bKey} className="rounded-3xl border border-line bg-paper/60">
                      <button
                        onClick={() => flip(bKey)}
                        aria-expanded={bOpen}
                        className="flex w-full items-center gap-3 rounded-3xl p-3.5 text-left sm:gap-4 sm:p-4"
                      >
                        <span className="g-tint-strong g-text inline-flex h-10 min-w-14 items-center justify-center rounded-xl px-3 text-sm font-extrabold tabular-nums">
                          {block.code}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-serif text-lg font-semibold leading-snug text-ink sm:text-xl">
                            {block.title}
                          </span>
                          <span className="mt-1 block text-xs font-semibold tabular-nums text-faint">
                            {bDone}/{bCount} გაკვეთილი
                          </span>
                        </span>
                        <span
                          className={cn(
                            'grid size-9 shrink-0 place-items-center rounded-full bg-sunken text-muted transition-transform duration-300',
                            bOpen && 'rotate-180'
                          )}
                        >
                          <ChevronDown className="size-[18px]" />
                        </span>
                      </button>
                      <Collapse open={bOpen}>
                        <ul className="px-2 pb-2 sm:px-3 sm:pb-3">
                          {bItems.map((it, idx) => (
                            <LessonRow
                              key={it.id}
                              item={it}
                              done={done.has(it.id)}
                              onToggle={() => onToggle(it.id)}
                              onOpen={() => onOpen(it)}
                              last={idx === bItems.length - 1}
                            />
                          ))}
                        </ul>
                      </Collapse>
                    </div>
                  );
                })}
              </div>
            </Collapse>
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export function Catalog({ gradeNum, onGrade, done, onToggle, onOpen, onBack }: Props) {
  const [query, setQuery] = useState('');
  const grade = GRADES.find((g) => g.num === gradeNum) ?? GRADES[0];

  const progress = useMemo(() => {
    const out: Record<number, number> = {};
    for (const g of GRADES) {
      const items = openable(flatten(g));
      out[g.num] = items.length ? items.filter((i) => done.has(i.id)).length / items.length : 0;
    }
    return out;
  }, [done]);

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      q
        ? ALL_LESSONS.filter(
            (i) =>
              i.lesson.code.toLowerCase().includes(q) ||
              i.lesson.title.toLowerCase().includes(q) ||
              i.lesson.id.toLowerCase().includes(q) ||
              `${i.grade.roman} ${i.grade.ordinal}`.toLowerCase().includes(q)
          )
        : [],
    [q]
  );

  return (
    <div className="animate-rise mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 md:pb-20">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-full py-1.5 pr-3 text-[15px] font-bold text-accent transition-transform hover:-translate-x-0.5"
      >
        <ArrowLeft className="size-[18px]" strokeWidth={2.4} />
        დაფაზე დაბრუნება
      </button>

      {/* Hero */}
      <div className="relative mt-4 overflow-hidden">
        <div
          aria-hidden
          className="paper-grain pointer-events-none absolute -right-10 -top-6 hidden h-56 w-96 [mask-image:radial-gradient(closest-side,black,transparent)] md:block"
        />
        <Eyebrow>ჩემი გაკვეთილები</Eyebrow>
        <h1 className="mt-5 max-w-3xl font-serif text-[2.5rem] font-bold leading-[1.2] tracking-tight text-ink sm:text-6xl sm:leading-[1.15]">
          გაკვეთილები და თემები
        </h1>
        <p className="mt-5 max-w-2xl text-[17px] leading-[1.75] text-muted sm:text-lg">
          აქ ნახავ ინტერაქტიულ გაკვეთილებს თემების მიხედვით. თითოეული თემა ეყრდნობა წინა ცოდნას, ამიტომ თანმიმდევრობა
          მნიშვნელოვანია.
        </p>
        <div className="mt-6">
          <Hierarchy />
        </div>
      </div>

      {/* Body */}
      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-10">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-serif text-2xl font-bold leading-snug text-ink sm:text-[1.75rem]">ინტერაქტიული გაკვეთილები</h2>
          <div className="mt-3 h-1.5 w-24 rounded-full bg-gradient-to-r from-[#0b8576] to-[#5b4bd6]" />

          <label className="relative mt-5 block">
            <span className="sr-only">ძიება</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="მოძებნე გაკვეთილი ან კოდი…"
              className="h-12 w-full rounded-2xl border border-line bg-surface pl-11 pr-11 text-[15px] text-ink placeholder:text-faint focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="გასუფთავება"
                className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-sunken"
              >
                <X className="size-4" />
              </button>
            )}
          </label>

          <p className="mb-3 mt-6 text-xs font-bold uppercase tracking-[0.14em] text-faint">კლასი</p>
          <GradePicker
            gradeNum={gradeNum}
            onGrade={(g) => {
              onGrade(g);
              setQuery('');
            }}
            progress={progress}
          />
        </aside>

        <main className="min-w-0">
          {q ? (
            <div className="animate-fade">
              <p className="mb-4 text-sm font-medium text-muted">
                შედეგი: <span className="font-bold tabular-nums text-ink">{results.length}</span>
              </p>
              {results.length === 0 ? (
                <div className="grid place-items-center rounded-3xl border border-dashed border-line px-6 py-16 text-center">
                  <span className="grid size-14 place-items-center rounded-2xl bg-sunken text-muted">
                    <SearchX className="size-7" />
                  </span>
                  <p className="mt-4 font-serif text-xl font-bold text-ink">ვერაფერი მოიძებნა</p>
                  <p className="mt-1 text-muted">სცადე სხვა სიტყვა ან კოდი.</p>
                </div>
              ) : (
                <ul className="card-shadow rounded-3xl border border-line bg-surface p-2 sm:p-3">
                  {results.map((it, idx) => (
                    <LessonRow
                      key={it.id}
                      item={it}
                      context
                      done={done.has(it.id)}
                      onToggle={() => onToggle(it.id)}
                      onOpen={() => onOpen(it)}
                      last={idx === results.length - 1}
                    />
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <Curriculum key={grade.num} grade={grade} done={done} onToggle={onToggle} onOpen={onOpen} />
          )}
        </main>
      </div>
    </div>
  );
}
