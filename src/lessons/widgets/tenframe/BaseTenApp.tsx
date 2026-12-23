import { useState } from "react";

type Place = "thousands" | "hundreds" | "tens" | "ones";
type Counts = Record<Place, number>;

const PLACES: Place[] = ["thousands", "hundreds", "tens", "ones"];
const VALUE: Record<Place, number> = { thousands: 1000, hundreds: 100, tens: 10, ones: 1 };
const CAP: Record<Place, number> = { thousands: 9, hundreds: 20, tens: 20, ones: 30 };
const SMALLER: Record<Place, Place | null> = { thousands: "hundreds", hundreds: "tens", tens: "ones", ones: null };
const LARGER: Record<Place, Place | null> = { thousands: null, hundreds: "thousands", tens: "hundreds", ones: "tens" };
const LABEL: Record<Place, string> = { thousands: "ათასეულები", hundreds: "ასეულები", tens: "ათეულები", ones: "ერთეულები" };
const SHAPE: Record<Place, string> = { thousands: "კუბი", hundreds: "ფილა", tens: "ჯოხი", ones: "ერთეული" };

const THEME: Record<Place, { fill: string; line: string; edge: string; top: string; side: string; bg: string; text: string }> = {
  thousands: { fill: "#c4b5fd", line: "#8b5cf6", edge: "#5b21b6", top: "#ddd6fe", side: "#a78bfa", bg: "bg-violet-50", text: "text-violet-700" },
  hundreds: { fill: "#fda4af", line: "#f43f5e", edge: "#be123c", top: "#fecdd3", side: "#fb7185", bg: "bg-rose-50", text: "text-rose-700" },
  tens: { fill: "#7dd3fc", line: "#0ea5e9", edge: "#0369a1", top: "#bae6fd", side: "#38bdf8", bg: "bg-sky-50", text: "text-sky-700" },
  ones: { fill: "#5eead4", line: "#14b8a6", edge: "#0f766e", top: "#99f6e4", side: "#2dd4bf", bg: "bg-teal-50", text: "text-teal-700" },
};

const U = 9; // pixel size of one unit cube

const ONES_WORDS = ["ნული","ერთი","ორი","სამი","ოთხი","ხუთი","ექვსი","შვიდი","რვა","ცხრა","ათი","თერთმეტი","თორმეტი","ცამეტი","თოთხმეტი","თხუთმეტი","თექვსმეტი","ჩვიდმეტი","თვრამეტი","ცხრამეტი","ოცი"];
const TENS_WORDS = ["","","ოცი","ოცდაათი","ორმოცი","ორმოცდაათი","სამოცი","სამოცდაათი","ოთხმოცი","ოთხმოცდაათი"];
const TENS_STEMS = ["","","ოცდა","ოცდათ","ორმოცდა","ორმოცდათ","სამოცდა","სამოცდათ","ოთხმოცდა","ოთხმოცდათ"];
const HUNDREDS_WORDS = ["","ასი","ორასი","სამასი","ოთხასი","ხუთასი","ექვსასი","შვიდასი","რვაასი","ცხრაასი"];

function below100(n: number): string {
  if (n < 20) return ONES_WORDS[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  if (o === 0) return TENS_WORDS[t];
  const stem = TENS_STEMS[t];
  return stem.endsWith("თ") ? stem + ONES_WORDS[10 + o] : stem + ONES_WORDS[o].replace(/ი$/, "");
}
function below1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) { parts.push(HUNDREDS_WORDS[Math.floor(n / 100)]); n %= 100; }
  if (n > 0) parts.push(below100(n));
  return parts.join(" ");
}
function toWords(n: number): string {
  if (n === 0) return "ნული";
  const th = Math.floor(n / 1000);
  const rest = n % 1000;
  return [th ? `${below1000(th)} ათასი` : "", rest ? below1000(rest) : ""].filter(Boolean).join(" ");
}

function Block({ place, onClick }: { place: Place; onClick: () => void }) {
  const t = THEME[place];
  const common = { className: "cursor-pointer transition hover:brightness-110 hover:-translate-y-0.5", onClick };
  const title = <title>წასაშლელად დააწკაპუნე</title>;

  if (place === "ones") {
    return (
      <svg width={U + 2} height={U + 2} viewBox={`0 0 ${U + 2} ${U + 2}`} {...common}>
        {title}
        <rect x={1} y={1} width={U} height={U} fill={t.fill} stroke={t.edge} strokeWidth={1.2} rx={1} />
      </svg>
    );
  }
  if (place === "tens") {
    const h = U * 10;
    return (
      <svg width={U + 2} height={h + 2} viewBox={`0 0 ${U + 2} ${h + 2}`} {...common}>
        {title}
        <rect x={1} y={1} width={U} height={h} fill={t.fill} stroke={t.edge} strokeWidth={1.5} rx={1.5} />
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={1} x2={U + 1} y1={1 + (i + 1) * U} y2={1 + (i + 1) * U} stroke={t.line} strokeWidth={1} />
        ))}
      </svg>
    );
  }
  if (place === "hundreds") {
    const s = U * 10;
    return (
      <svg width={s + 2} height={s + 2} viewBox={`0 0 ${s + 2} ${s + 2}`} {...common}>
        {title}
        <rect x={1} y={1} width={s} height={s} fill={t.fill} stroke={t.edge} strokeWidth={2} rx={2} />
        {Array.from({ length: 9 }).map((_, i) => (
          <g key={i}>
            <line x1={1} x2={s + 1} y1={1 + (i + 1) * U} y2={1 + (i + 1) * U} stroke={t.line} strokeWidth={1} />
            <line y1={1} y2={s + 1} x1={1 + (i + 1) * U} x2={1 + (i + 1) * U} stroke={t.line} strokeWidth={1} />
          </g>
        ))}
      </svg>
    );
  }
  // thousands cube (oblique projection)
  const s = U * 10;
  const d = 28;
  const W = s + d + 2;
  const H = s + d + 2;
  const fx = 1; // front x
  const fy = d + 1; // front y
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} {...common}>
      {title}
      {/* top face */}
      <polygon points={`${fx},${fy} ${fx + d},${fy - d} ${fx + d + s},${fy - d} ${fx + s},${fy}`} fill={t.top} stroke={t.edge} strokeWidth={1.5} />
      {/* right face */}
      <polygon points={`${fx + s},${fy} ${fx + s + d},${fy - d} ${fx + s + d},${fy - d + s} ${fx + s},${fy + s}`} fill={t.side} stroke={t.edge} strokeWidth={1.5} />
      {/* front face */}
      <rect x={fx} y={fy} width={s} height={s} fill={t.fill} stroke={t.edge} strokeWidth={2} />
      {Array.from({ length: 9 }).map((_, i) => {
        const k = (i + 1) * U;
        const r = (k * d) / s;
        return (
          <g key={i} stroke={t.line} strokeWidth={0.8}>
            <line x1={fx} x2={fx + s} y1={fy + k} y2={fy + k} />
            <line x1={fx + k} x2={fx + k} y1={fy} y2={fy + s} />
            {/* top grid */}
            <line x1={fx + k} y1={fy} x2={fx + k + d} y2={fy - d} />
            <line x1={fx + r} y1={fy - r} x2={fx + r + s} y2={fy - r} />
            {/* side grid */}
            <line x1={fx + s} y1={fy + k} x2={fx + s + d} y2={fy + k - d} />
            <line x1={fx + s + r} y1={fy - r + 0} x2={fx + s + r} y2={fy - r + s} />
          </g>
        );
      })}
    </svg>
  );
}

function ChartDigit({ place, n }: { place: Place; n: number }) {
  return (
    <div className={`rounded-xl ${THEME[place].bg} px-3 py-2 text-center`}>
      <div className={`text-xs font-semibold uppercase ${THEME[place].text}`}>{LABEL[place]}</div>
      <div className="text-3xl font-extrabold text-slate-800">{n}</div>
    </div>
  );
}

export default function BaseTenApp() {
  const [counts, setCounts] = useState<Counts>({ thousands: 0, hundreds: 0, tens: 0, ones: 0 });
  const [target, setTarget] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<null | { ok: boolean; msg: string }>(null);
  const [input, setInput] = useState("");

  const value = PLACES.reduce((s, p) => s + counts[p] * VALUE[p], 0);
  const needsRegroup = PLACES.some((p) => LARGER[p] && counts[p] >= 10 && counts[LARGER[p]!] < CAP[LARGER[p]!]);
  const canonical = (n: number): Counts => ({
    thousands: Math.floor(n / 1000), hundreds: Math.floor((n % 1000) / 100),
    tens: Math.floor((n % 100) / 10), ones: n % 10,
  });
  const fullyRegrouped = PLACES.every((p) => counts[p] <= 9);

  const change = (p: Place, delta: number) => {
    setCounts((c) => ({ ...c, [p]: Math.min(CAP[p], Math.max(0, c[p] + delta)) }));
    setFeedback(null);
  };

  const regroup = (p: Place) => {
    const up = LARGER[p];
    if (!up) return;
    setCounts((c) => (c[p] >= 10 && c[up] < CAP[up] ? { ...c, [p]: c[p] - 10, [up]: c[up] + 1 } : c));
    setFeedback(null);
  };
  const breakApart = (p: Place) => {
    const down = SMALLER[p];
    if (!down) return;
    setCounts((c) => (c[p] >= 1 && c[down] + 10 <= CAP[down] ? { ...c, [p]: c[p] - 1, [down]: c[down] + 10 } : c));
    setFeedback(null);
  };
  const regroupAll = () => {
    setCounts(canonical(Math.min(9999, value)));
    setFeedback(null);
  };
  const clear = () => { setCounts({ thousands: 0, hundreds: 0, tens: 0, ones: 0 }); setFeedback(null); };

  const submitInput = () => {
    const n = parseInt(input, 10);
    if (Number.isNaN(n)) return;
    setCounts(canonical(Math.max(0, Math.min(9999, n))));
    setFeedback(null);
  };

  const newChallenge = () => {
    const mag = [20, 100, 1000, 9999][Math.floor(Math.random() * 4)];
    setTarget(Math.floor(Math.random() * (mag - 1)) + 1 + (mag === 20 ? 10 : 0));
    clear();
  };
  const check = () => {
    if (target === null) return;
    if (value === target && fullyRegrouped) setFeedback({ ok: true, msg: `სწორია! ${target} აშენებულია ყველაზე ნაკლები ბლოკით. 🎉` });
    else if (value === target) setFeedback({ ok: false, msg: "მნიშვნელობა სწორია! ახლა გააერთიანე ისე, რომ ყოველი თანრიგი 9-ზე ნაკლები იყოს." });
    else if (value < target) setFeedback({ ok: false, msg: `ჯერ არ არის — ${(target - value).toLocaleString()} გაკლია.` });
    else setFeedback({ ok: false, msg: `ძალიან ბევრია — ${(value - target).toLocaleString()} ზედმეტია.` });
  };

  const expanded = PLACES.filter((p) => counts[p] > 0).map((p) => (counts[p] * VALUE[p]).toLocaleString("en-US")).join(" + ");

  return (
    <div className="w-full bg-gradient-to-br from-violet-50 via-white to-teal-50 px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">ათიანი ბლოკების აწყობა</h1>
          <p className="mt-1 text-slate-500">
            ააშენე რიცხვები ერთეულებით, ჯოხებით, ფილებითა და კუბებით. ბლოკის მოსაშორებლად დააწკაპუნე მასზე.
          </p>
        </header>

        {/* Readout */}
        <section className="rounded-2xl bg-white p-5 shadow">
          <div className="flex flex-wrap items-center justify-center gap-6">
            <div className="text-center">
              <div className="text-xs uppercase tracking-wide text-slate-400">მნიშვნელობა</div>
              <div className="text-6xl font-extrabold tabular-nums">{value.toLocaleString("en-US")}</div>
              <div className="max-w-xs text-sm capitalize text-slate-500">{toWords(value)}</div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {PLACES.map((p) => <ChartDigit key={p} place={p} n={counts[p]} />)}
            </div>
          </div>
          <div className="mt-4 text-center text-slate-600">
            <span className="font-semibold">გაშლილი ფორმა: </span>
            {expanded ? `${expanded} = ${value.toLocaleString("en-US")}` : "—"}
          </div>
          {needsRegroup && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 rounded-xl bg-sky-100 px-4 py-2 text-sm text-sky-900">
              💡 გაქვს 10 ან მეტი ერთნაირი ბლოკი — 10 გაცვალე 1-ით შემდეგი თანრიგიდან!
              <button onClick={regroupAll} className="rounded-lg bg-sky-600 px-3 py-1 font-semibold text-white hover:bg-sky-700">
                ყველას გაერთიანება
              </button>
            </div>
          )}
        </section>

        {/* Tools */}
        <section className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-white p-4 shadow">
          <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); submitInput(); }}>
            <label className="text-sm text-slate-500" htmlFor="num">აჩვენე რიცხვი:</label>
            <input
              id="num" type="number" min={0} max={9999} value={input}
              onChange={(e) => setInput(e.target.value)} placeholder="0–9999"
              className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
            <button className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 active:scale-95">აშენება</button>
          </form>
          <button onClick={clear} className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600 active:scale-95">გასუფთავება</button>
          {target === null ? (
            <button onClick={newChallenge} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-95">
              გამოწვევის დაწყება
            </button>
          ) : null}
        </section>

        {target !== null && (
          <section className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-indigo-50 p-4 text-center">
            <span className="text-lg font-semibold text-indigo-900">
              ააშენე <span className="rounded-lg bg-white px-3 py-1 text-2xl text-indigo-600">{target.toLocaleString("en-US")}</span>
            </span>
            <button onClick={check} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-95">შემოწმება</button>
            <button onClick={newChallenge} className="rounded-xl bg-sky-100 px-4 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-200 active:scale-95">ახალი რიცხვი</button>
            <button onClick={() => { setTarget(null); setFeedback(null); }} className="rounded-xl bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-200 active:scale-95">გაჩერება</button>
            {feedback && <p className={`w-full font-semibold ${feedback.ok ? "text-teal-600" : "text-rose-600"}`}>{feedback.msg}</p>}
          </section>
        )}

        {/* Place-value columns */}
        <section className="grid gap-4 md:grid-cols-2">
          {PLACES.map((p) => {
            const t = THEME[p];
            const up = LARGER[p];
            const down = SMALLER[p];
            return (
              <div key={p} className={`rounded-2xl border-2 bg-white p-4 shadow`} style={{ borderColor: t.fill }}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className={`text-lg font-bold ${t.text}`}>{LABEL[p]}</div>
                    <div className="text-xs text-slate-400">{SHAPE[p]} = {VALUE[p].toLocaleString("en-US")}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => change(p, -1)} disabled={counts[p] === 0} aria-label={`ამოღება: ${SHAPE[p]}`}
                      className="h-9 w-9 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200 disabled:opacity-30"
                    >−</button>
                    <div className="w-10 text-center text-2xl font-extrabold tabular-nums">{counts[p]}</div>
                    <button
                      onClick={() => change(p, 1)} disabled={counts[p] >= CAP[p]} aria-label={`დამატება: ${SHAPE[p]}`}
                      className="h-9 w-9 rounded-lg text-xl font-bold text-white hover:brightness-110 disabled:opacity-30"
                      style={{ background: t.edge }}
                    >+</button>
                  </div>
                </div>

                <div className={`flex min-h-[150px] flex-wrap content-start items-end gap-2 rounded-xl p-3 ${t.bg}`}>
                  {counts[p] === 0 && <span className="m-auto text-sm text-slate-400">ჯერ {LABEL[p].toLowerCase()} არ არის</span>}
                  {Array.from({ length: counts[p] }).map((_, i) => (
                    <Block key={i} place={p} onClick={() => change(p, -1)} />
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {up && (
                    <button
                      onClick={() => regroup(p)} disabled={counts[p] < 10 || counts[up] >= CAP[up]}
                      className="rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white hover:bg-teal-700 disabled:opacity-30"
                    >
                      გაცვალე 10 {LABEL[p].toLowerCase()} → 1 {SHAPE[up].toLowerCase()}
                    </button>
                  )}
                  {down && (
                    <button
                      onClick={() => breakApart(p)} disabled={counts[p] < 1 || counts[down] + 10 > CAP[down]}
                      className="rounded-lg bg-rose-100 px-3 py-1.5 font-semibold text-rose-800 hover:bg-rose-200 disabled:opacity-30"
                    >
                      დაშალე 1 {SHAPE[p].toLowerCase()} → 10 {SHAPE[down].toLowerCase()}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
