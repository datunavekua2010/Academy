/**
 * Builds one animated SVG demonstration for every Grade 8 lesson.
 * Run: node scripts/generate-grade8-visuals.mjs
 * Output: public/lessons/g8/<lessonId>.svg (16 units x 5 lessons).
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const C = {
  teal: '#077a94', dark: '#056478', deep: '#04505f', soft: '#e6f4f7', line: '#b3dbe6',
  ink: '#0f2a33', sun: '#f5b50a', rose: '#d0314f', violet: '#5b4bd6',
  green: '#0b8576', orange: '#c4501b', sky: '#2467c9', mint: '#dff3ef',
};

const titles = [
  'ნამდვილი რიცხვები', 'ხარისხები და მაჩვენებლები', 'ფესვები და სტანდარტული ჩანაწერი',
  'ალგებრული გამოსახულებები', 'იგივეობები და დაშლა', 'წრფივი განტოლებები',
  'უტოლობები', 'ფარდობები და პროცენტები', 'ფუნქციები', 'საკოორდინატო სიბრტყე',
  'განტოლებათა სისტემები', 'კუთხეები და მრავალკუთხედები', 'სამკუთხედები და ტოლობა',
  'მსგავსება და გარდაქმნები', 'პითაგორას თეორემა', 'სტატისტიკა და ალბათობა',
];

const card = (unit, title, body, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3fafc"/><stop offset="1" stop-color="#dceff4"/></linearGradient>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#04505f" flood-opacity="0.15"/></filter>
  </defs>
  <rect width="720" height="360" rx="24" fill="url(#bg)"/>
  <rect x="18" y="16" width="684" height="328" rx="20" fill="#ffffff" filter="url(#sh)"/>
  <g font-family="'Noto Sans Georgian','Sylfaen','Segoe UI',Arial,sans-serif" fill="${C.ink}">
    <rect x="40" y="34" width="92" height="28" rx="14" fill="${C.soft}"/>
    <text x="86" y="53" text-anchor="middle" font-size="13" font-weight="700" fill="${C.dark}">VIII · U${String(unit).padStart(2, '0')}</text>
    <text x="600" y="53" text-anchor="end" font-size="13" fill="${C.dark}" opacity=".7">${title}</text>
    ${body}
  </g>
</svg>
`;

const txt = (x, y, s, size = 16, fill = C.ink, weight = 600, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;

const anims = (l) => {
  const k = (l - 1) / 4; // 0..1 variation per lesson
  const out = [];

  // U01 — real numbers on the number line
  out.push(`
    <line x1="70" y1="230" x2="650" y2="230" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
    ${[-2, -1, 0, 1, 2].map((n, i) => `<line x1="${120 + i * 120}" y1="218" x2="${120 + i * 120}" y2="242" stroke="${C.deep}" stroke-width="3"/>${txt(120 + i * 120, 268, String(n).replace('-', '−'), 17)}`).join('')}
    <circle cx="120" cy="230" r="11" fill="${C.teal}"><animate attributeName="cx" values="120;520;600;120" keyTimes="0;.45;.7;1" dur="${4.2 + k}s" repeatCount="indefinite"/></circle>
    <circle cx="420" cy="200" r="7" fill="${C.rose}"><animate attributeName="opacity" values="1;.3;1" dur="1.8s" repeatCount="indefinite"/></circle>
    ${txt(420, 184, '√2', 17, C.rose)}
    <circle cx="300" cy="200" r="7" fill="${C.violet}" opacity="0"/><animate attributeName="opacity" values="0;1;1;0" dur="4s" repeatCount="indefinite"/>
    ${txt(300, 184, '1/2', 17, C.violet)}
    ${txt(360, 318, 'რაციონალური და ირაციონალური რიცხვები ერთ ღერძზე', 16, C.dark)}`);

  // U02 — powers of 2 grow as repeated factors
  out.push(`
    ${[0, 1, 2, 3].map((i) => `<g transform="translate(${126 + i * 122},160)"><rect x="-34" y="-34" width="68" height="68" rx="14" fill="${i === 0 ? C.teal : C.soft}" stroke="${C.line}" stroke-width="2"><animate attributeName="opacity" values="0;1" dur=".5s" begin="${i * 0.35}s" fill="freeze"/></rect>${txt(0, 7, ['2', '4', '8', '16'][i], 22, i === 0 ? '#fff' : C.dark, 700)}<animateTransform attributeName="transform" type="scale" values="0;1" dur=".5s" begin="${i * 0.35}s" fill="freeze" additive="sum"/></g>`).join('')}
    ${txt(360, 120, '2 × 2 × 2 × 2', 20, C.dark)}
    ${txt(360, 282, '2⁴ = 16', 28, C.teal, 800)}
    ${txt(360, 314, 'ერთნაირი ფუძის ხარისხები იკრიბება', 15, C.dark, 500)}`);

  // U03 — square root as the side of a square
  out.push(`
    <g transform="translate(210,120)">
      <rect x="0" y="0" width="180" height="180" rx="10" fill="${C.soft}" stroke="${C.teal}" stroke-width="3"/>
      ${[1, 2, 3].map((i) => `<line x1="${i * 45}" y1="0" x2="${i * 45}" y2="180" stroke="${C.line}" stroke-width="1.5"/><line x1="0" y1="${i * 45}" x2="180" y2="${i * 45}" stroke="${C.line}" stroke-width="1.5"/>`).join('')}
      <rect x="0" y="0" width="180" height="180" rx="10" fill="${C.teal}" opacity="0"><animate attributeName="opacity" values="0;.18;0" dur="3s" repeatCount="indefinite"/></rect>
    </g>
    ${txt(300, 104, '√25 = 5', 26, C.teal, 800)}
    ${txt(480, 170, '5', 20, C.dark)}${txt(480, 194, '×', 16, C.dark)}${txt(480, 218, '5', 20, C.dark)}
    ${txt(510, 252, '= 25', 22, C.rose, 700)}
    ${txt(300, 322, 'კვადრატული ფესვი — კვადრატის გვერდი', 15, C.dark, 500)}`);

  // U04 — like terms combine
  out.push(`
    ${[0, 1, 2].map((i) => `<rect x="${100 + i * 56}" y="150" width="44" height="44" rx="9" fill="${C.teal}" opacity=".9"/>${txt(122 + i * 56, 178, 'x', 20, '#fff', 700)}`).join('')}
    ${txt(268, 180, '+', 24, C.dark, 700)}
    ${[0, 1].map((i) => `<rect x="${300 + i * 56}" y="150" width="44" height="44" rx="9" fill="${C.violet}" opacity=".9"/>${txt(322 + i * 56, 178, 'x', 20, '#fff', 700)}`).join('')}
    ${txt(430, 180, '=', 24, C.dark, 700)}
    <g><animateTransform attributeName="transform" type="translate" values="4 0;0 0;4 0" dur="2.4s" repeatCount="indefinite"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${470 + i * 34}" y="158" width="28" height="28" rx="7" fill="${C.green}"/>${txt(484 + i * 34, 178, 'x', 15, '#fff', 700)}`).join('')}
    </g>
    ${txt(360, 240, '3x + 2x = 5x', 26, C.teal, 800)}
    ${txt(360, 302, 'მსგავსი წევრები კოეფიციენტებით იკრიბება', 15, C.dark, 500)}
    <circle cx="250" cy="120" r="6" fill="${C.sun}"><animate attributeName="cy" values="120;100;120" dur="2.2s" repeatCount="indefinite"/></circle>`);

  // U05 — difference of squares / factorisation
  out.push(`
    <g transform="translate(170,130)">
      <rect x="0" y="0" width="170" height="150" rx="10" fill="${C.soft}" stroke="${C.teal}" stroke-width="3"/>
      <rect x="0" y="0" width="170" height="26" rx="8" fill="${C.teal}" opacity=".85"/>
      ${txt(85, 19, 'a', 16, '#fff', 700)}
      <rect x="0" y="0" width="170" height="150" rx="10" fill="none" stroke="${C.rose}" stroke-width="4" stroke-dasharray="12 10"><animate attributeName="stroke-dashoffset" values="0;-44" dur="2.4s" repeatCount="indefinite"/></rect>
      <circle cx="85" cy="88" r="30" fill="none" stroke="${C.violet}" stroke-width="3" opacity=".8"><animate attributeName="r" values="22;36;22" dur="3s" repeatCount="indefinite"/></circle>
    </g>
    <g transform="translate(400,150)">
      <rect x="0" y="0" width="104" height="100" rx="10" fill="${C.mint}" stroke="${C.green}" stroke-width="2.5"/>
      ${txt(52, 56, 'a − b', 18, C.dark, 700)}
      <rect x="118" y="0" width="104" height="100" rx="10" fill="${C.soft}" stroke="${C.green}" stroke-width="2.5"/>
      ${txt(170, 56, 'a + b', 18, C.dark, 700)}
      ${txt(111, 58, '·', 24, C.dark, 700)}
    </g>
    ${txt(360, 108, 'a² − b² = (a − b)(a + b)', 25, C.teal, 800)}
    ${txt(360, 312, 'კვადრატების სხვაობა ორ ფრჩხილად იშლება', 15, C.dark, 500)}`);

  // U06 — balance scale for equations
  out.push(`
    <g>
      <animateTransform attributeName="transform" type="rotate" values="-5 360 110;5 360 110;-5 360 110" dur="${3.2 + k}s" repeatCount="indefinite" additive="sum"/>
      <line x1="190" y1="190" x2="530" y2="190" stroke="${C.deep}" stroke-width="6" stroke-linecap="round"/>
      <line x1="360" y1="110" x2="360" y2="300" stroke="${C.deep}" stroke-width="6"/>
      <line x1="220" y1="190" x2="220" y2="240" stroke="${C.dark}" stroke-width="3"/>
      <line x1="500" y1="190" x2="500" y2="240" stroke="${C.dark}" stroke-width="3"/>
      <rect x="160" y="240" width="120" height="16" rx="8" fill="${C.teal}"/>
      <rect x="440" y="240" width="120" height="16" rx="8" fill="${C.teal}"/>
      ${txt(220, 222, '2x + 3', 20, '#fff', 700)}${txt(500, 222, '11', 20, '#fff', 700)}
    </g>
    <rect x="150" y="231" width="140" height="34" rx="9" fill="${C.teal}"/>${txt(220, 254, '2x + 3', 19, '#fff', 700)}
    <rect x="430" y="231" width="140" height="34" rx="9" fill="${C.teal}"/>${txt(500, 254, '11', 19, '#fff', 700)}
    ${txt(360, 330, '2x + 3 = 11  →  x = 4', 23, C.dark, 800)}`);

  // U07 — inequality interval on a number line
  out.push(`
    <line x1="80" y1="210" x2="640" y2="210" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
    ${[2, 4, 6, 8, 10].map((n, i) => `<line x1="${140 + i * 110}" y1="198" x2="${140 + i * 110}" y2="222" stroke="${C.deep}" stroke-width="3"/>${txt(140 + i * 110, 248, String(n), 17)}`).join('')}
    <circle cx="250" cy="210" r="10" fill="#fff" stroke="${C.rose}" stroke-width="4"/>
    <line x1="250" y1="210" x2="640" y2="210" stroke="${C.rose}" stroke-width="8" stroke-linecap="round" opacity=".8" stroke-dasharray="400" stroke-dashoffset="400"><animate attributeName="stroke-dashoffset" values="400;0;0;400" keyTimes="0;.3;.8;1" dur="4s" repeatCount="indefinite"/></line>
    <polygon points="630,196 656,210 630,224" fill="${C.rose}"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.3;.8;1" dur="4s" repeatCount="indefinite"/></polygon>
    ${txt(360, 132, 'x > 2', 28, C.rose, 800)}
    ${txt(360, 310, 'ღია წერტილი ნიშნავს: 2 არ შედის', 15, C.dark, 500)}`);

  // U08 — ratio bars and percentages
  out.push(`
    ${txt(360, 124, '2 : 3', 28, C.teal, 800)}
    <rect x="120" y="160" width="480" height="46" rx="14" fill="${C.soft}" stroke="${C.line}" stroke-width="2"/>
    <rect x="120" y="160" width="0" height="46" rx="14" fill="${C.teal}"><animate attributeName="width" values="0;192;192;0" keyTimes="0;.4;.85;1" dur="4s" repeatCount="indefinite"/></rect>
    ${txt(216, 189, '2', 18, '#fff', 700)}
    <rect x="312" y="160" width="0" height="46" rx="14" fill="${C.violet}"><animate attributeName="width" values="0;288;288;0" keyTimes="0;.55;.85;1" dur="4s" repeatCount="indefinite"/></rect>
    ${txt(456, 189, '3', 18, '#fff', 700)}
    <rect x="120" y="236" width="480" height="30" rx="12" fill="${C.soft}" stroke="${C.line}" stroke-width="2"/>
    <rect x="120" y="236" width="0" height="30" rx="12" fill="${C.green}"><animate attributeName="width" values="0;120;120;0" keyTimes="0;.45;.85;1" dur="4s" repeatCount="indefinite"/></rect>
    ${txt(180, 257, '25%', 15, '#fff', 700)}
    ${txt(360, 310, 'პროცენტი — მთლიანის ნაწილი ასიდან', 15, C.dark, 500)}`);

  // U09 — function machine
  out.push(`
    <rect x="70" y="158" width="120" height="72" rx="16" fill="${C.soft}" stroke="${C.teal}" stroke-width="2.5"/>
    ${txt(130, 200, 'x', 26, C.teal, 800)}
    <line x1="194" y1="194" x2="260" y2="194" stroke="${C.dark}" stroke-width="3" stroke-dasharray="7 6"/>
    <circle cx="330" cy="194" r="62" fill="${C.teal}"/>
    ${txt(330, 190, 'f', 30, '#fff', 800)}${txt(330, 214, '2x + 3', 14, '#fff', 600)}
    <line x1="396" y1="194" x2="462" y2="194" stroke="${C.dark}" stroke-width="3" stroke-dasharray="7 6"/>
    <rect x="466" y="158" width="150" height="72" rx="16" fill="${C.soft}" stroke="${C.rose}" stroke-width="2.5"/>
    ${txt(541, 200, 'f(x)', 24, C.rose, 800)}
    <circle cx="130" cy="194" r="8" fill="${C.sun}"><animate attributeName="cx" values="130;330;541;130" keyTimes="0;.4;.75;1" dur="${3.4 + k}s" repeatCount="indefinite"/></circle>
    ${txt(360, 116, 'შეყვანა → წესი → გამოსავალი', 17, C.dark, 700)}
    ${txt(360, 300, 'f(4) = 2 × 4 + 3 = 11', 20, C.teal, 700)}`);

  // U10 — coordinate plane with a line and a moving point
  out.push(`
    <g transform="translate(120,90)">
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="${i * 60}" y1="0" x2="${i * 60}" y2="200" stroke="${C.line}" stroke-width="1"/><line x1="0" y1="${i * 40}" x2="360" y2="${i * 40}" stroke="${C.line}" stroke-width="1"/>`).join('')}
      <line x1="0" y1="200" x2="370" y2="200" stroke="${C.deep}" stroke-width="3"/><line x1="0" y1="200" x2="0" y2="-12" stroke="${C.deep}" stroke-width="3"/>
      ${txt(378, 205, 'x', 15, C.dark)}${txt(-12, -8, 'y', 15, C.dark)}
      <line x1="60" y1="160" x2="330" y2="20" stroke="${C.teal}" stroke-width="4" stroke-linecap="round" stroke-dasharray="340" stroke-dashoffset="340"><animate attributeName="stroke-dashoffset" values="340;0;0" keyTimes="0;.5;1" dur="3.6s" repeatCount="indefinite" fill="freeze"/></line>
      <circle cx="60" cy="160" r="7" fill="${C.teal}"/>
      <circle cx="180" cy="100" r="9" fill="${C.rose}"><animate attributeName="cx" values="60;300;60" dur="${3.6 + k}s" repeatCount="indefinite"/><animate attributeName="cy" values="160;35;160" dur="${3.6 + k}s" repeatCount="indefinite"/></circle>
    </g>
    <rect x="452" y="150" width="206" height="92" rx="16" fill="${C.soft}" stroke="${C.teal}" stroke-width="2.5"/>
    ${txt(555, 186, 'y = mx + b', 22, C.teal, 800)}
    ${txt(555, 216, 'm — დახრილობა, b — კვეთა', 13, C.dark, 500)}
    ${txt(360, 314, 'წრფივი ფუნქციის გრაფიკი წრფეა', 15, C.dark, 500)}`);

  // U11 — two lines and the intersection point
  out.push(`
    <g transform="translate(150,100)">
      <rect x="0" y="0" width="360" height="200" rx="14" fill="#f7fcfd" stroke="${C.line}" stroke-width="2"/>
      <line x1="30" y1="170" x2="330" y2="30" stroke="${C.teal}" stroke-width="4" stroke-linecap="round" stroke-dasharray="380" stroke-dashoffset="380"><animate attributeName="stroke-dashoffset" values="380;0" dur="1.6s" fill="freeze"/></line>
      <line x1="30" y1="40" x2="330" y2="160" stroke="${C.violet}" stroke-width="4" stroke-linecap="round" stroke-dasharray="380" stroke-dashoffset="380"><animate attributeName="stroke-dashoffset" values="380;0" dur="1.6s" begin=".8s" fill="freeze"/></line>
      <circle cx="190" cy="105" r="10" fill="${C.rose}"><animate attributeName="r" values="7;13;7" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.4;.55;1" dur="3.2s" repeatCount="indefinite"/></circle>
      ${txt(190, 84, '(x; y)', 15, C.rose, 700)}
    </g>
    ${txt(360, 128, 'ორი განტოლება — ერთი ამონახსნი', 18, C.dark, 700)}
    ${txt(360, 322, 'გრაფიკზე ამონახსნი გადაკვეთის წერტილია', 15, C.dark, 500)}`);

  // U12 — parallel lines cut by a transversal
  out.push(`
    <line x1="120" y1="170" x2="600" y2="170" stroke="${C.deep}" stroke-width="5" stroke-linecap="round"/>
    <line x1="120" y1="270" x2="600" y2="270" stroke="${C.deep}" stroke-width="5" stroke-linecap="round"/>
    <line x1="230" y1="110" x2="490" y2="320" stroke="${C.rose}" stroke-width="4" stroke-linecap="round"/>
    <path d="M 300 170 A 44 44 0 0 1 316 138" fill="none" stroke="${C.teal}" stroke-width="5"><animate attributeName="opacity" values=".3;1;.3" dur="2.4s" repeatCount="indefinite"/></path>
    <path d="M 392 270 A 44 44 0 0 0 408 238" fill="none" stroke="${C.violet}" stroke-width="5"><animate attributeName="opacity" values="1;.3;1" dur="2.4s" repeatCount="indefinite"/></path>
    ${txt(316, 154, 'a', 18, C.teal, 700)}${txt(392, 286, 'b', 18, C.violet, 700)}
    ${txt(360, 118, 'შიდა ჯვარედინი კუთხეები ტოლია', 18, C.dark, 700)}
    ${txt(360, 314, 'a = b', 22, C.teal, 800)}`);

  // U13 — triangle angle sum
  out.push(`
    <g transform="translate(360,220)">
      <polygon points="-140,60 140,60 20,-110" fill="${C.soft}" stroke="${C.teal}" stroke-width="4" stroke-linejoin="round">
        <animateTransform attributeName="transform" type="rotate" values="-3;3;-3" dur="4s" repeatCount="indefinite"/>
      </polygon>
      <path d="M -92 60 A 48 48 0 0 0 -74 22" fill="none" stroke="${C.rose}" stroke-width="5"/>
      <path d="M 92 60 A 48 48 0 0 1 74 22" fill="none" stroke="${C.violet}" stroke-width="5"/>
      <path d="M 20 -58 A 52 52 0 0 1 44 -48" fill="none" stroke="${C.green}" stroke-width="5"/>
      ${txt(-78, 38, 'A', 17, C.rose, 700)}${txt(82, 38, 'B', 17, C.violet, 700)}${txt(20, -30, 'C', 17, C.green, 700)}
    </g>
    ${txt(360, 112, 'A + B + C = 180°', 25, C.teal, 800)}
    ${txt(360, 318, 'სამკუთხედის შიდა კუთხეების ჯამი 180°-ია', 15, C.dark, 500)}`);

  // U14 — transformations of a shape
  out.push(`
    <g transform="translate(140,160)">
      <rect x="0" y="0" width="84" height="84" rx="14" fill="${C.teal}">
        <animateTransform attributeName="transform" type="translate" values="0 0;230 0;230 0;0 0" keyTimes="0;.35;.75;1" dur="5s" repeatCount="indefinite"/>
      </rect>
      <rect x="0" y="0" width="84" height="84" rx="14" fill="none" stroke="${C.rose}" stroke-width="3" stroke-dasharray="8 6">
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0" dur="5s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="rotate" values="0 42 42;0 42 42;-90 42 42;0 42 42" keyTimes="0;.5;.82;1" dur="5s" repeatCount="indefinite" additive="sum"/>
      </rect>
    </g>
    ${txt(360, 128, 'გადატანა · არეკვლა · ბრუნვა', 19, C.dark, 700)}
    ${txt(360, 300, 'გარდაქმნა ზომასა და ფორმას ინარჩუნებს', 15, C.dark, 500)}`);

  // U15 — Pythagoras with squares on the sides
  out.push(`
    <g transform="translate(150,190)">
      <polygon points="0,0 240,0 0,-110" fill="${C.soft}" stroke="${C.teal}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="0" y="0" width="240" height="70" fill="${C.rose}" opacity=".18"><animate attributeName="opacity" values=".1;.28;.1" dur="3s" repeatCount="indefinite"/></rect>
      <rect x="-74" y="-110" width="74" height="110" fill="${C.violet}" opacity=".18"><animate attributeName="opacity" values=".28;.1;.28" dur="3s" repeatCount="indefinite"/></rect>
      <rect x="0" y="0" width="74" height="74" fill="none"/>
      <path d="M 0 0 L 0 14 L 14 14" fill="none" stroke="${C.dark}" stroke-width="3"/>
      ${txt(120, -132, 'c', 18, C.teal, 700)}${txt(264, -48, 'b', 18, C.rose, 700)}${txt(-38, -48, 'a', 18, C.violet, 700)}
    </g>
    ${txt(360, 112, 'a² + b² = c²', 27, C.teal, 800)}
    ${txt(360, 320, 'კათეტების კვადრატების ჯამი ჰიპოტენუზის კვადრატია', 15, C.dark, 500)}`);

  // U16 — bar chart grows and probability dial spins
  out.push(`
    ${[52, 92, 68, 122, 84].map((h, i) => `<rect x="${110 + i * 62}" y="${250 - h * 0.7 - 4}" width="42" height="${h * 0.7}" rx="8" fill="${[C.teal, C.violet, C.rose, C.green, C.sun][i]}"><animate attributeName="height" values="0;${h * 0.7};${h * 0.7}" keyTimes="0;.5;1" dur="3.2s" fill="freeze"/><animate attributeName="y" values="250;${250 - h * 0.7 - 4};${250 - h * 0.7 - 4}" keyTimes="0;.5;1" dur="3.2s" fill="freeze"/></rect>`).join('')}
    <line x1="90" y1="250" x2="430" y2="250" stroke="${C.deep}" stroke-width="3"/>
    <circle cx="560" cy="180" r="62" fill="${C.soft}" stroke="${C.teal}" stroke-width="5"/>
    <g><animateTransform attributeName="transform" type="rotate" from="0 560 180" to="360 560 180" dur="${6 + k * 3}s" repeatCount="indefinite"/>
      <line x1="560" y1="180" x2="560" y2="122" stroke="${C.rose}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="560" cy="180" r="9" fill="${C.deep}"/>
    </g>
    ${txt(360, 132, 'საშუალო · მედიანა · ალბათობა', 19, C.dark, 700)}
    ${txt(560, 286, 'P = ხელსაყრელი / სულ', 15, C.teal, 700)}
    ${txt(260, 296, 'სიხშირეთა დიაგრამა', 14, C.dark, 500)}`);
  return out;
};

mkdirSync('public/lessons/g8', { recursive: true });
let count = 0;
for (let unit = 1; unit <= 16; unit++) {
  const bodies = anims(1);
  for (let lesson = 1; lesson <= 5; lesson++) {
    const id = `g8-u${String(unit).padStart(2, '0')}-l${lesson}`;
    const body = anims(lesson)[unit - 1];
    const svg = card(unit, titles[unit - 1], body, `${titles[unit - 1]} — ანიმაციური დემონსტრაცია`);
    writeFileSync(`public/lessons/g8/${id}.svg`, svg);
    count++;
  }
  void bodies;
}
console.log(`wrote ${count} Grade 8 visuals`);
