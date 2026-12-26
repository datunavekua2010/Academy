import { useEffect, useRef, useState } from 'react';
import type { Shape } from '../patterns';
import { render } from '../render';

interface Props {
  shapes: Shape[];
  palette: (t: number) => string;
  animate: boolean;
  duration: number;
}

function lineWidthFor(n: number) {
  if (n > 20000) return 0.8;
  if (n > 5000) return 1.1;
  if (n > 1000) return 1.6;
  return 2.2;
}

export default function GrowCanvas({ shapes, palette, animate, duration }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 600, h: 500 });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    setSize({ w: el.clientWidth, h: el.clientHeight });
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(1, Math.floor(size.w * dpr));
    c.height = Math.max(1, Math.floor(size.h * dpr));
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const opts = { pad: 36, lw: lineWidthFor(shapes.length), labels: true };
    const draw = (count: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render(ctx, size.w, size.h, shapes, count, palette, opts);
    };
    if (!animate || shapes.length < 2) {
      draw(shapes.length);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 2.2);
      draw(Math.ceil(eased * shapes.length));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shapes, palette, size, animate, duration]);

  return (
    <div ref={wrap} className="h-full w-full">
      <canvas ref={canvas} style={{ width: size.w, height: size.h }} className="block" />
    </div>
  );
}
