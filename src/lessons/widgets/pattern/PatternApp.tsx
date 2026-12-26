import { useEffect, useMemo, useRef, useState } from 'react';
import { PALETTES, PATTERNS, getShapes } from './patterns';
import GrowCanvas from './components/GrowCanvas';
import Thumb from './components/Thumb';
import Rules from './components/Rules';

export default function App() {
  const [patternId, setPatternId] = useState(PATTERNS[0].id);
  const pattern = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];
  const [gens, setGens] = useState<Record<string, number>>(() =>
    Object.fromEntries(PATTERNS.map((p) => [p.id, p.def]))
  );
  const [params, setParams] = useState<Record<string, number>>(() =>
    Object.fromEntries(PATTERNS.filter((p) => p.param).map((p) => [p.id, p.param!.def]))
  );
  const [paletteId, setPaletteId] = useState('aurora');
  const [playing, setPlaying] = useState(false);
  const [interval, setIntervalMs] = useState(1300);
  const [animate, setAnimate] = useState(true);

  const gen = gens[pattern.id];
  const param = params[pattern.id] ?? 0;
  const palette = (PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]).fn;
  const paletteFn = useMemo(() => palette, [palette]);

  const setGen = (g: number) => setGens((s) => ({ ...s, [pattern.id]: Math.max(pattern.min, Math.min(pattern.max, g)) }));
  const setParam = (v: number) => setParams((s) => ({ ...s, [pattern.id]: v }));

  const shapes = useMemo(() => getShapes(pattern, gen, param), [pattern, gen, param]);
  const metric = pattern.metric(gen, shapes);
  const prevMetric = useMemo(() => {
    if (gen <= pattern.min) return null;
    return pattern.metric(gen - 1, getShapes(pattern, gen - 1, param));
  }, [pattern, gen, param]);

  // auto-grow
  const patRef = useRef(pattern);
  patRef.current = pattern;
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const p = patRef.current;
      setGens((s) => {
        const cur = s[p.id];
        return { ...s, [p.id]: cur >= p.max ? p.min : cur + 1 };
      });
    }, interval);
    return () => window.clearInterval(id);
  }, [playing, interval]);

  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current?.querySelector('[data-active="true"]') as HTMLElement | null;
    if (typeof el?.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [gen, patternId]);

  const genList = useMemo(() => {
    const l: number[] = [];
    for (let g = pattern.min; g <= pattern.max; g++) l.push(g);
    return l;
  }, [pattern]);

  const reset = () => {
    setPlaying(false);
    setGen(pattern.min);
  };

  return (
    <div className="w-full bg-slate-950 text-slate-200">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.10),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_50%)]" />
      <div className="relative mx-auto max-w-[1500px] px-4 py-6 sm:px-6">
        {/* header */}
        <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              ნიმუშის <span className="bg-gradient-to-r from-sky-300 to-violet-400 bg-clip-text text-transparent">მზარდი</span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">მარტივი წესები, რომლებიც ისევ და ისევ გამოიყენება, რთულ დიაგრამებს ზრდის. აირჩიე ნიმუში და უყურე როგორ ვითარდება.</p>
          </div>
        </header>

        {/* pattern picker */}
        <nav className="mb-5 flex flex-wrap gap-2">
          {PATTERNS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPatternId(p.id);
                setPlaying(false);
              }}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition ${
                p.id === pattern.id
                  ? 'border-sky-400/70 bg-sky-400/15 text-sky-200'
                  : 'border-violet-400/30 bg-violet-400/10 text-violet-200 hover:border-violet-300/60 hover:bg-violet-400/20'
              }`}
            >
              <span>{p.emoji}</span>
              {p.name}
            </button>
          ))}
        </nav>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
          {/* canvas */}
          <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 shadow-2xl">
            <div className="h-[58vh] min-h-[380px]">
              <GrowCanvas shapes={shapes} palette={paletteFn} animate={animate} duration={Math.min(1100, interval * 0.8)} />
            </div>
            <div className="pointer-events-none absolute left-4 top-4 rounded-xl bg-slate-950/70 px-3 py-2 backdrop-blur">
              <div className="text-[11px] uppercase tracking-widest text-slate-500">{pattern.genLabel}</div>
              <div className="font-mono text-3xl font-semibold leading-none text-white">{gen}</div>
            </div>
            <div className="pointer-events-none absolute right-4 top-4 rounded-xl bg-slate-950/70 px-3 py-2 text-right backdrop-blur">
              <div className="text-[11px] uppercase tracking-widest text-slate-500">{pattern.metricLabel}</div>
              <div className="font-mono text-xl font-semibold leading-none text-sky-300">{metric.toLocaleString()}</div>
              {prevMetric !== null && prevMetric > 0 && (
                <div className="mt-1 font-mono text-[11px] text-slate-400">×{(metric / prevMetric).toFixed(3)} წინა თაობასთან შედარებით</div>
              )}
            </div>
          </section>

          {/* controls */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="mb-4 text-sm leading-relaxed text-slate-300">{pattern.blurb}</p>

              <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wider text-slate-500">
                <span>თაობა</span>
                <span className="font-mono text-slate-300">
                  {gen} / {pattern.max}
                </span>
              </div>
              <input
                type="range"
                min={pattern.min}
                max={pattern.max}
                value={gen}
                onChange={(e) => setGen(+e.target.value)}
                className="w-full accent-sky-400"
              />

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setGen(gen - 1)}
                  disabled={gen <= pattern.min}
                  className="rounded-lg border border-sky-400/40 bg-sky-400/15 px-3 py-2 text-sm text-sky-200 hover:bg-sky-400/25 disabled:opacity-30"
                  aria-label="წინა თაობა"
                >
                  ◀
                </button>
                <button
                  onClick={() => {
                    if (!playing && gen >= pattern.max) setGen(pattern.min);
                    setPlaying((v) => !v);
                  }}
                  className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    playing ? 'bg-rose-500 text-white hover:bg-rose-400' : 'bg-violet-500 text-white hover:bg-violet-400'
                  }`}
                >
                  {playing ? '❚❚ პაუზა' : '▶ ავტომატური ზრდა'}
                </button>
                <button
                  onClick={() => setGen(gen + 1)}
                  disabled={gen >= pattern.max}
                  className="rounded-lg border border-violet-400/40 bg-violet-400/15 px-3 py-2 text-sm text-violet-200 hover:bg-violet-400/25 disabled:opacity-30"
                  aria-label="შემდეგი თაობა"
                >
                  ▶
                </button>
                <button onClick={reset} className="rounded-lg border border-rose-400/40 bg-rose-400/15 px-3 py-2 text-sm text-rose-200 hover:bg-rose-400/25" title="თავიდან">
                  ⟲
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <label className="block text-xs text-slate-500">
                  <span className="mb-1 block uppercase tracking-wider">სიჩქარე</span>
                  <input
                    type="range"
                    min={300}
                    max={2500}
                    step={100}
                    value={2800 - interval}
                    onChange={(e) => setIntervalMs(2800 - +e.target.value)}
                    className="w-full accent-sky-400"
                  />
                </label>
                <label className="block text-xs text-slate-500">
                  <span className="mb-1 block uppercase tracking-wider">პალიტრა</span>
                  <select
                    value={paletteId}
                    onChange={(e) => setPaletteId(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-slate-900 px-2 py-1.5 text-sm text-slate-200"
                  >
                    {PALETTES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-slate-400">
                <input type="checkbox" checked={animate} onChange={(e) => setAnimate(e.target.checked)} className="accent-sky-400" />
                ხატვის ანიმაცია
              </label>

              {pattern.param && (
                <div className="mt-4 border-t border-white/10 pt-4">
                  <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wider text-slate-500">
                    <span>{pattern.param.label}</span>
                    <span className="font-mono text-slate-300">
                      {Number.isInteger(pattern.param.step) ? param : param.toFixed(pattern.param.step < 0.1 ? 3 : 1)}
                      {pattern.param.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={pattern.param.min}
                    max={pattern.param.max}
                    step={pattern.param.step}
                    value={param}
                    onChange={(e) => setParam(+e.target.value)}
                    className="w-full accent-violet-400"
                  />
                  {pattern.param.presets && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {pattern.param.presets.map((v) => (
                        <button
                          key={v}
                          onClick={() => setParam(v)}
                          className={`rounded-md border px-2 py-0.5 font-mono text-xs transition ${
                            Math.abs(param - v) < 1e-6
                              ? 'border-violet-400 bg-violet-400/20 text-violet-200'
                              : 'border-sky-400/30 bg-sky-400/10 text-sky-200 hover:border-sky-300/60'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">The growth rule</h2>
              <Rules pattern={pattern} gen={gen} param={param} onParam={setParam} />
            </div>
          </aside>
        </div>

        {/* filmstrip */}
        <section className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Every generation at a glance</h2>
            <span className="text-xs text-slate-500">
              {pattern.genLabel} · {pattern.metricLabel}
            </span>
          </div>
          <div ref={strip} className="flex gap-2 overflow-x-auto pb-2">
            {genList.map((g) => (
              <div key={`${pattern.id}-${g}`} data-active={g === gen}>
                <Thumb pattern={pattern} gen={g} param={param} palette={paletteFn} active={g === gen} onClick={() => setGen(g)} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
