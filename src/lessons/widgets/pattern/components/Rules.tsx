import { fibs, getLSysString, type Pattern } from '../patterns';

function tokenClass(ch: string) {
  if (ch === 'F' || ch === 'G') return 'text-sky-300';
  if (ch === '+' || ch === '-') return 'text-violet-300';
  if (ch === '[' || ch === ']') return 'text-pink-400';
  return 'text-sky-300';
}

function Tokens({ s }: { s: string }) {
  return (
    <span className="break-all font-mono text-[13px] tracking-wide">
      {s.split('').map((ch, i) => (
        <span key={i} className={tokenClass(ch)}>
          {ch}
        </span>
      ))}
    </span>
  );
}

function Cell({ on }: { on: boolean }) {
  return <span className={`block h-4 w-4 rounded-[3px] border ${on ? 'border-sky-300 bg-sky-400' : 'border-slate-600 bg-slate-900'}`} />;
}

interface Props {
  pattern: Pattern;
  gen: number;
  param: number;
  onParam: (v: number) => void;
}

export default function Rules({ pattern, gen, param, onParam }: Props) {
  if (pattern.kind === 'lsys' && pattern.lsys) {
    const sys = pattern.lsys;
    const str = getLSysString(pattern, gen);
    const shown = str.length > 120 ? str.slice(0, 120) + '…' : str;
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-14 text-xs uppercase tracking-wider text-slate-500">აქსიომა</span>
          <Tokens s={sys.axiom} />
        </div>
        {Object.entries(sys.rules).map(([k, v]) => (
          <div key={k} className="flex items-start gap-2">
            <span className="w-14 shrink-0 text-xs uppercase tracking-wider text-slate-500">წესი</span>
            <div>
              <Tokens s={k} />
              <span className="mx-2 text-slate-500">→</span>
              <Tokens s={v} />
            </div>
          </div>
        ))}
        <div className="rounded-lg bg-slate-950/70 p-2.5">
          <div className="mb-1 flex justify-between text-[11px] text-slate-500">
            <span>სიმი {gen}-ე თაობაზე</span>
            <span className="font-mono">{str.length.toLocaleString()} symbols</span>
          </div>
          <Tokens s={shown} />
        </div>
        <p className="text-[11px] leading-relaxed text-slate-500">
          <span className="text-sky-300">F/G</span> წინ ხატვა · <span className="text-violet-300">+ −</span> მობრუნება ·{' '}
          <span className="text-pink-400">[ ]</span> პოზიციის შენახვა/აღდგენა · <span className="text-sky-300">X Y A B</span> ადგილსამკლავებია
        </p>
      </div>
    );
  }

  if (pattern.kind === 'ca') {
    return (
      <div className="space-y-3">
        <p className="text-xs text-slate-400">დააწკაპუნე ნიმუშზე შედეგის შესაცვლელად. წესის ნომერი = 8 შედეგი, წაკითხული როგორც ორობითი რიცხვი.</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4 xl:grid-cols-8">
          {[7, 6, 5, 4, 3, 2, 1, 0].map((v) => {
            const out = ((param >> v) & 1) === 1;
            return (
              <button
                key={v}
                onClick={() => onParam(param ^ (1 << v))}
                className="flex flex-col items-center gap-1 rounded-lg border border-white/10 bg-slate-950/60 p-1.5 transition hover:border-sky-400/60"
                title={`სამეზობლო ${v.toString(2).padStart(3, '0')} → ${out ? 1 : 0}`}
              >
                <span className="flex gap-0.5">
                  <Cell on={(v & 4) !== 0} />
                  <Cell on={(v & 2) !== 0} />
                  <Cell on={(v & 1) !== 0} />
                </span>
                <span className="text-[10px] leading-none text-slate-600">▼</span>
                <Cell on={out} />
              </button>
            );
          })}
        </div>
        <p className="font-mono text-xs text-slate-500">
          წესი {param} = {param.toString(2).padStart(8, '0')}₂
        </p>
      </div>
    );
  }

  if (pattern.kind === 'fib') {
    const f = fibs(Math.max(gen + 1, 4)).slice(0, gen);
    return (
      <div className="space-y-3">
        <p className="font-mono text-sm text-sky-300">F(n) = F(n−1) + F(n−2)</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {f.map((v, i) => (
            <span key={i} className="rounded-md bg-slate-950/70 px-2 py-1 font-mono text-xs text-slate-300">
              {v}
            </span>
          ))}
        </div>
        {f.length > 2 && (
          <p className="text-xs text-slate-400">
            {f[f.length - 1]} ÷ {f[f.length - 2]} ={' '}
            <span className="font-mono text-violet-300">{(f[f.length - 1] / f[f.length - 2]).toFixed(5)}</span>{' '}
            <span className="text-slate-500">→ φ ≈ 1.61803</span>
          </p>
        )}
      </div>
    );
  }

  if (pattern.kind === 'phyllo') {
    return (
      <div className="space-y-2 font-mono text-sm">
        <p className="text-sky-300">θᵢ = i × {param.toFixed(3)}°</p>
        <p className="text-sky-300">rᵢ = c · √i</p>
        <p className="font-sans text-xs text-slate-500">
          Try 137.3° or 137.64°: the spirals break apart into visible arms. Rational angles like 120° collapse to spokes.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 font-mono text-sm">
      <p className="text-sky-300">მარცხენა მხარე = s · cos {param}°</p>
      <p className="text-sky-300">მარჯვენა მხარე = s · sin {param}°</p>
      <p className="font-sans text-xs text-slate-500">
        Squares at level {gen}: 2^{gen + 1} − 1 = {(2 ** (gen + 1) - 1).toLocaleString()}. At 45° the tree is symmetric.
      </p>
    </div>
  );
}
