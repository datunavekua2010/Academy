import type { VisualSpec } from '../types';

type Spec = Extract<VisualSpec, { type: 'foundation-compare' }>;

/** Shared reference lines make the comparison meaningful; sizes are never used as answer text. */
export function FoundationComparison({ spec }: { spec: Spec }) {
  const { mode, a, b } = spec;
  const max = Math.max(a, b, 1);
  if (mode === 'weight') {
    const leftY = a > b ? 72 : a < b ? 42 : 57;
    const rightY = a > b ? 42 : a < b ? 72 : 57;
    return <figure className="foundation-compare"><svg viewBox="0 0 300 150" role="img" aria-label={`სასწორი: პირველი თარო ${leftY > rightY ? 'უფრო დაბლაა' : leftY < rightY ? 'უფრო მაღლაა' : 'იმავე სიმაღლეზეა'}, ვიდრე მეორე.`}>
      <line x1="55" y1={leftY} x2="245" y2={rightY} stroke="#365e4b" strokeWidth="5" />
      <line x1="150" y1="55" x2="150" y2="128" stroke="#365e4b" strokeWidth="5" />
      <line x1="125" y1="128" x2="175" y2="128" stroke="#365e4b" strokeWidth="5" />
      {[{ x: 55, y: leftY, label: 'ა' }, { x: 245, y: rightY, label: 'ბ' }].map(({ x, y, label }) => <g key={label}>
        <line x1={x} y1={y} x2={x} y2={y + 25} stroke="#365e4b" strokeWidth="3" />
        <path d={`M ${x - 28} ${y + 25} h 56 l -8 12 h -40 z`} fill="#a9d9b6" stroke="#365e4b" strokeWidth="2" />
        <text x={x} y={y + 60} textAnchor="middle" fontSize="18">{label}</text>
      </g>)}
    </svg><figcaption>პირველი მხარე — ა; მეორე მხარე — ბ.</figcaption></figure>;
  }
  if (mode === 'height') return <figure className="foundation-compare"><svg viewBox="0 0 300 150" role="img" aria-label={`ორი კოშკი ერთ იატაკზე: ა ${a} ერთეული სიმაღლისაა, ბ ${b} ერთეული სიმაღლისაა.`}>
    <line x1="20" y1="120" x2="280" y2="120" stroke="#365e4b" strokeWidth="3" />
    <rect x="70" y={120 - 90 * a / max} width="50" height={90 * a / max} fill="#85c6ef" stroke="#365e4b" strokeWidth="2" />
    <rect x="180" y={120 - 90 * b / max} width="50" height={90 * b / max} fill="#f8c683" stroke="#365e4b" strokeWidth="2" />
    <text x="95" y="143" textAnchor="middle">ა</text><text x="205" y="143" textAnchor="middle">ბ</text>
  </svg><figcaption>კოშკები ერთ იატაკზე დგას.</figcaption></figure>;
  return <figure className="foundation-compare"><svg viewBox="0 0 300 150" role="img" aria-label={`ორი ლენტი საერთო დასაწყისიდან: ა ${a} ერთეული სიგანისაა, ბ ${b} ერთეული სიგანისაა.`}>
    <line x1="45" y1="15" x2="45" y2="140" stroke="#365e4b" strokeWidth="3" />
    <rect x="45" y="25" width={190 * a / max} height="32" fill="#85c6ef" stroke="#365e4b" strokeWidth="2" />
    <rect x="45" y="90" width={190 * b / max} height="32" fill="#f8c683" stroke="#365e4b" strokeWidth="2" />
    <text x="20" y="48" textAnchor="middle">ა</text><text x="20" y="113" textAnchor="middle">ბ</text>
  </svg><figcaption>ლენტები საერთო ხაზიდან იწყება.</figcaption></figure>;
}
