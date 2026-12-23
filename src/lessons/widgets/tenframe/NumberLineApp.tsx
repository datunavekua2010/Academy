import { useEffect, useMemo, useRef, useState } from "react";

type Hop = { from: number; to: number };

const RANGES = [
  { label: "0 – 10", min: 0, max: 10 },
  { label: "0 – 20", min: 0, max: 20 },
  { label: "−10 – 10", min: -10, max: 10 },
  { label: "0 – 50", min: 0, max: 50 },
  { label: "0 – 100", min: 0, max: 100 },
];
const SIZES = [1, 2, 3, 5, 10];

const W = 900;
const H = 270;
const MX = 40;
const LINE_Y = 200;
const LINE_W = W - MX * 2;

const arcHeight = (px: number) => Math.min(120, 22 + px * 0.38);

export default function NumberLineApp() {
  const [rangeIdx, setRangeIdx] = useState(1);
  const { min, max } = RANGES[rangeIdx];
  const span = max - min;

  const [pos, setPos] = useState(0);
  const [hops, setHops] = useState<Hop[]>([]);
  const [startVal, setStartVal] = useState(0);
  const [anim, setAnim] = useState<{ x: number; y: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [size, setSize] = useState(1);
  const [eqA, setEqA] = useState("3");
  const [eqOp, setEqOp] = useState<"+" | "−">("+");
  const [eqB, setEqB] = useState("5");
  const [msg, setMsg] = useState<string | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [won, setWon] = useState(false);

  const posRef = useRef(0);
  const token = useRef(0);
  const rangeRef = useRef({ min, max });
  rangeRef.current = { min, max };

  const x = (n: number) => MX + ((n - min) / span) * LINE_W;

  const reset = (to: number) => {
    token.current++;
    posRef.current = to;
    setPos(to);
    setStartVal(to);
    setHops([]);
    setAnim(null);
    setBusy(false);
    setMsg(null);
    setWon(false);
  };

  const animate = (from: number, to: number, myToken: number) =>
    new Promise<void>((resolve) => {
      const x0 = x(from);
      const x1 = x(to);
      const h = arcHeight(Math.abs(x1 - x0));
      const dur = 280 + Math.min(300, Math.abs(x1 - x0) * 0.6);
      const t0 = performance.now();
      const step = (t: number) => {
        if (token.current !== myToken) return resolve();
        const p = Math.min(1, (t - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        setAnim({ x: x0 + (x1 - x0) * e, y: LINE_Y - 8 - 4 * h * p * (1 - p) });
        if (p < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });

  const doHop = async (delta: number): Promise<boolean> => {
    const myToken = token.current;
    const from = posRef.current;
    const to = from + delta;
    const r = rangeRef.current;
    if (to < r.min || to > r.max) {
      setMsg(`Oops! The frog would hop off the number line (${r.min} to ${r.max}).`);
      return false;
    }
    if (delta === 0) return false;
    setMsg(null);
    setBusy(true);
    await animate(from, to, myToken);
    if (token.current !== myToken) return false;
    posRef.current = to;
    setPos(to);
    setHops((hs) => [...hs, { from, to }]);
    setAnim(null);
    setBusy(false);
    return true;
  };

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const runEquation = async () => {
    if (busy) return;
    const a = parseInt(eqA, 10);
    const b = parseInt(eqB, 10);
    if (Number.isNaN(a) || Number.isNaN(b) || b < 0) { setMsg("Enter whole numbers for the equation."); return; }
    if (a < min || a > max) { setMsg(`Start must be between ${min} and ${max}.`); return; }
    const end = eqOp === "+" ? a + b : a - b;
    if (end < min || end > max) { setMsg(`The answer ${end} is off this number line — try a different range.`); return; }
    reset(a);
    await wait(50);
    const myToken = token.current;
    let remaining = b;
    const dir = eqOp === "+" ? 1 : -1;
    while (remaining > 0) {
      const s = Math.min(size, remaining);
      const ok = await doHop(dir * s);
      if (!ok || token.current !== myToken) return;
      remaining -= s;
      await wait(120);
      if (token.current !== myToken) return;
    }
  };

  const hopBy = (dir: 1 | -1) => { if (!busy) void doHop(dir * size); };

  const undo = () => {
    if (busy || hops.length === 0) return;
    const last = hops[hops.length - 1];
    posRef.current = last.from;
    setPos(last.from);
    setHops(hops.slice(0, -1));
    setWon(false);
    setMsg(null);
  };

  const onLineClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (busy) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * W;
    const vy = ((e.clientY - rect.top) / rect.height) * H;
    if (vy < 60) return;
    const n = Math.round(((vx - MX) / LINE_W) * span + min);
    const c = Math.max(min, Math.min(max, n));
    if (c !== posRef.current) void doHop(c - posRef.current);
  };

  const changeRange = (i: number) => {
    const r = RANGES[i];
    setRangeIdx(i);
    rangeRef.current = { min: r.min, max: r.max };
    setTarget(null);
    token.current++;
    const s = Math.max(r.min, Math.min(r.max, r.min < 0 ? 0 : 0));
    posRef.current = s;
    setPos(s); setStartVal(s); setHops([]); setAnim(null); setBusy(false); setMsg(null); setWon(false);
    setEqA(String(s));
  };

  const newChallenge = () => {
    const s = min + Math.floor(Math.random() * (span + 1));
    let t = s;
    let tries = 0;
    while (Math.abs(t - s) < Math.max(3, Math.floor(span / 5)) && tries++ < 50) t = min + Math.floor(Math.random() * (span + 1));
    reset(s);
    setTarget(t);
    setEqA(String(s));
  };

  useEffect(() => {
    if (target !== null && hops.length > 0 && pos === target) setWon(true);
  }, [pos, hops, target]);

  // ticks
  const ticks = useMemo(() => {
    const out: { n: number; major: boolean }[] = [];
    const labelEvery = span <= 20 ? 1 : span <= 50 ? 5 : 10;
    const minorEvery = span <= 50 ? 1 : 5;
    for (let n = min; n <= max; n += minorEvery) out.push({ n, major: n % labelEvery === 0 });
    return out;
  }, [min, max, span]);

  const frog = anim ?? { x: x(pos), y: LINE_Y - 8 };
  const total = pos - startVal;

  const sentence = hops.length
    ? `${startVal} ${hops.map((h) => `${h.to > h.from ? "+" : "−"} ${Math.abs(h.to - h.from)}`).join(" ")} = ${pos}`
    : `Start at ${startVal}`;

  return (
    <div className="w-full bg-gradient-to-br from-emerald-50 via-white to-sky-50 px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Number-Line Hopper</h1>
          <p className="mt-1 text-slate-500">
            Hop the frog along the line to add and subtract. Click any number on the line to hop straight there.
          </p>
        </header>

        {/* Challenge banner */}
        {target !== null && (
          <section className={`rounded-2xl p-4 text-center font-semibold ${won ? "bg-emerald-100 text-emerald-800" : "bg-indigo-50 text-indigo-900"}`}>
            {won
              ? `🎉 The frog reached ${target} in ${hops.length} hop${hops.length === 1 ? "" : "s"}!`
              : `Challenge: start at ${startVal} and hop the frog to ${target} 🚩`}
            <div className="mt-2 flex justify-center gap-2">
              <button onClick={newChallenge} className="rounded-xl bg-indigo-600 px-4 py-1.5 text-sm text-white hover:bg-indigo-700 active:scale-95">New challenge</button>
              <button onClick={() => { setTarget(null); setWon(false); }} className="rounded-xl bg-white px-4 py-1.5 text-sm text-slate-600 hover:bg-slate-100 active:scale-95">Stop</button>
            </div>
          </section>
        )}

        {/* Number line */}
        <section className="rounded-2xl bg-white p-3 shadow sm:p-5">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full cursor-pointer select-none"
            onClick={onLineClick}
            role="img"
            aria-label="Number line"
          >
            <defs>
              <marker id="arrow-f" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 z" fill="#16a34a" />
              </marker>
              <marker id="arrow-b" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 z" fill="#ea580c" />
              </marker>
            </defs>

            {/* arcs */}
            {hops.map((h, i) => {
              const x0 = x(h.from);
              const x1 = x(h.to);
              const hh = arcHeight(Math.abs(x1 - x0));
              const fwd = h.to > h.from;
              const y0 = LINE_Y - 4;
              const col = fwd ? "#16a34a" : "#ea580c";
              const d = Math.abs(h.to - h.from);
              return (
                <g key={i}>
                  <path
                    d={`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${y0 - 2 * hh} ${x1} ${y0}`}
                    fill="none" stroke={col} strokeWidth={3} strokeLinecap="round"
                    markerEnd={`url(#arrow-${fwd ? "f" : "b"})`}
                  />
                  <text x={(x0 + x1) / 2} y={y0 - hh - 6} textAnchor="middle" fontSize={d > 9 ? 15 : 16} fontWeight={700} fill={col}>
                    {fwd ? "+" : "−"}{d}
                  </text>
                </g>
              );
            })}

            {/* line */}
            <line x1={MX - 16} x2={W - MX + 16} y1={LINE_Y} y2={LINE_Y} stroke="#1e293b" strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${MX - 22} ${LINE_Y} l 10 -6 v 12 z`} fill="#1e293b" />
            <path d={`M ${W - MX + 22} ${LINE_Y} l -10 -6 v 12 z`} fill="#1e293b" />

            {ticks.map(({ n, major }) => (
              <g key={n}>
                <line x1={x(n)} x2={x(n)} y1={LINE_Y - (major ? 10 : 6)} y2={LINE_Y + (major ? 10 : 6)} stroke="#1e293b" strokeWidth={major ? 2.5 : 1.5} />
                {major && (
                  <text x={x(n)} y={LINE_Y + 32} textAnchor="middle" fontSize={span > 20 ? 15 : 17} fontWeight={600} fill="#334155">
                    {n < 0 ? `−${Math.abs(n)}` : n}
                  </text>
                )}
              </g>
            ))}

            {/* visited landing dots */}
            {hops.map((h, i) => (
              <circle key={`d${i}`} cx={x(h.to)} cy={LINE_Y} r={6} fill={h.to > h.from ? "#16a34a" : "#ea580c"} stroke="#fff" strokeWidth={2} />
            ))}
            <circle cx={x(startVal)} cy={LINE_Y} r={8} fill="#2563eb" stroke="#fff" strokeWidth={2.5} />
            <text x={x(startVal)} y={LINE_Y + 56} textAnchor="middle" fontSize={12} fontWeight={700} fill="#2563eb">START</text>

            {/* target flag */}
            {target !== null && (
              <g>
                <line x1={x(target)} x2={x(target)} y1={LINE_Y} y2={LINE_Y - 60} stroke="#475569" strokeWidth={3} />
                <path d={`M ${x(target)} ${LINE_Y - 60} l 26 9 l -26 9 z`} fill="#6366f1" />
                <circle cx={x(target)} cy={LINE_Y} r={7} fill="none" stroke="#6366f1" strokeWidth={3} />
              </g>
            )}

            {/* frog */}
            <text x={frog.x} y={frog.y} textAnchor="middle" fontSize={38} style={{ pointerEvents: "none" }}>🐸</text>
          </svg>

          <div className="mt-2 text-center">
            <div className="text-sm uppercase tracking-wide text-slate-400">Number sentence</div>
            <div className="text-xl font-bold tabular-nums sm:text-2xl">{sentence}</div>
            {hops.length > 0 && (
              <div className="text-sm text-slate-500">
                Net change: {total > 0 ? "+" : total < 0 ? "−" : ""}{Math.abs(total)} · {hops.length} hop{hops.length === 1 ? "" : "s"}
              </div>
            )}
          </div>
          {msg && <p className="mt-2 text-center text-sm font-semibold text-rose-600">{msg}</p>}
        </section>

        {/* Controls */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl bg-white p-4 shadow">
            <h2 className="font-bold">Hop it yourself</h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-500">Hop size:</span>
              {SIZES.map((s) => (
                <button
                  key={s} onClick={() => setSize(s)}
                  className={`h-9 w-9 rounded-lg text-sm font-bold ${size === s ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                >{s}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => hopBy(-1)} disabled={busy} className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 active:scale-95 disabled:opacity-40">← Hop back {size}</button>
              <button onClick={() => hopBy(1)} disabled={busy} className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 active:scale-95 disabled:opacity-40">Hop forward {size} →</button>
              <button onClick={undo} disabled={busy || hops.length === 0} className="rounded-xl bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300 active:scale-95 disabled:opacity-40">Undo</button>
              <button onClick={() => reset(startVal)} className="rounded-xl bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300 active:scale-95">Restart</button>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl bg-white p-4 shadow">
            <h2 className="font-bold">Hop an equation</h2>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number" value={eqA} onChange={(e) => setEqA(e.target.value)} aria-label="Start number"
                className="w-20 rounded-lg border border-slate-300 px-2 py-2 text-center text-lg font-bold focus:border-emerald-500 focus:outline-none"
              />
              <button
                onClick={() => setEqOp(eqOp === "+" ? "−" : "+")}
                className={`h-10 w-10 rounded-lg text-xl font-bold text-white ${eqOp === "+" ? "bg-emerald-500" : "bg-orange-500"}`}
                aria-label="Toggle plus or minus"
              >{eqOp}</button>
              <input
                type="number" min={0} value={eqB} onChange={(e) => setEqB(e.target.value)} aria-label="Amount to hop"
                className="w-20 rounded-lg border border-slate-300 px-2 py-2 text-center text-lg font-bold focus:border-emerald-500 focus:outline-none"
              />
              <button onClick={runEquation} disabled={busy} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-95 disabled:opacity-40">
                Hop in {size}s 🐸
              </button>
            </div>
            <p className="text-xs text-slate-400">Uses the hop size on the left. Try 8 − 5 in ones, then 20 + 10 in tens.</p>
          </div>

          <div className="space-y-3 rounded-2xl bg-white p-4 shadow">
            <h2 className="font-bold">Number line range</h2>
            <div className="flex flex-wrap gap-2">
              {RANGES.map((r, i) => (
                <button
                  key={r.label} onClick={() => changeRange(i)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${rangeIdx === i ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                >{r.label}</button>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl bg-white p-4 shadow">
            <h2 className="font-bold">Challenge</h2>
            <button onClick={newChallenge} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-95">
              Give me a target 🚩
            </button>
            <p className="text-xs text-slate-400">The frog starts somewhere random — hop it to the flag using any hops you like.</p>
          </div>
        </section>

        {/* history */}
        {hops.length > 0 && (
          <section className="rounded-2xl bg-white p-4 shadow">
            <h2 className="mb-2 font-bold">Hop history</h2>
            <div className="flex flex-wrap gap-2">
              {hops.map((h, i) => (
                <span
                  key={i}
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${h.to > h.from ? "bg-emerald-100 text-emerald-800" : "bg-orange-100 text-orange-800"}`}
                >
                  {h.from} → {h.to} ({h.to > h.from ? "+" : "−"}{Math.abs(h.to - h.from)})
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
