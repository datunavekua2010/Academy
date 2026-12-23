// Pattern engine: every pattern turns (generation, parameter) into a list of drawable shapes.

export type Shape =
  | { t: 'l'; x1: number; y1: number; x2: number; y2: number }
  | { t: 'c'; x: number; y: number; r: number }
  | { t: 'r'; x: number; y: number; w: number; h: number; fill: boolean }
  | { t: 'p'; pts: number[] }
  | { t: 'a'; x: number; y: number; r: number; a0: number; a1: number }
  | { t: 'x'; x: number; y: number; size: number; text: string };

export interface Param {
  label: string;
  min: number;
  max: number;
  step: number;
  def: number;
  unit?: string;
  presets?: number[];
}

export interface LSys {
  axiom: string;
  rules: Record<string, string>;
  angle: number;
  start: number; // initial heading in degrees (screen coords, -90 = up)
}

export type Kind = 'lsys' | 'ca' | 'fib' | 'phyllo' | 'pyth';

export interface Pattern {
  id: string;
  name: string;
  emoji: string;
  blurb: string;
  kind: Kind;
  min: number;
  max: number;
  def: number;
  genLabel: string;
  param?: Param;
  lsys?: LSys;
  metricLabel: string;
  build: (gen: number, param: number) => Shape[];
  metric: (gen: number, shapes: Shape[]) => number;
}

/* ---------------------------- L-systems ---------------------------- */

const strCache = new Map<string, string>();

function lsysString(id: string, sys: LSys, gen: number): string {
  const key = `${id}|${gen}`;
  const hit = strCache.get(key);
  if (hit !== undefined) return hit;
  let s: string;
  if (gen === 0) {
    s = sys.axiom;
  } else {
    const prev = lsysString(id, sys, gen - 1);
    const parts: string[] = [];
    for (let i = 0; i < prev.length; i++) {
      const ch = prev[i];
      parts.push(sys.rules[ch] ?? ch);
    }
    s = parts.join('');
  }
  strCache.set(key, s);
  return s;
}

function turtle(s: string, angleDeg: number, startDeg: number): Shape[] {
  const out: Shape[] = [];
  const a = (angleDeg * Math.PI) / 180;
  let hr = (startDeg * Math.PI) / 180;
  let x = 0;
  let y = 0;
  const stack: number[][] = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === 'F' || ch === 'G') {
      const nx = x + Math.cos(hr);
      const ny = y + Math.sin(hr);
      out.push({ t: 'l', x1: x, y1: y, x2: nx, y2: ny });
      x = nx;
      y = ny;
    } else if (ch === '+') hr += a;
    else if (ch === '-') hr -= a;
    else if (ch === '[') stack.push([x, y, hr]);
    else if (ch === ']') {
      const st = stack.pop();
      if (st) [x, y, hr] = st;
    }
  }
  return out;
}

export function getLSysString(p: Pattern, gen: number): string {
  return p.lsys ? lsysString(p.id, p.lsys, gen) : '';
}

function makeLSys(
  id: string,
  name: string,
  emoji: string,
  blurb: string,
  sys: LSys,
  max: number,
  def: number,
  paramRange: [number, number]
): Pattern {
  return {
    id,
    name,
    emoji,
    blurb,
    kind: 'lsys',
    min: 0,
    max,
    def,
    genLabel: 'გამეორება',
    lsys: sys,
    param: { label: 'ბრუნის კუთხე', min: paramRange[0], max: paramRange[1], step: 0.5, def: sys.angle, unit: '°' },
    metricLabel: 'ხაზის მონაკვეთები',
    build: (gen, angle) => turtle(lsysString(id, sys, gen), angle, sys.start),
    metric: (_g, shapes) => shapes.length,
  };
}

/* ---------------------------- Cellular automaton ---------------------------- */

const CA_MAX = 48;

function buildCA(gen: number, rule: number): Shape[] {
  const width = 2 * CA_MAX + 3;
  const mid = CA_MAX + 1;
  let row = new Uint8Array(width);
  row[mid] = 1;
  const out: Shape[] = [];
  for (let r = 0; r <= gen; r++) {
    for (let i = 0; i < width; i++) {
      if (row[i]) out.push({ t: 'r', x: i - mid, y: r, w: 1, h: 1, fill: true });
    }
    const next = new Uint8Array(width);
    for (let i = 1; i < width - 1; i++) {
      const v = (row[i - 1] << 2) | (row[i] << 1) | row[i + 1];
      next[i] = (rule >> v) & 1;
    }
    row = next;
  }
  return out;
}

/* ---------------------------- Fibonacci ---------------------------- */

export function fibs(n: number): number[] {
  const f = [1, 1];
  while (f.length < n) f.push(f[f.length - 1] + f[f.length - 2]);
  return f.slice(0, n);
}

function buildFib(gen: number): Shape[] {
  const out: Shape[] = [];
  const f = fibs(Math.max(gen, 2));
  let minx = 0;
  let miny = 0;
  let maxx = 0;
  let maxy = 0;
  const PI = Math.PI;
  for (let k = 0; k < gen; k++) {
    const s = f[k];
    let x = 0;
    let y = 0;
    let cx = 1;
    let cy = 0;
    let a0 = PI / 2;
    let a1 = PI;
    if (k > 0) {
      const d = (k - 1) % 4;
      if (d === 0) {
        x = maxx;
        y = miny;
        cx = x;
        cy = y;
        a0 = 0;
        a1 = PI / 2;
      } else if (d === 1) {
        x = minx;
        y = miny - s;
        cx = x;
        cy = y + s;
        a0 = -PI / 2;
        a1 = 0;
      } else if (d === 2) {
        x = minx - s;
        y = miny;
        cx = x + s;
        cy = y + s;
        a0 = PI;
        a1 = 1.5 * PI;
      } else {
        x = minx;
        y = maxy;
        cx = x + s;
        cy = y;
        a0 = PI / 2;
        a1 = PI;
      }
    }
    out.push({ t: 'r', x, y, w: s, h: s, fill: false });
    out.push({ t: 'x', x: x + s / 2, y: y + s / 2, size: Math.max(s * 0.32, 0.3), text: String(s) });
    out.push({ t: 'a', x: cx, y: cy, r: s, a0, a1 });
    if (k === 0) {
      minx = 0;
      miny = 0;
      maxx = 1;
      maxy = 1;
    } else {
      minx = Math.min(minx, x);
      miny = Math.min(miny, y);
      maxx = Math.max(maxx, x + s);
      maxy = Math.max(maxy, y + s);
    }
  }
  return out;
}

/* ---------------------------- Phyllotaxis ---------------------------- */

function buildPhyllo(gen: number, angleDeg: number): Shape[] {
  const n = gen * 20;
  const out: Shape[] = [];
  const a = (angleDeg * Math.PI) / 180;
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(i + 0.5);
    out.push({ t: 'c', x: Math.cos(i * a) * r, y: Math.sin(i * a) * r, r: 0.42 });
  }
  return out;
}

/* ---------------------------- Pythagoras tree ---------------------------- */

function buildPyth(gen: number, angleDeg: number): Shape[] {
  const out: Shape[] = [];
  const al = (angleDeg * Math.PI) / 180;
  const ca = Math.cos(al);
  const sa = Math.sin(al);
  let level: number[][] = [[-0.5, 0, 0.5, 0]];
  for (let d = 0; d <= gen; d++) {
    const next: number[][] = [];
    for (const [x1, y1, x2, y2] of level) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      // square built on the "up" side of the base
      const cx = x2 + dy;
      const cy = y2 - dx;
      const dX = x1 + dy;
      const dY = y1 - dx;
      out.push({ t: 'p', pts: [x1, y1, x2, y2, cx, cy, dX, dY] });
      if (d < gen) {
        const vx = cx - dX;
        const vy = cy - dY;
        const ex = dX + ca * (vx * ca + vy * sa);
        const ey = dY + ca * (-vx * sa + vy * ca);
        next.push([dX, dY, ex, ey]);
        next.push([ex, ey, cx, cy]);
      }
    }
    level = next;
  }
  return out;
}

/* ---------------------------- Registry ---------------------------- */

export const PATTERNS: Pattern[] = [
  makeLSys(
    'koch',
    'Koch Snowflake',
    '❄️',
    'Every straight edge sprouts a triangular bump. The perimeter grows by 4/3 each time.',
    { axiom: 'F++F++F', rules: { F: 'F-F++F-F' }, angle: 60, start: 0 },
    6,
    3,
    [20, 100]
  ),
  makeLSys(
    'sierpinski',
    'Sierpinski Arrowhead',
    '🔺',
    'Two mutually recursive rules trace the Sierpinski triangle in one continuous line.',
    { axiom: 'F', rules: { F: 'G-F-G', G: 'F+G+F' }, angle: 60, start: 0 },
    8,
    5,
    [20, 100]
  ),
  makeLSys(
    'dragon',
    'Dragon Curve',
    '🐉',
    'Fold a strip of paper in half again and again, then unfold it at right angles.',
    { axiom: 'FX', rules: { X: 'X+YF+', Y: '-FX-Y' }, angle: 90, start: 0 },
    14,
    10,
    [60, 120]
  ),
  makeLSys(
    'hilbert',
    'Hilbert Curve',
    '🧵',
    'A space-filling curve: each corner is replaced with a smaller rotated copy of the whole.',
    { axiom: 'A', rules: { A: '+BF-AFA-FB+', B: '-AF+BFB+FA-' }, angle: 90, start: 0 },
    6,
    4,
    [60, 120]
  ),
  makeLSys(
    'plant',
    'Fractal Plant',
    '🌿',
    'Branching grammar with a stack: [ saves the turtle position, ] returns to it.',
    { axiom: 'X', rules: { X: 'F+[[X]-X]-F[-FX]+X', F: 'FF' }, angle: 25, start: -90 },
    5,
    4,
    [10, 50]
  ),
  makeLSys(
    'bush',
    'Wild Bush',
    '🌳',
    'One rule, F → F[+F]F[-F]F, grows a bushy tree with fivefold branching.',
    { axiom: 'F', rules: { F: 'F[+F]F[-F]F' }, angle: 25.7, start: -90 },
    5,
    4,
    [10, 50]
  ),
  {
    id: 'ca',
    name: 'უჯრედული ავტომატი',
    emoji: '🧱',
    blurb: 'ყოველი ახალი რიგი გამოითვლება ზემოთ მდებარე სამი უჯრიდან. 256 შესაძლო წესი — სრულიად განსხვავებული სამყაროები.',
    kind: 'ca',
    min: 0,
    max: CA_MAX,
    def: 32,
    genLabel: 'რიგი',
    param: { label: 'ვოლფრამის წესი', min: 0, max: 255, step: 1, def: 90, presets: [30, 90, 110, 18, 126, 150, 54, 105] },
    metricLabel: 'ცოცხალი უჯრები',
    build: (g, rule) => buildCA(g, rule),
    metric: (_g, shapes) => shapes.length,
  },
  {
    id: 'fib',
    name: 'ფიბონაჩის სპირალი',
    emoji: '🐚',
    blurb: 'დაამატე კვადრატი, რომლის გვერდი ბოლო ორის ჯამია. ჩნდება ოქროს სპირალი.',
    kind: 'fib',
    min: 1,
    max: 14,
    def: 9,
    genLabel: 'კვადრატები',
    metricLabel: 'ბოლო ფიბონაჩის რიცხვი',
    build: (g) => buildFib(g),
    metric: (g) => fibs(Math.max(g, 2))[g - 1],
  },
  {
    id: 'phyllo',
    name: 'მზესუმზირის თესლები',
    emoji: '🌻',
    blurb: 'თესლი i ზის i·θ კუთხეზე და √i რადიუსზე. ოქროს კუთხისას (137.5°) თესლები იდეალურად ლაგდება.',
    kind: 'phyllo',
    min: 1,
    max: 60,
    def: 25,
    genLabel: '×20 თესლი',
    param: { label: 'დაშორების კუთხე', min: 90, max: 180, step: 0.01, def: 137.508, unit: '°', presets: [137.508, 137.3, 137.64, 120, 144, 90.5] },
    metricLabel: 'თესლები',
    build: (g, a) => buildPhyllo(g, a),
    metric: (_g, shapes) => shapes.length,
  },
  {
    id: 'pyth',
    name: 'პითაგორას ხე',
    emoji: '📐',
    blurb: 'ყოველი კვადრატი ატარებს მართკუთხა სამკუთხედს, რომლის ორი მხარეც შემდეგი ორი კვადრატის საფუძველი ხდება.',
    kind: 'pyth',
    min: 0,
    max: 11,
    def: 8,
    genLabel: 'დონე',
    param: { label: 'ტოტის კუთხე', min: 15, max: 75, step: 0.5, def: 40, unit: '°' },
    metricLabel: 'კვადრატები',
    build: (g, a) => buildPyth(g, a),
    metric: (_g, shapes) => shapes.length,
  },
];

/* ---------------------------- Shape cache ---------------------------- */

const shapeCache = new Map<string, Shape[]>();

export function getShapes(p: Pattern, gen: number, param: number): Shape[] {
  const key = `${p.id}|${param}|${gen}`;
  let s = shapeCache.get(key);
  if (!s) {
    if (shapeCache.size > 300) shapeCache.clear();
    s = p.build(gen, param);
    shapeCache.set(key, s);
  }
  return s;
}

/* ---------------------------- Palettes ---------------------------- */

export interface Palette {
  id: string;
  name: string;
  fn: (t: number) => string;
}

export const PALETTES: Palette[] = [
  { id: 'aurora', name: 'ავრორა', fn: (t) => `hsl(${Math.round(150 + t * 140)}, 85%, 62%)` },
  { id: 'sunset', name: 'მზის ჩასვლა', fn: (t) => `hsl(${Math.round((350 + t * 70) % 360)}, 90%, ${Math.round(58 + t * 8)}%)` },
  { id: 'ocean', name: 'ოკეანე', fn: (t) => `hsl(${Math.round(185 + t * 70)}, 85%, ${Math.round(55 + t * 12)}%)` },
  { id: 'rainbow', name: 'ცისარტყელა', fn: (t) => `hsl(${Math.round(t * 330)}, 85%, 62%)` },
  { id: 'mono', name: 'მონო', fn: (t) => `hsl(220, 15%, ${Math.round(38 + t * 55)}%)` },
];
