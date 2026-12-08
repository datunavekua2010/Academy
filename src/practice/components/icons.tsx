import type { ReactNode } from 'react';

/**
 * Inline vector icons for the practice area.
 *
 * Topic artwork used to be an emoji character. Emoji coverage differs between
 * devices, and wherever no emoji font is installed the glyph paints as an empty
 * box (tofu), so the icons are drawn here as SVG instead — the same approach the
 * grade-selection screen uses for its illustrations.
 */

type GlyphName =
  | 'play'
  | 'replay'
  | 'continue'
  | 'arrow'
  | 'pin'
  | 'check'
  | 'search'
  | 'reset'
  | 'spark'
  | 'list'
  | 'clock'
  | 'half'
  | 'target'
  | 'star'
  | 'numbers'
  | 'plus'
  | 'minus'
  | 'times'
  | 'divide'
  | 'equals'
  | 'scales'
  | 'fraction'
  | 'shapes'
  | 'ruler'
  | 'chart'
  | 'coin'
  | 'dice'
  | 'blocks'
  | 'steps'
  | 'speed'
  | 'compass'
  | 'puzzle'
  | 'cycle'
  | 'question'
  | 'hand'
  | 'logic';

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const FILLED = { fill: 'currentColor', stroke: 'none' } as const;

const GLYPHS: Record<GlyphName, ReactNode> = {
  play: <path d="M8.5 5.4 18 12l-9.5 6.6z" {...FILLED} />,
  replay: <><path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M18.6 3.4V8H14" /></>,
  continue: <><circle cx="12" cy="12" r="8.4" /><path d="M8.6 12h6.4M12.6 8.8 15.8 12l-3.2 3.2" /></>,
  arrow: <><path d="M5 12h13" /><path d="m13.4 7.4 4.6 4.6-4.6 4.6" /></>,
  pin: <><path d="M12 20.5s6-5.2 6-9.9a6 6 0 1 0-12 0c0 4.7 6 9.9 6 9.9z" /><circle cx="12" cy="10.4" r="2.2" /></>,
  check: <path d="m5 12.6 4.6 4.4L19 7.2" />,
  search: <><circle cx="11" cy="11" r="6.4" /><path d="m15.8 15.8 4 4" /></>,
  reset: <><path d="M4.4 12a7.8 7.8 0 1 0 2.3-5.5" /><path d="M4 4.6v4.4h4.4" /></>,
  spark: <path d="M12 3.6 13.7 9.4 19.6 11l-5.9 1.7L12 18.5l-1.7-5.8L4.4 11l5.9-1.6z" />,
  list: <><rect x="4" y="5" width="4" height="4" rx="1.2" /><rect x="11" y="5" width="9" height="4" rx="1.6" /><rect x="4" y="14" width="4" height="4" rx="1.2" /><rect x="11" y="14" width="9" height="4" rx="1.6" /></>,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 7.4V12l3.2 2" /></>,
  half: <><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" {...FILLED} /></>,
  target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.9" /><circle cx="12" cy="12" r="1.2" {...FILLED} /></>,
  star: <path d="m12 4.2 2.4 5.1 5.6.7-4.1 3.9 1 5.6L12 16.9 7.1 19.5l1-5.6L4 10l5.6-.7z" />,
  numbers: <><path d="M9.6 4.6 7.4 19.4M16.6 4.6l-2.2 14.8M5.2 9.4h13.6M4.8 14.6h13.6" /></>,
  plus: <path d="M12 5.6v12.8M5.6 12h12.8" />,
  minus: <path d="M5.6 12h12.8" />,
  times: <path d="m6.6 6.6 10.8 10.8M17.4 6.6 6.6 17.4" />,
  divide: <><path d="M5.6 12h12.8" /><circle cx="12" cy="7.2" r="1.4" {...FILLED} /><circle cx="12" cy="16.8" r="1.4" {...FILLED} /></>,
  equals: <path d="M5.6 9.4h12.8M5.6 14.6h12.8" />,
  scales: <><path d="M12 5v14" /><path d="M5 8.4h14" /><path d="M5 8.4 2.6 14.2h4.8z" /><path d="M19 8.4l-2.4 5.8h4.8z" /><path d="M8.6 19h6.8" /></>,
  fraction: <><circle cx="12" cy="12" r="8" /><path d="M12 12V4a8 8 0 0 1 6.9 12z" {...FILLED} /></>,
  shapes: <><path d="M8.2 4.4 3.6 12.4h9.2z" /><rect x="13" y="13" width="7.4" height="7.4" rx="2" /></>,
  ruler: <><path d="m4.6 15.2 9.8-9.8 4.4 4.4-9.8 9.8z" /><path d="m8.4 11.4 2 2M11.4 8.4l2 2M5.6 17.2l1.4 1.4" /></>,
  chart: <><path d="M4 19.4h16" /><path d="M7 19.4v-5.6M11.6 19.4V8.6M16.2 19.4v-3.4M20 19.4V6.2" /></>,
  coin: <><circle cx="12" cy="12" r="8" /><path d="M12 7.6v8.8M9.4 10.2h4.2a1.9 1.9 0 0 1 0 3.8H9.4" /></>,
  dice: <><rect x="4.4" y="4.4" width="15.2" height="15.2" rx="4" /><circle cx="9" cy="9" r="1.3" {...FILLED} /><circle cx="15" cy="15" r="1.3" {...FILLED} /><circle cx="12" cy="12" r="1.3" {...FILLED} /></>,
  blocks: <><rect x="4.4" y="13" width="15.2" height="6.6" rx="2" /><rect x="7.6" y="5.6" width="8.8" height="6" rx="2" /></>,
  steps: <><path d="M4 19.4h4.4v-4.4H13v-4.4h4.4V6.2H21" /><path d="M4 19.4v-2.2" /></>,
  speed: <><path d="M4 17a8 8 0 1 1 16 0" /><path d="M12 17 16 10.6" /><circle cx="12" cy="17" r="1.5" {...FILLED} /></>,
  compass: <><circle cx="12" cy="12" r="8" /><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8z" {...FILLED} /></>,
  puzzle: <><path d="M10 4.6h4v2.6a2 2 0 1 0 4 0V4.6h1.4v5h-2.4a2 2 0 1 0 0 4h2.4v5.8h-5.8v-2.4a2 2 0 1 0-4 0v2.4H4.2v-5.8h2.4a2 2 0 1 0 0-4H4.2v-5H10z" /></>,
  cycle: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M18.4 3.6V8H14" /><path d="M8.6 12h6.8M12.8 9.2 15.6 12l-2.8 2.8" /></>,
  question: <><circle cx="12" cy="12" r="8" /><path d="M9.6 9.8a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.9.7-.9 1.3v.3" /><circle cx="12" cy="16.6" r="1.1" {...FILLED} /></>,
  hand: <><path d="M8.4 12.6V7.4a1.5 1.5 0 0 1 3 0v4.2" /><path d="M11.4 11.6V6.4a1.5 1.5 0 0 1 3 0v5.2" /><path d="M14.4 11.8V7.6a1.5 1.5 0 0 1 3 0v7.2a5.6 5.6 0 0 1-5.6 5.6h-.9a5 5 0 0 1-3.8-1.8l-3-3.6a1.6 1.6 0 0 1 2.4-2.1l1.9 1.9" /></>,
  logic: <><rect x="4.6" y="4.6" width="6" height="6" rx="1.8" /><rect x="13.4" y="4.6" width="6" height="6" rx="1.8" /><rect x="4.6" y="13.4" width="6" height="6" rx="1.8" /><circle cx="16.4" cy="16.4" r="3" /></>,
};

/** Emoji → glyph. Anything unmapped falls back to a spark. */
const FROM_EMOJI: Record<string, GlyphName> = {
  '🧭': 'compass', '🗺️': 'compass', '📍': 'pin', '🧷': 'pin',
  '🔢': 'numbers', '🔟': 'numbers', '💯': 'target', '％': 'equals', '√': 'equals', '🟰': 'equals',
  '⌨️': 'numbers', '🔤': 'numbers',
  '➕': 'plus', '➕➖': 'plus', '➖': 'minus', '✖️': 'times', '➗': 'divide', '✳️': 'times',
  '⚖️': 'scales', '⏰': 'clock', '⏱️': 'speed', '🕐': 'clock', '📅': 'clock',
  '🪙': 'coin', '💰': 'coin', '💵': 'coin',
  '📊': 'chart', '📈': 'chart', '📉': 'chart',
  '📐': 'ruler', '📏': 'ruler',
  '🔷': 'shapes', '🔺': 'shapes', '🔶': 'shapes', '⬛': 'shapes', '⭕': 'shapes',
  '🍕': 'fraction', '🍰': 'fraction', '🧁': 'fraction', '🥧': 'fraction',
  '🧩': 'puzzle', '🧠': 'logic', '❓': 'question', '❔': 'question',
  '🔁': 'cycle', '🔄': 'cycle', '🔀': 'cycle', '🪃': 'replay',
  '🎯': 'target', '🎲': 'dice', '📦': 'blocks', '🧱': 'blocks', '🧊': 'blocks', '🧺': 'blocks',
  '🪜': 'steps', '🚗': 'speed', '🖐️': 'hand', '🧮': 'numbers', '🎓': 'star', '✦': 'spark',
};

function Svg({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...STROKE}>
      {GLYPHS[name]}
    </svg>
  );
}

/** Small icon for buttons and chips. Decorative — never part of the label. */
export function Icon({ name, className = '' }: { name: GlyphName; className?: string }) {
  return <Svg name={name} className={`icon${className ? ` ${className}` : ''}`} />;
}

/**
 * The artwork for a curriculum topic. `tone` paints the tile with the same
 * palette the rest of the topic UI uses.
 */
export function TopicIcon({ emoji, tone, small = false }: { emoji: string; tone?: string; small?: boolean }) {
  const key = FROM_EMOJI[emoji.trim()] ?? 'spark';
  return (
    <span
      className={`topic-icon${small ? ' is-small' : ''}${tone ? ` tone-${tone}` : ''}`}
      aria-hidden="true"
    >
      <Svg name={key} />
    </span>
  );
}
