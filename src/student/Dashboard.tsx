import { useMemo, useState } from 'react';
import {
  AlarmClockOff,
  ArrowRight,
  Check,
  ChevronDown,
  Circle,
  CircleDot,
  Play,
  Search,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { usePractice } from '../practice/PracticeProvider';
import { CURRICULUM } from '../practice/curriculum';
import { topicSubtopics, type GradeId } from '../practice/types';
import type { SubtopicProgress } from '../practice/store';
import { cn } from '../lessons/catalog/cn';
import { Link, navigate } from '../router';

/**
 * Student dashboard (navigation page) — the edtech-exercise-catalog
 * prototype's LessonsView design applied to Academy's real practice
 * catalog and progress (src/student/dashboard-redesign.css), colours
 * and typography exactly as in the prototype. Only the lesson
 * player's own grade colours / answer buttons are untouched.
 */

/** Grade colours copied from the prototype's data/catalog.ts. */
const ZIP_GRADES = [
  { n: 1, roman: 'I', color: '#d6336c', soft: '#fde8ef' },
  { n: 2, roman: 'II', color: '#d9780f', soft: '#fdf0dc' },
  { n: 3, roman: 'III', color: '#0f9d8a', soft: '#dcf5f0' },
  { n: 4, roman: 'IV', color: '#1971c2', soft: '#e1eefb' },
  { n: 5, roman: 'V', color: '#c4551c', soft: '#ffe9da' },
  { n: 6, roman: 'VI', color: '#5f3dc4', soft: '#ebe5fb' },
  { n: 7, roman: 'VII', color: '#b02bc4', soft: '#f6e3fa' },
  { n: 8, roman: 'VIII', color: '#0b86b3', soft: '#dcf1fa' },
  { n: 9, roman: 'IX', color: '#3b4fd6', soft: '#e4e8fc' },
] as const;

type Status = 'new' | 'progress' | 'done';
type Filter = 'all' | 'new' | 'progress' | 'done' | 'hw';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'ყველა' },
  { id: 'new', label: 'დასაწყები' },
  { id: 'progress', label: 'მიმდინარე' },
  { id: 'done', label: 'დასრულებული' },
  { id: 'hw', label: 'დავალებები' },
];

type TopicView = {
  id: string;
  no: string;
  icon: string;
  title: string;
  desc: string;
  subs: { id: string; title: string }[];
};

type TopicStats = { done: number; total: number; answered: number; correct: number; status: Status; pct: number };

export function Dashboard() {
  const { grade, setGrade, attempts, assignments, progressFor, progressForAssignment, startPractice } = usePractice();
  const [displayGrade, setDisplayGrade] = useState<GradeId>(grade);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const curriculum = CURRICULUM.find((item) => item.grade === displayGrade) ?? CURRICULUM[0];

  const topics = useMemo<TopicView[]>(
    () =>
      curriculum.topics.map((topic, i) => ({
        id: topic.id,
        no: String(i + 1).padStart(2, '0'),
        icon: topic.emoji,
        title: topic.title,
        desc: topic.summary,
        subs: topicSubtopics(topic).map((sub) => ({ id: sub.id, title: sub.title })),
      })),
    [curriculum],
  );

  const subProgress = useMemo(() => {
    const map = new Map<string, SubtopicProgress>();
    for (const topic of topics) {
      for (const sub of topic.subs) {
        map.set(`${topic.id}/${sub.id}`, progressFor({ grade: displayGrade, topicId: topic.id, subtopicId: sub.id }));
      }
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics, displayGrade, attempts]);

  const statsOf = (topic: TopicView): TopicStats => {
    let done = 0;
    let answered = 0;
    let correct = 0;
    for (const sub of topic.subs) {
      const p = subProgress.get(`${topic.id}/${sub.id}`);
      if (!p) continue;
      if (p.completed) done++;
      answered += p.correct + p.incorrect;
      correct += p.correct;
    }
    const total = topic.subs.length;
    const status: Status = total > 0 && done === total ? 'done' : answered > 0 ? 'progress' : 'new';
    return { done, total, answered, correct, status, pct: total ? Math.round((done / total) * 100) : 0 };
  };

  const missedAssignments = useMemo(
    () => assignments.filter((a) => !progressForAssignment(a).completed && a.dueAt !== null && new Date(a.dueAt).getTime() < Date.now()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [assignments, attempts],
  );
  const missedCount = missedAssignments.length;
  const hwTopicIds = useMemo(
    () => new Set(missedAssignments.filter((a) => a.ref.grade === displayGrade).map((a) => a.ref.topicId)),
    [missedAssignments, displayGrade],
  );

  const totals = useMemo(() => {
    const correct = attempts.reduce((sum, a) => sum + a.correct, 0);
    const answered = attempts.reduce((sum, a) => sum + a.correct + a.incorrect, 0);
    return { answered, correct, accuracy: answered ? Math.round((correct / answered) * 100) : 0 };
  }, [attempts]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: topics.length, new: 0, progress: 0, done: 0, hw: 0 };
    for (const tp of topics) {
      c[statsOf(tp).status]++;
      if (hwTopicIds.has(tp.id)) c.hw++;
    }
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics, subProgress, hwTopicIds]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics.filter((tp) => {
      if (filter === 'hw' && !hwTopicIds.has(tp.id)) return false;
      if ((filter === 'new' || filter === 'progress' || filter === 'done') && statsOf(tp).status !== filter) return false;
      if (!q) return true;
      return (
        tp.title.toLowerCase().includes(q) ||
        tp.desc.toLowerCase().includes(q) ||
        tp.subs.some((s) => s.title.toLowerCase().includes(q))
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics, query, filter, subProgress, hwTopicIds]);

  const subCount = visible.reduce((n, tp) => n + tp.subs.length, 0);
  const openTopic = topics.find((tp) => tp.id === openId) ?? null;

  const startSub = (topicId: string, subId: string) => {
    startPractice({ grade: displayGrade, topicId, subtopicId: subId });
    navigate('/student/practice');
  };
  const startTopic = (topic: TopicView | null) => {
    const target = topic ?? topics[0];
    const sub = target?.subs[0];
    if (!target || !sub) return;
    startSub(target.id, sub.id);
  };

  return (
    <div className="xd-root">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 md:pt-8">
        <div className="space-y-8">
          {/* Hero */}
          <section className="relative overflow-hidden rounded-[28px] bg-brand-900 p-6 text-white shadow-pop sm:p-9 lg:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-accent-500/20 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }}
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-100 ring-1 ring-white/15">
                  <Sparkles className="h-3.5 w-3.5" /> {curriculum.roman} კლასი
                </span>
                <h1 className="mt-4 text-[34px] font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
                  ისწავლე და ივარჯიშე
                </h1>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-brand-100/90 sm:text-base">
                  ერთი სისტემა, ერთი ბანკი და ერთი შეფასება. აირჩიე კლასი, თემა და ქვეთემა — ან დაიწყე
                  გამოტოვებული დავალებიდან.
                </p>
                <Link
                  to="/student/homework"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-brand-900 transition hover:bg-brand-50 active:scale-[0.98]"
                >
                  <AlarmClockOff className="h-4 w-4 text-accent-600" />
                  გამოტოვებული დავალებები
                  {missedCount > 0 && (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-danger-600 px-1.5 text-[11px] text-white">
                      {missedCount}
                    </span>
                  )}
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <Stat value={String(missedCount)} label="გამოტოვებული დავალება" tone="warn" />
                <Stat value={String(totals.answered)} label="ამოხსნილი კითხვა" />
                <Stat value={`${totals.accuracy}%`} label="სიზუსტე" />
              </div>
            </div>
          </section>

          <div className="grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start xl:grid-cols-[390px_1fr]">
            {/* Left: grade picker + start */}
            <aside className="space-y-5 lg:sticky lg:top-24">
              <div className="rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6">
                <div className="flex items-end justify-between gap-3">
                  <h2 className="text-lg font-extrabold leading-tight text-ink">კლასი, თემა, ქვეთემა</h2>
                  <p className="text-right text-xs font-medium text-ink-3">აირჩიე კლასი და თემა</p>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {ZIP_GRADES.map((g) => {
                    const active = g.n === displayGrade;
                    return (
                      <button
                        key={g.n}
                        type="button"
                        onClick={() => {
                          setDisplayGrade(g.n as GradeId);
                          setGrade(g.n as GradeId);
                          setOpenId(null);
                          setFilter('all');
                        }}
                        aria-pressed={active}
                        style={
                          active
                            ? { background: g.soft, borderColor: g.color, boxShadow: `0 8px 18px -10px ${g.color}` }
                            : undefined
                        }
                        className={cn(
                          'group flex flex-col items-center justify-center gap-0.5 rounded-2xl border-2 py-3.5 transition active:scale-[0.97]',
                          active ? '' : 'border-line-soft bg-paper/50 hover:border-line hover:bg-surface',
                        )}
                      >
                        <span
                          className="font-display text-2xl font-bold leading-none tracking-tight"
                          style={{ color: g.color }}
                        >
                          {g.roman}
                        </span>
                        <span className={cn('text-[11px] font-semibold', active ? 'text-ink' : 'text-ink-3')}>
                          კლასი
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <StartCard
                topic={openTopic}
                disabled={topics.length === 0 || (openTopic ? openTopic.subs.length === 0 : (topics[0]?.subs.length ?? 0) === 0)}
                onStart={() => startTopic(openTopic)}
              />
            </aside>

            {/* Right: catalog */}
            <section className="min-w-0">
              <div className="space-y-4">
                <label className="relative block">
                  <span className="sr-only">თემის ან ქვეთემის ძიება</span>
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="მოძებნე თემა"
                    className="h-14 w-full rounded-2xl border border-line bg-surface pl-12 pr-12 text-base text-ink shadow-sm outline-none transition placeholder:text-ink-3 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="გასუფთავება"
                      className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-paper-2"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </label>

                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
                  {FILTERS.map((f) => {
                    const active = filter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilter(f.id)}
                        aria-pressed={active}
                        className={cn(
                          'flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-[0.97]',
                          active
                            ? 'border-accent-500 bg-accent-50 text-accent-700'
                            : 'border-line bg-surface text-ink-2 hover:border-brand-200 hover:bg-brand-50',
                        )}
                      >
                        {f.label}
                        <span
                          className={cn(
                            'rounded-full px-1.5 text-[11px] font-bold tabular',
                            active ? 'bg-accent-100 text-accent-700' : 'bg-paper-2 text-ink-3',
                          )}
                        >
                          {counts[f.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="px-1 text-sm font-semibold text-ink-2 tabular">
                  {visible.length} თემა <span className="mx-1 text-ink-3">·</span> {subCount} ქვეთემა
                </p>
              </div>

              <div className="mt-4 space-y-3">
                {topics.length === 0 ? (
                  <Empty
                    title={`${curriculum.roman} კლასის თემები მალე დაემატება`}
                    text="ამ კლასის კატალოგი ჯერ მზადდება. ჯერჯერობით გახსენი გაკვეთილების კატალოგი."
                    action="გაკვეთილების კატალოგი"
                    onAction={() => navigate('/student/lessons')}
                  />
                ) : visible.length === 0 ? (
                  <Empty
                    title="ვერაფერი მოიძებნა"
                    text="სცადე სხვა საძიებო სიტყვა ან შეცვალე ფილტრი."
                    action="ფილტრის გასუფთავება"
                    onAction={() => {
                      setQuery('');
                      setFilter('all');
                    }}
                  />
                ) : (
                  visible.map((tp, i) => (
                    <TopicCard
                      key={tp.id}
                      topic={tp}
                      stats={statsOf(tp)}
                      subProgress={subProgress}
                      open={openId === tp.id}
                      hasHw={hwTopicIds.has(tp.id)}
                      delay={Math.min(i, 8) * 30}
                      onToggle={() => setOpenId(openId === tp.id ? null : tp.id)}
                      onStartSub={startSub}
                      onStartTopic={() => startTopic(tp)}
                    />
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ value, label, tone }: { value: string; label: string; tone?: 'warn' }) {
  return (
    <div className="rounded-2xl bg-white/[0.09] p-3 ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
      <div
        className={cn(
          'font-display text-3xl font-bold leading-none tabular sm:text-4xl',
          tone === 'warn' ? 'text-accent-100' : 'text-white',
        )}
      >
        {value}
      </div>
      <div className="mt-2 text-[11px] font-medium leading-snug text-brand-100/85 sm:text-xs">{label}</div>
    </div>
  );
}

function StartCard({
  topic,
  disabled,
  onStart,
}: {
  topic: TopicView | null;
  disabled: boolean;
  onStart: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-50 text-2xl ring-1 ring-accent-100">
          {topic ? topic.icon : <Shuffle className="h-5 w-5 text-accent-600" />}
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-3">
            {topic ? `თემა ${topic.no}` : 'შერეული ვარჯიში'}
          </p>
          <p className="line-clamp-2 text-[15px] font-bold leading-snug text-ink">
            {topic ? topic.title : 'კითხვები ყველა თემიდან'}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onStart}
        disabled={disabled}
        className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-base font-bold text-white shadow-[0_10px_22px_-10px_rgba(23,117,82,0.9)] transition hover:bg-brand-700 active:scale-[0.98] disabled:opacity-50"
      >
        დაწყება <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}

function StatusIcon({ s }: { s: Status }) {
  if (s === 'done')
    return (
      <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-500 text-white">
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  if (s === 'progress') return <CircleDot className="h-6 w-6 text-accent-500" />;
  return <Circle className="h-6 w-6 text-line" strokeWidth={2.2} />;
}

function TopicCard({
  topic,
  stats: st,
  subProgress,
  open,
  hasHw,
  delay,
  onToggle,
  onStartSub,
  onStartTopic,
}: {
  topic: TopicView;
  stats: TopicStats;
  subProgress: Map<string, SubtopicProgress>;
  open: boolean;
  hasHw: boolean;
  delay: number;
  onToggle: () => void;
  onStartSub: (topicId: string, subId: string) => void;
  onStartTopic: () => void;
}) {
  return (
    <article
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        'xd-rise overflow-hidden rounded-3xl border bg-surface transition-shadow',
        open ? 'border-brand-200 shadow-card' : 'border-line hover:shadow-card',
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-start gap-3.5 p-4 text-left sm:items-center sm:gap-4 sm:p-5"
      >
        <span
          className={cn(
            'grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl sm:h-14 sm:w-14',
            st.status === 'done' ? 'bg-brand-50 ring-1 ring-brand-100' : 'bg-accent-50 ring-1 ring-accent-100',
          )}
        >
          {topic.icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-ink-3">
            <span className="font-display text-sm text-accent-600">{topic.no}</span>
            <span className="tabular">
              {st.done}/{st.total} ქვეთემა
            </span>
            {hasHw && (
              <span className="inline-flex items-center gap-1 rounded-full bg-danger-50 px-2 py-0.5 text-[11px] font-bold text-danger-700">
                <AlarmClockOff className="h-3 w-3" /> დავალება
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-[16px] font-bold leading-snug text-ink sm:text-[17px]">{topic.title}</span>
          <span className={cn('mt-1 block text-sm leading-relaxed text-ink-2', open ? '' : 'line-clamp-2')}>
            {topic.desc}
          </span>
          {st.answered > 0 && (
            <span className="mt-3 flex items-center gap-2">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-2">
                <span
                  className="block h-full rounded-full bg-brand-500 transition-all"
                  style={{ width: `${Math.max(4, st.pct)}%` }}
                />
              </span>
              <span className="text-xs font-bold text-ink-3 tabular">{st.pct}%</span>
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            'mt-3 h-5 w-5 shrink-0 text-ink-3 transition-transform sm:mt-0',
            open && 'rotate-180 text-brand-600',
          )}
        />
      </button>

      {open && (
        <div className="xd-rise border-t border-line-soft bg-paper/40 p-3 sm:p-4">
          <button
            type="button"
            onClick={onStartTopic}
            className="mb-2 flex w-full items-center justify-between gap-3 rounded-2xl bg-brand-600 px-4 py-3.5 text-left text-white transition hover:bg-brand-700 active:scale-[0.99]"
          >
            <span className="text-sm font-bold">მთელი თემის ვარჯიში</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/20">
              <Play className="h-4 w-4 fill-current" />
            </span>
          </button>
          <ul className="space-y-1.5">
            {topic.subs.map((s, i) => {
              const p = subProgress.get(`${topic.id}/${s.id}`);
              const status: Status = !p || p.attempts === 0 && p.correct + p.incorrect === 0 ? 'new' : p.completed ? 'done' : 'progress';
              const answeredQ = p ? p.correct + p.incorrect : 0;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onStartSub(topic.id, s.id)}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-transparent bg-surface px-3.5 py-3 text-left transition hover:border-brand-200 hover:shadow-sm active:scale-[0.99]"
                  >
                    <StatusIcon s={status} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-snug text-ink">
                        <span className="mr-1.5 font-display text-xs text-ink-3">
                          {topic.no}.{i + 1}
                        </span>
                        {s.title}
                      </span>
                      {p && answeredQ > 0 && (
                        <span className="text-xs font-medium text-ink-3 tabular">
                          სწორი {p.correct} / {answeredQ}
                        </span>
                      )}
                    </span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                      <Play className="h-4 w-4 fill-current" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}

function Empty({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-paper-2 text-2xl">🔍</div>
      <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-ink-2">{text}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-5 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
      >
        {action}
      </button>
    </div>
  );
}
