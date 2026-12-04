/**
 * Interactions — questions answered by *doing* something to a picture.
 *
 * A spec is plain data (it is regenerated from the question id, never stored),
 * and every spec ends in one canonical **answer string** that the engine compares
 * exactly, like a chosen option. So nothing here is free-hand: a tap, a count, a
 * position, a set — always something that can be checked.
 *
 * | kind     | what the student does                         | answer string          |
 * |----------|-----------------------------------------------|------------------------|
 * | line     | taps a tick on a number line / ruler / scale  | the number             |
 * | chart    | taps a number on a hundred chart              | the number             |
 * | pick     | taps one (or every) fitting item in a row     | 1-based positions, joined by `,` |
 * | clock    | sets both clock hands                         | `h:mm` (h = 1…12)      |
 * | fill     | fills / empties cells, parts or segments      | how many are filled    |
 * | build    | builds a number from tens and ones            | `N` or `tens,ones`     |
 * | purse    | picks coins out of a tray                     | total, or `total/count`|
 * | bins     | sorts items into bins                         | bin index (0-based) per item, joined by `,` |
 * | counters | sets a count per label (bar chart, tally)     | counts joined by `,`   |
 * | sequence | continues a pattern from a palette            | icon keys joined by `,`|
 * | cells    | completes a mirror image                      | right half, rows `/` (`#` filled, `.` empty) |
 * | slots    | sets signs in an expression                   | symbols joined by `,`  |
 * | array    | builds a rectangle of squares (rows × columns) | `count`, `perimeter` or `rows,cols` |
 * | angle    | opens an angle to a size in degrees           | the degrees            |
 * | place    | sets one digit per place (ones, tens, …)      | the number             |
 * | tiles    | puts digit/number cards into slots            | cards joined by `joiner`|
 * | plane    | taps lattice point(s) on a coordinate plane    | `x,y` (several: sorted, joined by `;`) |
 */
export type InteractionSpec =
  | {kind:'statistics-data'; datasets:number[][]; mode:'range'|'compare'}
  | {kind:'frequency-builder'; data:number[]; categories:number[]; target:number}
  | {kind:'statistics-plot'; points:Array<[number,number]>; mode:'line'|'scatter'|'perfect'; answer:string; ymax:number}
  | {kind:'sample-builder'; labels:string[]}
  | {kind:'probability-bag'; counts:number[]}
  | {kind:'dice-experiment'; rolls:number[]}
  | {kind:'probability-tree'}
  | {kind:'route-distance'; east:number; north:number; distance:number}
  | {kind:'rectangle-perimeter'; length:number; width:number; max:number}
  | {kind:'prism-builder'; length:number; width:number; height:number; max:number}
  | {kind:'unit-converter'; amount:number}
  | {kind:'right-triangle-tool'; mode:'legs'|'hypotenuse-leg'; leg:number; other:number; hypotenuse:number; max:number}
  | {kind:'pythagorean-checker'; sides:[number,number,number]}
  | {kind:'symmetry-lines'; shape:'square'|'rectangle'; width:number; height:number; mode:'one'|'all'}
  | {kind:'hexagon-symmetry'; side:number}
  | {kind:'shape-scale'; shape:'triangle'|'rectangle'|'segment'; dimensions:number[]; target:number; require:'none'|'sides'|'area'|'ratio'}
  | {kind:'triangle-angle-builder'; base:number; leftAngle:number; rightAngle:number; apexAngle:number; tolerance:number}
  | {kind:'sas-congruence'; first:number; second:number; angle:number}
  | {kind:'corresponding-side'; scale:number}
  | {kind:'sss-congruence'; scale:number}
  | {kind:'isosceles-angle-builder'; vertexAngle:number}
  | {kind:'triangle-exterior-select'; left:number; apex:number}
  | {kind:'triangle-angle-labels'; left:number; apex:number; choices:number[]}
  | {kind:'triangle-builder'; base:number; left:number; right:number; tolerance:number; angle?:number; angleTolerance?:number}
  | {kind:'circle-measure'; radius:number; adjustable:boolean; mode:'area'|'circumference'}
  | {kind:'area-builder'; shape:'triangle'|'parallelogram'; base:number; height:number}
  | {kind:'triangle-exterior'; left:number; apex:number}
  | { kind:'geometry-measure'; shape:'rectangle'|'triangle'|'parallelogram'|'pentagon'; dimensions:number[]; unit:string; label:string }
  | { kind:'rectangle-builder'; max:number }
  | { kind:'regular-polygon'; sides:number; mode:'interior'|'exterior'|'sum-and-interior' }
  | { kind:'angle-cross'; mode:'select-opposite'|'label'; top:number }
  | { kind:'geometry-angle'; mode:'measure'|'construct'|'pair'; target:number; fixed?:number; tolerance:number }
  | { kind:'plot-distance'; points:Array<{x:number;y:number;label:string}>; xmin:number; xmax:number; ymin:number; ymax:number }
  | { kind:'plot-then-point'; xmin:number; xmax:number; ymin:number; ymax:number }
  | { kind:'system-solver'; equations:Array<[number,number,number]>; labels:[string,string] }
  | { kind:'graph-system'; lines:Array<{m:number;b:number}>; intersection:[number,number]; xmin:number; xmax:number; ymin:number; ymax:number }
  | { kind:'balance-system'; equations:string[]; operations:Array<{value:string;label:string}>; correctOperation:string }
  | { kind:'equation-system'; labels:string[] }
  | { kind:'plot-judgment'; count:number; xmin:number; xmax:number; ymin:number; ymax:number }
  | { kind:'label-plane'; labels:string[]; xmin:number; xmax:number; ymin:number; ymax:number; source?:Array<{x:number;y:number;label:string}> }
  | { kind:'order-cards'; items:string[]; finalPair?:boolean }
  | { kind:'slope-triangle'; x1:number; y1:number; x2:number; y2:number; min:number; max:number }
  | { kind:'graph-match'; lines:Array<{m:number;b:number}>; equations:string[] }
  | { kind:'math-fields'; fields:Array<{label:string;type:'number'|'equation'|'choice';options?:Array<{label:string;value:string}>}> }
  | { kind:'set-fields'; labels:string[] }
  | { kind:'judgment-number'; question:string }
  | { kind: 'function-machine'; input: number; multiplier?: number; addend: number; power?: 1 | 2 }
  | { kind: 'function-table'; rows: string[][]; blanks: Array<{row:number;col:number}> }
  | { kind: 'linear-slider'; min:number; max:number; targetSlope:number; targetIntercept:number; fixedIntercept?:boolean; fixedSlope?:boolean; referenceLine?:{slope:number;intercept:number}; interceptNotEqual?:number }
  | {
      kind: 'line';
      min: number;
      max: number;
      step?: number;
      /** Label every n-th tick (default: every tick when ≤ 21, else a sensible gap). */
      labelEvery?: number;
      style?: 'line' | 'ruler' | 'thermo';
      /** A fixed starting dot („დაიწყე აქედან“). */
      start?: number;
      /** Ruler: the object drawn from 0 to this length. Thermometer: the mercury level. */
      bar?: number;
      barIcon?: string;
      /** Suffix shown in the tapped reading, e.g. „სმ“ or „°C“. */
      unit?: string;
      /**
       * Label the ticks as fractions (`k/den`) or decimals (`k/den` as 0,k) — the
       * ticks are still the whole numbers min…max and the answer is the tapped k.
       */
      format?: 'frac' | 'dec';
      den?: number;
    }
  | {
      kind: 'chart';
      from: number;
      to: number;
      cols: number;
      /** Column headings (a calendar's weekdays). */
      heads?: string[];
      /** The first number sits in this column (0-based) — a month that starts midweek. */
      offset?: number;
    }
  | {
      kind: 'pick';
      items: Array<{ icon?: string; label?: string }>;
      /** `one`: tap one item; `many`: tap every item that fits. */
      mode: 'one' | 'many';
    }
  | { kind: 'clock'; minuteStep?: number }
  | {
      kind: 'fill';
      shape: 'frame10' | 'frame20' | 'row' | 'grid' | 'bar' | 'circle';
      total: number;
      cols?: number;
      /** How many cells are on at the start (they are the first ones). */
      start?: number;
      /** How many of those cannot be switched off. */
      locked?: number;
      /** What a filled cell looks like: an icon key, or shaded colour when omitted. */
      icon?: string;
      /**
       * What is reported: every cell that is on (`all`), only those beyond the
       * locked ones (`extra`), or the cells switched off (`off`).
       */
      output?: 'all' | 'extra' | 'off';
      /** Spoken noun for the counter, „ცალი“ by default. */
      noun?: string;
    }
  | { kind: 'build'; startTens: number; startOnes: number; output: 'number' | 'pair'; maxTens?: number }
  | { kind: 'purse'; coins: number[]; output: 'total' | 'totalCount' }
  | { kind: 'bins'; items: Array<{ label?: string; icon?: string }>; bins: string[] }
  | {
      kind: 'counters';
      style: 'bars' | 'tally' | 'icons';
      labels: string[];
      icon: string;
      max: number;
      start?: number[];
      /** Each icon stands for this many (pictograms). */
      per?: number;
    }
  | { kind: 'sequence'; shown: string[]; palette: string[]; length: number }
  | { kind: 'cells'; rows: string[] }
  | { kind: 'slots'; tokens: string[]; options: string[] }
  | { kind: 'table-cell'; rows: string[][]; cards: string[] }
  | {
      kind: 'array';
      maxRows: number;
      maxCols: number;
      startRows?: number;
      startCols?: number;
      /** One side given: the student sets only the other. */
      fixedRows?: number;
      fixedCols?: number;
      output: 'count' | 'perimeter' | 'dims';
      /** What one square is called in the readout, e.g. „სმ²“. */
      unit?: string;
    }
  | { kind: 'angle'; max?: number; step?: number; start?: number }
  | {
      kind: 'place';
      /** Digits before the decimal comma. */
      digits: number;
      /** Digits after the decimal comma (tenths, hundredths, …). */
      decimals?: number;
      start?: number;
    }
  | {
      kind: 'plane';
      xmin: number;
      xmax: number;
      ymin: number;
      ymax: number;
      /** Pixels per unit (default 30). */
      cell?: number;
      /** Points already on the plane (labelled, not tappable targets). */
      points?: Array<{ x: number; y: number; label?: string }>;
      segments?: Array<[[number, number], [number, number]]>;
      dashed?: Array<[[number, number], [number, number]]>;
      polygon?: Array<[number, number]>;
      /** `many`: tap this many points; the answer is them sorted, `x,y;x,y`. */
      count?: number;
      /** Any two distinct grid points on this line are valid. */
      lineAnswer?: {slope:number;intercept:number;tolerance?:number};
    }
  | {
      kind: 'tiles';
      cards: string[];
      /** Around the slots: `?` marks a slot, anything else is fixed text. Default: all slots in a row. */
      frame?: string[];
      slots?: number;
      joiner?: string;
    };
