import type { Shape } from './patterns';

interface Bounds {
  minx: number;
  miny: number;
  maxx: number;
  maxy: number;
}

const boundsCache = new WeakMap<Shape[], Bounds | null>();

function computeBounds(shapes: Shape[]): Bounds | null {
  let minx = Infinity;
  let miny = Infinity;
  let maxx = -Infinity;
  let maxy = -Infinity;
  const add = (x: number, y: number) => {
    if (x < minx) minx = x;
    if (x > maxx) maxx = x;
    if (y < miny) miny = y;
    if (y > maxy) maxy = y;
  };
  for (const s of shapes) {
    switch (s.t) {
      case 'l':
        add(s.x1, s.y1);
        add(s.x2, s.y2);
        break;
      case 'c':
        add(s.x - s.r, s.y - s.r);
        add(s.x + s.r, s.y + s.r);
        break;
      case 'r':
        add(s.x, s.y);
        add(s.x + s.w, s.y + s.h);
        break;
      case 'p':
        for (let i = 0; i < s.pts.length; i += 2) add(s.pts[i], s.pts[i + 1]);
        break;
      default:
        break;
    }
  }
  if (!isFinite(minx)) return null;
  return { minx, miny, maxx, maxy };
}

function getBounds(shapes: Shape[]): Bounds | null {
  if (!boundsCache.has(shapes)) boundsCache.set(shapes, computeBounds(shapes));
  return boundsCache.get(shapes) ?? null;
}

export interface RenderOpts {
  pad: number;
  lw: number;
  labels: boolean;
}

const BUCKETS = 56;

export function render(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  shapes: Shape[],
  count: number,
  palette: (t: number) => string,
  opts: RenderOpts
) {
  ctx.clearRect(0, 0, W, H);
  const b = getBounds(shapes);
  if (!b || shapes.length === 0) return;
  const bw = Math.max(b.maxx - b.minx, 1e-6);
  const bh = Math.max(b.maxy - b.miny, 1e-6);
  const sc = Math.min((W - 2 * opts.pad) / bw, (H - 2 * opts.pad) / bh);
  const ox = (W - bw * sc) / 2 - b.minx * sc;
  const oy = (H - bh * sc) / 2 - b.miny * sc;
  const X = (x: number) => x * sc + ox;
  const Y = (y: number) => y * sc + oy;

  const total = shapes.length;
  const n = Math.min(count, total);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let curKey = '';
  let curMode = '';
  const flush = () => {
    if (!curMode) return;
    if (curMode === 'c' || curMode === 'rf' || curMode === 'p') ctx.fill();
    else ctx.stroke();
    curMode = '';
    curKey = '';
  };

  for (let i = 0; i < n; i++) {
    const s = shapes[i];
    if (s.t === 'x') {
      flush();
      if (opts.labels) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = `600 ${Math.max(s.size * sc, 6)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.text, X(s.x), Y(s.y));
      }
      continue;
    }
    const mode = s.t === 'r' ? (s.fill ? 'rf' : 'rs') : s.t;
    const bucket = Math.min(BUCKETS - 1, Math.floor((i / Math.max(total - 1, 1)) * BUCKETS));
    const key = `${mode}${bucket}`;
    if (key !== curKey) {
      flush();
      const col = palette(bucket / (BUCKETS - 1));
      ctx.beginPath();
      if (mode === 'l') {
        ctx.strokeStyle = col;
        ctx.lineWidth = opts.lw;
      } else if (mode === 'a') {
        ctx.strokeStyle = col;
        ctx.lineWidth = opts.lw * 2.4;
      } else if (mode === 'rs') {
        ctx.strokeStyle = 'rgba(148,163,184,0.45)';
        ctx.lineWidth = Math.max(opts.lw * 0.7, 0.6);
      } else {
        ctx.fillStyle = col;
      }
      curKey = key;
      curMode = mode;
    }
    switch (s.t) {
      case 'l':
        ctx.moveTo(X(s.x1), Y(s.y1));
        ctx.lineTo(X(s.x2), Y(s.y2));
        break;
      case 'c':
        ctx.moveTo(X(s.x) + s.r * sc, Y(s.y));
        ctx.arc(X(s.x), Y(s.y), s.r * sc, 0, Math.PI * 2);
        break;
      case 'r':
        if (s.fill) ctx.rect(X(s.x), Y(s.y), s.w * sc + 0.6, s.h * sc + 0.6);
        else ctx.rect(X(s.x), Y(s.y), s.w * sc, s.h * sc);
        break;
      case 'p':
        ctx.moveTo(X(s.pts[0]), Y(s.pts[1]));
        for (let k = 2; k < s.pts.length; k += 2) ctx.lineTo(X(s.pts[k]), Y(s.pts[k + 1]));
        ctx.closePath();
        break;
      case 'a':
        ctx.moveTo(X(s.x + Math.cos(s.a0) * s.r), Y(s.y + Math.sin(s.a0) * s.r));
        ctx.arc(X(s.x), Y(s.y), s.r * sc, s.a0, s.a1);
        break;
      default:
        break;
    }
  }
  flush();
}
