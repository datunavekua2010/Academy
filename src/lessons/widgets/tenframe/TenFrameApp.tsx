import { useMemo, useState } from "react";

type Color = "red" | "yellow";
type Cell = Color | null;

const WORDS = [
  "zero","one","two","three","four","five","six","seven","eight","nine","ten",
  "eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty",
];

const COLORS: Record<Color, { fill: string; stroke: string; shine: string; label: string }> = {
  red: { fill: "#ef4444", stroke: "#b91c1c", shine: "#fca5a5", label: "Red" },
  yellow: { fill: "#facc15", stroke: "#a16207", shine: "#fef08a", label: "Yellow" },
};

const CELL = 72;
const GAP = 0;
const PAD = 14;
const FRAME_W = CELL * 5 + PAD * 2;
const FRAME_H = CELL * 2 + PAD * 2;

function TenFrame({
  cells,
  offset,
  onToggle,
  highlight,
}: {
  cells: Cell[];
  offset: number;
  onToggle: (i: number) => void;
  highlight?: boolean;
}) {
  return (
    <svg
      viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
      className="w-full max-w-xl drop-shadow-md"
      role="group"
      aria-label="Ten frame"
    >
      <rect x={1} y={1} width={FRAME_W - 2} height={FRAME_H - 2} rx={14} fill="#fff"
        stroke={highlight ? "#16a34a" : "#1e293b"} strokeWidth={4} />
      {/* grid lines */}
      {[1, 2, 3, 4].map((c) => (
        <line key={c} x1={PAD + c * CELL} x2={PAD + c * CELL} y1={PAD} y2={PAD + CELL * 2}
          stroke="#1e293b" strokeWidth={3} />
      ))}
      <line x1={PAD} x2={PAD + CELL * 5} y1={PAD + CELL} y2={PAD + CELL} stroke="#1e293b" strokeWidth={3} />
      <rect x={PAD} y={PAD} width={CELL * 5} height={CELL * 2} fill="none" stroke="#1e293b" strokeWidth={3} />
      {Array.from({ length: 10 }).map((_, i) => {
        const row = Math.floor(i / 5);
        const col = i % 5;
        const cx = PAD + col * CELL + CELL / 2 + GAP;
        const cy = PAD + row * CELL + CELL / 2;
        const v = cells[offset + i];
        return (
          <g
            key={i}
            onClick={() => onToggle(offset + i)}
            className="cursor-pointer"
            role="button"
            aria-label={`Cell ${offset + i + 1}${v ? `, ${v} counter` : ", empty"}`}
          >
            <rect x={PAD + col * CELL} y={PAD + row * CELL} width={CELL} height={CELL} fill="transparent"
              className="hover:fill-sky-100/70" />
            {v ? (
              <g className="counter-pop" style={{ transformOrigin: `${cx}px ${cy}px` }}>
                <circle cx={cx} cy={cy} r={28} fill={COLORS[v].fill} stroke={COLORS[v].stroke} strokeWidth={3} />
                <circle cx={cx} cy={cy} r={19} fill="none" stroke={COLORS[v].stroke} strokeOpacity={0.35} strokeWidth={2} />
                <ellipse cx={cx - 9} cy={cy - 11} rx={8} ry={4.5} fill={COLORS[v].shine} opacity={0.8}
                  transform={`rotate(-35 ${cx - 9} ${cy - 11})`} />
              </g>
            ) : (
              <circle cx={cx} cy={cy} r={6} fill="#e2e8f0" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Btn({
  children, onClick, className = "", disabled,
}: { children: React.ReactNode; onClick: () => void; className?: string; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

export default function TenFrameApp() {
  const [frames, setFrames] = useState<1 | 2>(1);
  const [cells, setCells] = useState<Cell[]>(Array(20).fill(null));
  const [color, setColor] = useState<Color>("red");
  const [target, setTarget] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<null | { ok: boolean; msg: string }>(null);

  const size = frames * 10;
  const visible = cells.slice(0, size);
  const red = visible.filter((c) => c === "red").length;
  const yellow = visible.filter((c) => c === "yellow").length;
  const total = red + yellow;

  const frameCounts = useMemo(
    () => [0, 1].map((f) => cells.slice(f * 10, f * 10 + 10).filter(Boolean).length),
    [cells]
  );

  const update = (fn: (c: Cell[]) => Cell[]) => {
    setCells((c) => fn([...c]));
    setFeedback(null);
  };

  const toggle = (i: number) =>
    update((c) => {
      c[i] = c[i] === color ? null : color;
      return c;
    });

  const add = () =>
    update((c) => {
      const idx = c.slice(0, size).indexOf(null);
      if (idx >= 0) c[idx] = color;
      return c;
    });

  const remove = () =>
    update((c) => {
      for (let i = size - 1; i >= 0; i--) {
        if (c[i]) { c[i] = null; break; }
      }
      return c;
    });

  const setTotal = (n: number) =>
    update((c) => {
      for (let i = 0; i < 20; i++) c[i] = i < n ? color : null;
      return c;
    });

  const clear = () => update((c) => c.fill(null));

  const changeFrames = (f: 1 | 2) => {
    setFrames(f);
    setTarget(null);
    setFeedback(null);
    if (f === 1) setCells((c) => c.map((v, i) => (i < 10 ? v : null)));
  };

  const newChallenge = () => {
    const max = size;
    let n = Math.floor(Math.random() * max) + 1;
    if (n === total) n = (n % max) + 1;
    setTarget(n);
    clear();
  };

  const check = () => {
    if (target === null) return;
    if (total === target) setFeedback({ ok: true, msg: `Yes! That's ${WORDS[target]}. 🎉` });
    else if (total < target) setFeedback({ ok: false, msg: `Not yet — you need ${target - total} more.` });
    else setFeedback({ ok: false, msg: `Too many — remove ${total - target}.` });
  };

  const tensPart = frames === 2 ? (frameCounts[0] === 10 ? 10 : 0) : 0;
  const onesPart = total - tensPart;
  const toTen = 10 - frameCounts[0];

  let fact = "Place counters to begin.";
  if (total > 0) {
    if (frames === 1) {
      fact = total === 10 ? "The frame is full: that's 10!" : `${total} is ${toTen} away from 10.`;
    } else if (frameCounts[0] === 10) {
      fact = `${total} = 10 + ${onesPart}  (one full ten and ${onesPart} ${onesPart === 1 ? "one" : "ones"})`;
    } else {
      fact = `Fill the first frame to make a ten — ${toTen} more needed.`;
    }
  }

  return (
    <div className="w-full bg-gradient-to-br from-sky-50 via-white to-amber-50 px-4 py-8 text-slate-800">
      <style>{`
        @keyframes pop { 0% { transform: scale(0.2); opacity: 0 } 70% { transform: scale(1.12) } 100% { transform: scale(1); opacity: 1 } }
        .counter-pop { animation: pop .25s ease-out; }
      `}</style>
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Ten-Frame Counters</h1>
          <p className="mt-1 text-slate-500">
            Click a square to place or remove a counter. See numbers up to {size} at a glance.
          </p>
        </header>

        {/* Controls */}
        <section className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-white p-4 shadow">
          <div className="flex overflow-hidden rounded-xl border border-slate-200">
            {([1, 2] as const).map((f) => (
              <button
                key={f}
                onClick={() => changeFrames(f)}
                className={`px-4 py-2 text-sm font-semibold ${frames === f ? "bg-slate-800 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
              >
                {f === 1 ? "One frame (10)" : "Two frames (20)"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Counter:</span>
            {(["red", "yellow"] as Color[]).map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                aria-label={`${c} counter`}
                className={`h-9 w-9 rounded-full border-4 transition ${color === c ? "scale-110 ring-4 ring-sky-300" : "opacity-70"}`}
                style={{ background: COLORS[c].fill, borderColor: COLORS[c].stroke }}
              />
            ))}
          </div>

          <Btn onClick={add} disabled={total >= size} className="bg-emerald-500 text-white hover:bg-emerald-600">+ Add</Btn>
          <Btn onClick={remove} disabled={total === 0} className="bg-orange-500 text-white hover:bg-orange-600">− Remove</Btn>
          <Btn onClick={clear} className="bg-slate-200 text-slate-700 hover:bg-slate-300">Clear</Btn>
        </section>

        {/* Challenge */}
        <section className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-indigo-50 p-4 text-center">
          {target === null ? (
            <>
              <span className="font-medium text-indigo-900">Want a challenge?</span>
              <Btn onClick={newChallenge} className="bg-indigo-600 text-white hover:bg-indigo-700">Start challenge</Btn>
            </>
          ) : (
            <>
              <span className="text-lg font-semibold text-indigo-900">
                Show me <span className="rounded-lg bg-white px-3 py-1 text-2xl text-indigo-600">{target}</span> ({WORDS[target]})
              </span>
              <Btn onClick={check} className="bg-indigo-600 text-white hover:bg-indigo-700">Check</Btn>
              <Btn onClick={newChallenge} className="bg-white text-indigo-700 hover:bg-indigo-100">New number</Btn>
              <Btn onClick={() => { setTarget(null); setFeedback(null); }} className="bg-white text-slate-600 hover:bg-slate-100">Stop</Btn>
              {feedback && (
                <p className={`w-full font-semibold ${feedback.ok ? "text-emerald-600" : "text-rose-600"}`}>{feedback.msg}</p>
              )}
            </>
          )}
        </section>

        {/* Frames */}
        <section className="flex flex-col items-center gap-5 rounded-2xl bg-white p-6 shadow">
          <TenFrame cells={cells} offset={0} onToggle={toggle} highlight={frameCounts[0] === 10} />
          {frames === 2 && <TenFrame cells={cells} offset={10} onToggle={toggle} highlight={frameCounts[1] === 10} />}
        </section>

        {/* Readout */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 text-center shadow">
            <div className="text-sm uppercase tracking-wide text-slate-400">Total</div>
            <div className="text-6xl font-extrabold text-slate-800">{total}</div>
            <div className="text-lg capitalize text-slate-500">{WORDS[total]}</div>
          </div>
          <div className="rounded-2xl bg-white p-5 text-center shadow sm:col-span-2">
            <div className="text-sm uppercase tracking-wide text-slate-400">Number sentence</div>
            <div className="mt-2 flex items-center justify-center gap-3 text-4xl font-bold">
              <span className="text-red-500">{red}</span>
              <span className="text-slate-400">+</span>
              <span className="text-yellow-500">{yellow}</span>
              <span className="text-slate-400">=</span>
              <span>{total}</span>
            </div>
            <div className="mt-3 text-slate-600">{fact}</div>
            <div className="mt-4 flex items-center justify-center gap-1">
              {Array.from({ length: size }).map((_, i) => (
                <div key={i} className="h-3 flex-1 max-w-6 rounded-full"
                  style={{ background: cells[i] ? COLORS[cells[i] as Color].fill : "#e2e8f0" }} />
              ))}
            </div>
          </div>
        </section>

        {/* Quick set */}
        <section className="rounded-2xl bg-white p-4 shadow">
          <div className="mb-2 text-center text-sm text-slate-500">Quick set the number</div>
          <div className="flex flex-wrap justify-center gap-2">
            {Array.from({ length: size + 1 }).map((_, n) => (
              <button
                key={n}
                onClick={() => setTotal(n)}
                className={`h-10 w-10 rounded-lg text-sm font-bold transition hover:bg-sky-100 ${total === n && red + yellow === n ? "bg-sky-500 text-white hover:bg-sky-500" : "bg-slate-100 text-slate-700"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
