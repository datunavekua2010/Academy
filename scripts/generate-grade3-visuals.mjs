/**
 * Builds one animated SVG demonstration for every Grade 3 lesson.
 * Run: node scripts/generate-grade3-visuals.mjs
 * Output: public/lessons/g3/<lessonId>.svg
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const C = {
  teal: '#077a94', dark: '#056478', deep: '#04505f', soft: '#e6f4f7', line: '#b3dbe6',
  ink: '#0f2a33', sun: '#f5b50a', rose: '#d0314f', violet: '#5b4bd6',
  green: '#0b8576', orange: '#c4501b', sky: '#2467c9', mint: '#dff3ef',
};

const lessons = JSON.parse(readFileSync(fileURLToPath(new URL('./grade3-lessons.json', import.meta.url)), 'utf8'));

const card = (unit, title, body, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3fafc"/><stop offset="1" stop-color="#dceff4"/></linearGradient>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#04505f" flood-opacity="0.15"/></filter>
  </defs>
  <rect width="720" height="360" rx="24" fill="url(#bg)"/>
  <rect x="18" y="16" width="684" height="328" rx="20" fill="#ffffff" filter="url(#sh)"/>
  <g font-family="'Noto Sans Georgian','Sylfaen','Segoe UI',Arial,sans-serif" fill="${C.ink}">
    <rect x="40" y="34" width="92" height="28" rx="14" fill="${C.soft}"/>
    <text x="86" y="53" text-anchor="middle" font-size="13" font-weight="700" fill="${C.dark}">III · U${String(unit).padStart(2, '0')}</text>
    <text x="600" y="53" text-anchor="end" font-size="12.5" fill="${C.dark}" opacity=".7">${title}</text>
    ${body}
  </g>
</svg>
`;

const txt = (x, y, s, size = 16, fill = C.ink, weight = 600, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;

const anims = {
  numbers: (k) => `
    <line x1="70" y1="226" x2="650" y2="226" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
    ${[-3, -2, -1, 0, 1, 2, 3].map((n, i) => `<line x1="${110 + i * 83}" y1="214" x2="${110 + i * 83}" y2="238" stroke="${C.deep}" stroke-width="3"/>${txt(110 + i * 83, 266, String(n).replace('-', '−'), 17)}`).join('')}
    <circle cx="110" cy="226" r="11" fill="${C.teal}"><animate attributeName="cx" values="110;193;276;359;442;525;608;359;110" keyTimes="0;.14;.28;.42;.56;.7;.84;.92;1" dur="${4.2 + k}s" repeatCount="indefinite"/></circle>
    ${txt(360, 120, '|−3| = 3', 28, C.teal, 800)}
    ${txt(360, 318, 'მოდული — ნულიდან მანძილი', 16, C.dark, 600)}`,

  sets: (k) => `
    <circle cx="290" cy="196" r="86" fill="${C.teal}" opacity=".16" stroke="${C.teal}" stroke-width="3"><animate attributeName="opacity" values=".1;.22;.1" dur="${3 + k}s" repeatCount="indefinite"/></circle>
    <circle cx="430" cy="196" r="86" fill="${C.violet}" opacity=".14" stroke="${C.violet}" stroke-width="3"><animate attributeName="opacity" values=".2;.08;.2" dur="${3 + k}s" repeatCount="indefinite"/></circle>
    ${txt(238, 198, 'A', 26, C.teal, 800)}${txt(482, 198, 'B', 26, C.violet, 800)}${txt(360, 198, '3', 26, C.ink, 800)}
    ${[240, 286, 470, 434].map((x, i) => `<circle cx="${x}" cy="${176 + (i % 2) * 40}" r="7" fill="${C.sun}"><animate attributeName="cy" values="${176 + (i % 2) * 40};${156 + (i % 2) * 40};${176 + (i % 2) * 40}" dur="${2.4 + i * .3}s" repeatCount="indefinite"/></circle>`).join('')}
    ${txt(360, 120, 'A ∪ B', 27, C.deep, 800)}
    ${txt(360, 318, 'გაერთიანება და თანაკვეთა', 16, C.dark, 600)}`,

  sequences: (k) => `
    ${[1, 3, 5, 7, 9].map((n, i) => `<g transform="translate(${126 + i * 116},185)"><rect x="-34" y="-34" width="68" height="68" rx="15" fill="${i === 4 ? C.teal : C.soft}" stroke="${C.line}" stroke-width="2"><animate attributeName="opacity" values="0;1" dur=".5s" begin="${i * .45}s" fill="freeze"/></rect>${txt(0, 8, String(n), 24, i === 4 ? '#fff' : C.dark, 800)}</g>`).join('')}
    ${txt(360, 116, '+2  +2  +2  +2', 21, C.violet, 800)}
    ${txt(360, 282, 'aₙ = 2n − 1', 26, C.teal, 800)}
    ${txt(360, 318, 'მიმდევრობის წესი მუდმივია', 15, C.dark, 500)}`,

  powers: (k) => `
    ${[0, 1, 2, 3].map((i) => `<g transform="translate(${126 + i * 122},160)"><rect x="-34" y="-34" width="68" height="68" rx="14" fill="${i === 0 ? C.teal : C.soft}" stroke="${C.line}" stroke-width="2"><animate attributeName="opacity" values="0;1" dur=".5s" begin="${i * .4}s" fill="freeze"/></rect>${txt(0, 7, ['2', '4', '8', '16'][i], 22, i === 0 ? '#fff' : C.dark, 700)}</g>`).join('')}
    ${txt(360, 118, '×2   ×2   ×2', 20, C.violet, 800)}
    ${txt(360, 282, '2⁴ = 16', 28, C.teal, 800)}
    ${txt(360, 314, 'ერთნაირი ფუძის ხარისხები იკრიბება', 15, C.dark, 500)}`,

  algebra: (k) => `
    ${[0, 1, 2].map((i) => `<rect x="${100 + i * 56}" y="150" width="44" height="44" rx="9" fill="${C.teal}" opacity=".9"/>${txt(122 + i * 56, 178, 'x', 20, '#fff', 700)}`).join('')}
    ${txt(268, 180, '+', 24, C.dark, 700)}
    ${[0, 1].map((i) => `<rect x="${300 + i * 56}" y="150" width="44" height="44" rx="9" fill="${C.violet}" opacity=".9"/>${txt(322 + i * 56, 178, 'x', 20, '#fff', 700)}`).join('')}
    ${txt(430, 180, '=', 24, C.dark, 700)}
    <g><animateTransform attributeName="transform" type="translate" values="4 0;0 0;4 0" dur="2.4s" repeatCount="indefinite"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${470 + i * 34}" y="158" width="28" height="28" rx="7" fill="${C.green}"/>${txt(484 + i * 34, 178, 'x', 15, '#fff', 700)}`).join('')}
    </g>
    ${txt(360, 240, '3x + 2x = 5x', 26, C.teal, 800)}
    ${txt(360, 302, 'მსგავსი წევრები კოეფიციენტებით იკრიბება', 15, C.dark, 500)}
    <circle cx="250" cy="120" r="6" fill="${C.sun}"><animate attributeName="cy" values="120;100;120" dur="${2.2 + k}s" repeatCount="indefinite"/></circle>`,

  equations: (k) => `
    <g>
      <animateTransform attributeName="transform" type="rotate" values="-5 360 110;5 360 110;-5 360 110" dur="${3.2 + k}s" repeatCount="indefinite" additive="sum"/>
      <line x1="190" y1="190" x2="530" y2="190" stroke="${C.deep}" stroke-width="6" stroke-linecap="round"/>
      <line x1="360" y1="110" x2="360" y2="292" stroke="${C.deep}" stroke-width="6"/>
      <line x1="220" y1="190" x2="220" y2="236" stroke="${C.dark}" stroke-width="3"/>
      <line x1="500" y1="190" x2="500" y2="236" stroke="${C.dark}" stroke-width="3"/>
    </g>
    <rect x="150" y="231" width="140" height="34" rx="9" fill="${C.teal}"/>${txt(220, 254, '2x + 3', 19, '#fff', 700)}
    <rect x="430" y="231" width="140" height="34" rx="9" fill="${C.teal}"/>${txt(500, 254, '11', 19, '#fff', 700)}
    ${txt(360, 322, '2x + 3 = 11  →  x = 4', 23, C.dark, 800)}`,

  inequality: (k) => `
    <line x1="80" y1="210" x2="640" y2="210" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
    ${[2, 4, 6, 8, 10].map((n, i) => `<line x1="${140 + i * 110}" y1="198" x2="${140 + i * 110}" y2="222" stroke="${C.deep}" stroke-width="3"/>${txt(140 + i * 110, 248, String(n), 17)}`).join('')}
    <circle cx="250" cy="210" r="10" fill="#fff" stroke="${C.rose}" stroke-width="4"/>
    <line x1="250" y1="210" x2="640" y2="210" stroke="${C.rose}" stroke-width="8" stroke-linecap="round" opacity=".8" stroke-dasharray="400" stroke-dashoffset="400"><animate attributeName="stroke-dashoffset" values="400;0;0;400" keyTimes="0;.3;.8;1" dur="${4 + k}s" repeatCount="indefinite"/></line>
    <polygon points="630,196 656,210 630,224" fill="${C.rose}"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.3;.8;1" dur="${4 + k}s" repeatCount="indefinite"/></polygon>
    ${txt(360, 132, 'x > 2', 28, C.rose, 800)}
    ${txt(360, 310, 'ღია წერტილი: 2 არ შედის', 15, C.dark, 500)}`,

  percent: (k) => `
    ${txt(360, 124, '2 : 3', 28, C.teal, 800)}
    <rect x="120" y="160" width="480" height="46" rx="14" fill="${C.soft}" stroke="${C.line}" stroke-width="2"/>
    <rect x="120" y="160" width="0" height="46" rx="14" fill="${C.teal}"><animate attributeName="width" values="0;192;192;0" keyTimes="0;.4;.85;1" dur="${4 + k}s" repeatCount="indefinite"/></rect>
    <rect x="312" y="160" width="0" height="46" rx="14" fill="${C.violet}"><animate attributeName="width" values="0;288;288;0" keyTimes="0;.55;.85;1" dur="${4 + k}s" repeatCount="indefinite"/></rect>
    ${txt(216, 189, '2', 18, '#fff', 700)}${txt(456, 189, '3', 18, '#fff', 700)}
    <rect x="120" y="236" width="480" height="30" rx="12" fill="${C.soft}" stroke="${C.line}" stroke-width="2"/>
    <rect x="120" y="236" width="0" height="30" rx="12" fill="${C.green}"><animate attributeName="width" values="0;120;120;0" keyTimes="0;.45;.85;1" dur="${4 + k}s" repeatCount="indefinite"/></rect>
    ${txt(180, 257, '25%', 15, '#fff', 700)}
    ${txt(360, 310, 'პროცენტი — მთლიანის ნაწილი ასიდან', 15, C.dark, 500)}`,

  speed: (k) => `
    <line x1="80" y1="235" x2="640" y2="235" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
    ${[0, 1, 2, 3, 4].map((i) => `<line x1="${80 + i * 140}" y1="222" x2="${80 + i * 140}" y2="248" stroke="${C.deep}" stroke-width="3"/>${txt(80 + i * 140, 274, String(i * 60), 15)}`).join('')}
    <g><animateTransform attributeName="transform" type="translate" values="0 0;420 0;0 0" dur="${4.5 + k}s" repeatCount="indefinite"/>
      <rect x="96" y="190" width="54" height="26" rx="10" fill="${C.teal}"/>
      <circle cx="110" cy="220" r="7" fill="${C.deep}"/><circle cx="136" cy="220" r="7" fill="${C.deep}"/>
    </g>
    ${txt(360, 120, 's = v × t', 28, C.teal, 800)}
    ${txt(360, 156, '60 კმ/სთ × 3 სთ = 180 კმ', 18, C.dark, 700)}
    ${txt(360, 320, 'მანძილი, სიჩქარე და დრო', 15, C.dark, 500)}`,

  plane: (k) => `
    <g transform="translate(130,90)">
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="${i * 60}" y1="0" x2="${i * 60}" y2="200" stroke="${C.line}" stroke-width="1"/><line x1="0" y1="${i * 40}" x2="360" y2="${i * 40}" stroke="${C.line}" stroke-width="1"/>`).join('')}
      <line x1="0" y1="160" x2="380" y2="160" stroke="${C.deep}" stroke-width="3"/><line x1="60" y1="200" x2="60" y2="-12" stroke="${C.deep}" stroke-width="3"/>
      ${txt(390, 165, 'x', 15, C.dark)}${txt(48, 4, 'y', 15, C.dark)}
      <circle cx="180" cy="120" r="9" fill="${C.rose}"><animate attributeName="cx" values="120;300;180;120" dur="${3.8 + k}s" repeatCount="indefinite"/><animate attributeName="cy" values="120;60;120;120" dur="${3.8 + k}s" repeatCount="indefinite"/></circle>
      ${txt(180, 98, '(x; y)', 15, C.rose, 700)}
    </g>
    <rect x="500" y="130" width="170" height="112" rx="16" fill="${C.soft}" stroke="${C.teal}" stroke-width="2.5"/>
    ${txt(585, 170, 'A(x; y)', 22, C.teal, 800)}
    ${txt(585, 202, 'x — ჰორიზონტი, y — ვერტიკალი', 12.5, C.dark, 500)}
    ${txt(360, 314, 'წერტილი საკოორდინატო სიბრტყეზე', 15, C.dark, 500)}`,

  data: (k) => `
    ${[52, 92, 68, 122, 84].map((h, i) => `<rect x="${110 + i * 62}" y="${250 - h * 0.7 - 4}" width="42" height="${h * 0.7}" rx="8" fill="${[C.teal, C.violet, C.rose, C.green, C.sun][i]}"><animate attributeName="height" values="0;${h * 0.7};${h * 0.7}" keyTimes="0;.5;1" dur="${3.2 + k * .2}s" fill="freeze"/><animate attributeName="y" values="250;${250 - h * 0.7 - 4};${250 - h * 0.7 - 4}" keyTimes="0;.5;1" dur="${3.2 + k * .2}s" fill="freeze"/></rect>`).join('')}
    <line x1="90" y1="250" x2="430" y2="250" stroke="${C.deep}" stroke-width="3"/>
    ${txt(260, 296, 'სიხშირეთა დიაგრამა', 14, C.dark, 500)}
    <circle cx="560" cy="180" r="62" fill="${C.soft}" stroke="${C.teal}" stroke-width="5"/>
    ${txt(560, 174, 'საშუალო', 15, C.teal, 800)}${txt(560, 198, '3.8', 26, C.deep, 800)}
    ${txt(360, 128, 'საშუალო · მედიანა · მოდა', 19, C.dark, 700)}`,

  probability: (k) => `
    <circle cx="250" cy="190" r="84" fill="${C.soft}" stroke="${C.teal}" stroke-width="5"/>
    <g><animateTransform attributeName="transform" type="rotate" from="0 250 190" to="360 250 190" dur="${6 + k * 2}s" repeatCount="indefinite"/>
      <line x1="250" y1="190" x2="250" y2="116" stroke="${C.rose}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="250" cy="190" r="9" fill="${C.deep}"/>
    </g>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${300 + (i % 3) * 58}" cy="${148 + Math.floor(i / 3) * 62}" r="18" fill="${i === 4 ? C.teal : C.soft}" stroke="${C.line}" stroke-width="2"><animate attributeName="opacity" values=".3;1;.3" dur="2.4s" begin="${i * .3}s" repeatCount="indefinite"/></circle>${i === 4 ? txt(300 + (i % 3) * 58, 155 + Math.floor(i / 3) * 62, '•', 26, '#fff', 800) : ''}`).join('')}
    ${txt(360, 120, 'P = ხელსაყრელი / სულ', 20, C.teal, 800)}
    ${txt(560, 286, '1/2', 26, C.deep, 800)}${txt(560, 316, 'ალბათობა', 15, C.dark, 600)}`,

  counting: (k) => `
    ${txt(360, 118, '3 × 2 = 6', 28, C.teal, 800)}
    <circle cx="180" cy="180" r="26" fill="${C.teal}"/>${txt(180, 187, 'A', 20, '#fff', 800)}
    ${[0, 1, 2].map((i) => `<line x1="204" y1="180" x2="360" y2="${148 + i * 44}" stroke="${C.dark}" stroke-width="2.5"/><circle cx="382" cy="${148 + i * 44}" r="18" fill="${C.soft}" stroke="${C.teal}" stroke-width="2"/>${txt(382, 154 + i * 44, String(i + 1), 18, C.teal, 800)}<line x1="400" y1="${148 + i * 44}" x2="510" y2="180" stroke="${C.dark}" stroke-width="2.5"/>`).join('')}
    <circle cx="536" cy="180" r="26" fill="${C.violet}"/>${txt(536, 187, 'B', 20, '#fff', 800)}
    <circle cx="610" cy="180" r="12" fill="${C.sun}"><animate attributeName="cy" values="140;220;140" dur="${2.6 + k}s" repeatCount="indefinite"/></circle>
    ${txt(360, 310, 'დათვლის წესი: არჩევანები მრავლდება', 15, C.dark, 500)}`,

  logic: (k) => `
    ${txt(360, 122, 'P  და  Q', 26, C.deep, 800)}
    ${['P', 'Q', 'P ∧ Q'].map((h, i) => `<rect x="${150 + i * 140}" y="150" width="120" height="40" rx="10" fill="${C.teal}"/>${txt(210 + i * 140, 176, h, 20, '#fff', 800)}`).join('')}
    ${[[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]].map((row, r) => row.map((v, c) => `<rect x="${150 + c * 140}" y="${202 + r * 26}" width="120" height="22" rx="6" fill="${v ? C.mint : '#fff'}" stroke="${C.line}" stroke-width="1.5"><animate attributeName="opacity" values=".2;1;.2" dur="3s" begin="${(r * 3 + c) * .22}s" repeatCount="indefinite"/></rect>${txt(210 + c * 140, 218 + r * 26, v ? '1' : '0', 15, v ? C.green : C.dark, 700)}`).join('')).join('')}
    ${txt(360, 328, 'ჭეშმარიტება დამოკიდებულია ორივე პირობაზე', 14.5, C.dark, 500)}`,

  angles: (k) => `
    <line x1="120" y1="170" x2="600" y2="170" stroke="${C.deep}" stroke-width="5" stroke-linecap="round"/>
    <line x1="120" y1="270" x2="600" y2="270" stroke="${C.deep}" stroke-width="5" stroke-linecap="round"/>
    <line x1="230" y1="110" x2="490" y2="320" stroke="${C.rose}" stroke-width="4" stroke-linecap="round"/>
    <path d="M 300 170 A 44 44 0 0 1 316 138" fill="none" stroke="${C.teal}" stroke-width="5"><animate attributeName="opacity" values=".3;1;.3" dur="${2.4 + k * .2}s" repeatCount="indefinite"/></path>
    <path d="M 392 270 A 44 44 0 0 0 408 238" fill="none" stroke="${C.violet}" stroke-width="5"><animate attributeName="opacity" values="1;.3;1" dur="${2.4 + k * .2}s" repeatCount="indefinite"/></path>
    ${txt(316, 154, 'a', 18, C.teal, 700)}${txt(392, 286, 'b', 18, C.violet, 700)}
    ${txt(360, 118, 'შიდა ჯვარედინი კუთხეები ტოლია', 18, C.dark, 700)}
    ${txt(360, 314, 'a = b', 22, C.teal, 800)}`,

  triangles: (k) => `
    <g transform="translate(360,220)">
      <polygon points="-140,60 140,60 20,-110" fill="${C.soft}" stroke="${C.teal}" stroke-width="4" stroke-linejoin="round">
        <animateTransform attributeName="transform" type="rotate" values="-3;3;-3" dur="${4 + k * .2}s" repeatCount="indefinite"/>
      </polygon>
      <path d="M -92 60 A 48 48 0 0 0 -74 22" fill="none" stroke="${C.rose}" stroke-width="5"/>
      <path d="M 92 60 A 48 48 0 0 1 74 22" fill="none" stroke="${C.violet}" stroke-width="5"/>
      <path d="M 20 -58 A 52 52 0 0 1 44 -48" fill="none" stroke="${C.green}" stroke-width="5"/>
      ${txt(-78, 38, 'A', 17, C.rose, 700)}${txt(82, 38, 'B', 17, C.violet, 700)}${txt(20, -30, 'C', 17, C.green, 700)}
    </g>
    ${txt(360, 112, 'A + B + C = 180°', 25, C.teal, 800)}
    ${txt(360, 318, 'სამკუთხედის შიდა კუთხეების ჯამი 180°-ია', 15, C.dark, 500)}`,

  scale: (k) => `
    <rect x="120" y="150" width="480" height="36" rx="12" fill="${C.soft}" stroke="${C.line}" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<line x1="${130 + i * 60}" y1="${i % 2 ? 170 : 160}" x2="${130 + i * 60}" y2="186" stroke="${C.dark}" stroke-width="2"/>`).join('')}
    <rect x="130" y="166" width="120" height="14" rx="5" fill="${C.teal}"><animate attributeName="width" values="120;300;120" dur="${3.4 + k}s" repeatCount="indefinite"/></rect>
    ${txt(360, 124, '1 : 100', 28, C.teal, 800)}
    ${txt(360, 240, '3 სმ → 300 სმ = 3 მ', 20, C.dark, 700)}
    ${txt(360, 310, 'მასშტაბი გეგმასა და სინამდვილეს აკავშირებს', 15, C.dark, 500)}`,

  review: (k) => `
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; const x = 250 + Math.cos(a) * 84; const y = 178 + Math.sin(a) * 84; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="${i % 2 ? C.soft : C.teal}" stroke="${C.line}" stroke-width="2"><animate attributeName="opacity" values=".35;1;.35" dur="2.8s" begin="${i * .28}s" repeatCount="indefinite"/></circle>`; }).join('')}
    ${txt(250, 186, 'შემოწმება', 19, C.deep, 800)}
    ${txt(530, 150, '1', 38, C.teal, 800)}${txt(530, 196, '2', 38, C.violet, 800)}${txt(530, 242, '3', 38, C.green, 800)}
    ${txt(360, 312, 'მაგალითების გამეორება და დამოუკიდებელი შემოწმება', 15, C.dark, 500)}`,
};

Object.assign(anims, {
  whole: (k) => `
    ${txt(360, 120, '248 × 36', 30, C.teal, 800)}
    ${[[248, 36], [1488, 744]].map((row, r) => row.map((v, c) => `<g transform="translate(${210 + c * 160},${190 + r * 62})"><rect x="-62" y="-24" width="124" height="44" rx="12" fill="${r === 1 && c === 0 ? C.mint : C.soft}" stroke="${C.line}" stroke-width="2"><animate attributeName="opacity" values="0;1;0" dur="${3.6 + k}s" begin="${(r * 2 + c) * .6}s" repeatCount="indefinite"/></rect>${txt(0, 9, String(v), 22, C.dark, 800)}</g>`).join('')).join('')}
    ${txt(360, 300, 'ნაწილობრივი ნამრავლები შემდეგ იკრიბება', 15, C.dark, 500)}`,

  integer: (k) => `
    <line x1="80" y1="220" x2="640" y2="220" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
    ${[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n, i) => `<line x1="${140 + i * 60}" y1="208" x2="${140 + i * 60}" y2="232" stroke="${C.deep}" stroke-width="3"/>${txt(140 + i * 60, 258, String(n).replace('-', '−'), 16)}`).join('')}
    ${txt(360, 122, '|−3| = 3', 28, C.teal, 800)}
    <g><animateTransform attributeName="transform" type="translate" values="0 0;180 0;0 0" dur="${3.6 + k}s" repeatCount="indefinite"/>
      <circle cx="320" cy="174" r="12" fill="${C.rose}"/>${txt(320, 152, '−3', 16, C.rose, 700)}
      <circle cx="500" cy="174" r="12" fill="${C.teal}"/>${txt(500, 152, '+3', 16, C.teal, 700)}
    </g>
    ${txt(360, 312, 'საპირისპირო რიცხვები ნულიდან თანაბრად შორსაა', 15, C.dark, 500)}`,

  fraction: (k) => `
    ${[0, 1, 2, 3].map((i) => `<rect x="${140 + i * 84}" y="160" width="84" height="64" rx="8" fill="${i < 3 ? C.teal : C.soft}" stroke="${C.line}" stroke-width="2"><animate attributeName="opacity" values=".3;1;.3" dur="${2.8 + k}s" begin="${i * .45}s" repeatCount="indefinite"/></rect>`).join('')}
    ${txt(308, 198, '3/4', 24, '#fff', 800)}
    <line x1="480" y1="160" x2="640" y2="160" stroke="${C.deep}" stroke-width="4"/>
    ${[1, 2, 3].map((i) => `<line x1="${480 + i * 40}" y1="148" x2="${480 + i * 40}" y2="172" stroke="${C.deep}" stroke-width="3"/>`).join('')}
    ${txt(560, 200, '3/4 = 0,75', 19, C.dark, 700)}
    ${txt(360, 122, 'ერთი მთელი — ოთხი ტოლი ნაწილი', 20, C.teal, 800)}
    ${txt(360, 304, 'მრიცხველი და მნიშვნელი ერთსა და იმავე რაოდენობას ყოფს', 14.5, C.dark, 500)}`,

  decimal: (k) => `
    ${['ათ.', 'ერთ.', ',', 'მეათ.', 'მეას.'].map((h, i) => `<rect x="${130 + i * 96}" y="150" width="92" height="48" rx="10" fill="${i === 2 ? '#fff' : C.soft}" stroke="${C.line}" stroke-width="2"/>${txt(176 + i * 96, 181, h, 17, i === 2 ? C.rose : C.dark, 800)}`).join('')}
    ${['3', '7', ',', '4', '5'].map((d, i) => `<g transform="translate(${176 + i * 96},250)"><rect x="-30" y="-22" width="60" height="44" rx="10" fill="${i === 2 ? C.rose : C.teal}"><animate attributeName="opacity" values=".35;1;.35" dur="${2.6 + k}s" begin="${i * .3}s" repeatCount="indefinite"/></rect>${txt(0, 9, d, 23, '#fff', 800)}</g>`).join('')}
    ${txt(360, 120, '37,45', 30, C.teal, 800)}
    ${txt(360, 310, 'თანრიგები მძიმიდან მარცხნივ და მარჯვნივ ითვლება', 15, C.dark, 500)}`,

  mixed: (k) => `
    ${txt(360, 118, 'წილადი ↔ ათწილადი ↔ პროცენტი', 19, C.deep, 800)}
    ${[['1/4', C.teal], ['0,25', C.violet], ['25%', C.green]].map(([s, c], i) => `<g transform="translate(${180 + i * 180},210)"><rect x="-62" y="-42" width="124" height="84" rx="18" fill="${c}"><animate attributeName="opacity" values=".45;1;.45" dur="${3 + k}s" begin="${i * .55}s" repeatCount="indefinite"/></rect>${txt(0, 11, s, 24, '#fff', 800)}</g>`).join('')}
    <path d="M 250 210 L 300 210" stroke="${C.deep}" stroke-width="4" stroke-dasharray="8 8"><animate attributeName="stroke-dashoffset" values="16;0" dur="1s" repeatCount="indefinite"/></path>
    <path d="M 430 210 L 480 210" stroke="${C.deep}" stroke-width="4" stroke-dasharray="8 8"><animate attributeName="stroke-dashoffset" values="16;0" dur="1s" repeatCount="indefinite"/></path>
    ${txt(360, 306, 'ერთი და იგივე მნიშვნელობის სამი ჩანაწერი', 15, C.dark, 500)}`,

  money: (k) => `
    ${txt(360, 118, 'ბიუჯეტი: 60 ₾', 26, C.teal, 800)}
    <rect x="110" y="152" width="500" height="44" rx="14" fill="${C.soft}" stroke="${C.line}" stroke-width="2"/>
    <rect x="110" y="152" width="0" height="44" rx="14" fill="${C.teal}"><animate attributeName="width" values="0;300;300;0" keyTimes="0;.4;.85;1" dur="${4 + k}s" repeatCount="indefinite"/></rect>
    <rect x="410" y="152" width="0" height="44" rx="14" fill="${C.violet}"><animate attributeName="width" values="0;200;200;0" keyTimes="0;.55;.85;1" dur="${4 + k}s" repeatCount="indefinite"/></rect>
    ${txt(260, 181, '30 ₾', 18, '#fff', 800)}${txt(510, 181, '20 ₾', 18, '#fff', 800)}
    ${[[150, C.sun, '₾'], [270, C.soft, '₾'], [390, C.sun, '₾'], [510, C.soft, '₾']].map(([x, c], i) => `<circle cx="${x}" cy="258" r="24" fill="${c}" stroke="${C.line}" stroke-width="2"><animate attributeName="cy" values="258;244;258" dur="${2 + i * .25}s" repeatCount="indefinite"/></circle>${txt(x, 265, '₾', 18, c === C.soft ? C.dark : '#fff', 800)}`).join('')}
    ${txt(360, 314, 'შემოსავალი, ხარჯი და დაზოგვა', 15, C.dark, 500)}`,

  multistep: (k) => `
    ${txt(360, 118, '2 + 3 × (8 − 2²)', 26, C.teal, 800)}
    ${[['ფრჩხილი', '8 − 4 = 4', C.teal], ['ხარისხი', '2² = 4', C.violet], ['გამრავლება', '3 × 4 = 12', C.green], ['შეკრება', '2 + 12 = 14', C.rose]].map(([label, val, c], i) => `<g transform="translate(${110 + i * 172},204)"><rect x="-76" y="-34" width="152" height="68" rx="14" fill="${C.soft}" stroke="${c}" stroke-width="3"><animate attributeName="opacity" values=".35;1;.35" dur="${3.6 + k}s" begin="${i * .65}s" repeatCount="indefinite"/></rect>${txt(0, -8, label, 14, c, 800)}${txt(0, 18, val, 16, C.dark, 700)}</g>`).join('')}
    ${txt(360, 306, 'ოპერაციების რიგი პასუხს ცვლის', 15, C.dark, 500)}`,

  measure: (k) => `
    ${txt(360, 118, '1 მ = 100 სმ', 28, C.teal, 800)}
    <rect x="120" y="164" width="480" height="34" rx="10" fill="${C.soft}" stroke="${C.line}" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<line x1="${130 + i * 58}" y1="172" x2="${130 + i * 58}" y2="188" stroke="${C.dark}" stroke-width="2"/>${txt(130 + i * 58, 218, String(i * 50), 12.5, C.dark, 600)}`).join('')}
    <rect x="130" y="174" width="0" height="14" rx="5" fill="${C.teal}"><animate attributeName="width" values="0;174;0" dur="${3.8 + k}s" repeatCount="indefinite"/></rect>
    ${[['კმ', '1000 მ'], ['სთ', '60 წთ'], ['კგ', '1000 გ']].map(([u, eq], i) => `<g transform="translate(${170 + i * 190},270)"><rect x="-74" y="-22" width="148" height="44" rx="12" fill="${C.mint}"/>${txt(0, 7, u + ' = ' + eq, 17, C.deep, 800)}</g>`).join('')}
    ${txt(360, 324, 'ერთეულის გარდაქმნა: გაამრავლე ან გაყავი', 14, C.dark, 500)}`,

  chance: (k) => `
    <circle cx="240" cy="190" r="88" fill="${C.soft}" stroke="${C.teal}" stroke-width="5"/>
    ${[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2 - Math.PI / 2; const x = 240 + Math.cos(a) * 62; const y = 190 + Math.sin(a) * 62; return txt(x, y + 7, ['1', '2', '3'][i], 22, C.teal, 800); }).join('')}
    <g><animateTransform attributeName="transform" type="rotate" from="0 240 190" to="360 240 190" dur="${5 + k * 2}s" repeatCount="indefinite"/>
      <line x1="240" y1="190" x2="240" y2="116" stroke="${C.rose}" stroke-width="6" stroke-linecap="round"/>
    </g>
    <circle cx="240" cy="190" r="10" fill="${C.deep}"/>
    ${txt(540, 150, '3 ტოლი შედეგი', 19, C.dark, 700)}
    ${txt(540, 196, 'P(2) = 1/3', 28, C.teal, 800)}
    ${txt(540, 240, 'დიაპაზონი 1–6', 16, C.dark, 600)}
    ${txt(360, 314, 'ალბათობა = ხელსაყრელი შედეგები / ყველა შედეგი', 15, C.dark, 500)}`,

  area: (k) => `
    <g transform="translate(210,190)">
      <polygon points="-110,-40 80,-80 140,-20 -50,20" fill="${C.soft}" stroke="${C.teal}" stroke-width="4"/>
      <polygon points="-110,-40 80,-80 140,-20 -50,20" fill="none" stroke="${C.line}" stroke-width="2" stroke-dasharray="6 6"><animate attributeName="stroke-dashoffset" values="24;0" dur="${2 + k}s" repeatCount="indefinite"/></polygon>
      <rect x="-110" y="20" width="190" height="50" fill="${C.mint}" stroke="${C.teal}" stroke-width="3"/>
      <line x1="-110" y1="-40" x2="80" y2="-80" stroke="${C.deep}" stroke-width="4"/>
      ${txt(-2, 57, 'სიგრძე × სიგანე × სიმაღლე', 16, C.deep, 800)}
    </g>
    <rect x="500" y="130" width="150" height="120" rx="16" fill="${C.soft}" stroke="${C.teal}" stroke-width="2.5"/>
    ${txt(575, 168, 'V = S × h', 22, C.teal, 800)}
    ${txt(575, 200, 'S = 6 × 4 = 24', 15, C.dark, 700)}
    ${txt(575, 226, 'V = 24 × 5 = 120', 15, C.dark, 700)}
    ${txt(360, 316, 'მართკუთხა პრიზმის მოცულობა', 15, C.dark, 500)}`,
});
anims.number = anims.numbers;

mkdirSync('public/lessons/g3', { recursive: true });
let count = 0;
for (const item of lessons) {
  const m = item.id.match(/^g3-u(\d+)-l(\d+)/);
  const unit = m ? Number(m[1]) : 20;
  const n = m ? Number(m[2]) : 1;
  const key = item.visual || 'review';
  const body = (anims[key] || anims.review)((n - 1) / 4);
  const label = `${item.title} — ანიმაციური დემონსტრაცია`;
  writeFileSync(`public/lessons/g3/${item.id}.svg`, card(unit, item.title, body, label));
  count++;
}
console.log(`wrote ${count} Grade 3 visuals`);
