import { memo, useEffect, useRef } from 'react';
import { getShapes, type Pattern } from '../patterns';
import { render } from '../render';

interface Props {
  pattern: Pattern;
  gen: number;
  param: number;
  palette: (t: number) => string;
  active: boolean;
  onClick: () => void;
}

const S = 88;

function Thumb({ pattern, gen, param, palette, active, onClick }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = S * dpr;
    c.height = S * dpr;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shapes = getShapes(pattern, gen, param);
    render(ctx, S, S, shapes, shapes.length, palette, {
      pad: 6,
      lw: shapes.length > 3000 ? 0.6 : 1,
      labels: false,
    });
  }, [pattern, gen, param, palette]);

  const value = (() => {
    const shapes = getShapes(pattern, gen, param);
    return pattern.metric(gen, shapes);
  })();

  return (
    <button
      onClick={onClick}
      className={`group shrink-0 rounded-xl border p-1.5 text-left transition ${
        active
          ? 'border-emerald-400/80 bg-emerald-400/10 shadow-[0_0_0_1px_rgba(52,211,153,0.4)]'
          : 'border-white/10 bg-white/[0.03] hover:border-white/30'
      }`}
    >
      <canvas ref={ref} style={{ width: S, height: S }} className="block rounded-lg bg-slate-950/60" />
      <div className="mt-1 flex items-baseline justify-between px-0.5 text-[11px]">
        <span className={active ? 'font-semibold text-emerald-300' : 'text-slate-400'}>{gen}</span>
        <span className="font-mono text-slate-500">{value.toLocaleString()}</span>
      </div>
    </button>
  );
}

export default memo(Thumb);
