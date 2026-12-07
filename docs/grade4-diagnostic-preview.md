# Grade 4 placement preview

Fixed, 25-question **preview** on the shared `PlacementDiagnostic` component.
No backend, account storage or purchase logic.

## Content

- Items: `src/learning-path/grade4-test.ts`.
- Supplied in English by the product owner; Georgian wording is a translation and
  needs a teacher's review.
- **Q8 and Q9 were mis-keyed in my first draft and are fixed.** Q8: 245 x 28 =
  6 860, not 6 960. Q9: 1 248 / 24 = 52, not 48. Both are now asserted in
  `tests/grade4-placement-flow.test.tsx`.
- **Q4 was corrected.** Every supplied option rounded to 47,000 or 49,000, so no
  option rounded to 48,000. Option D changed from 48,750 to **48,460**, which
  rounds to 48,000. Options B and C remain near-misses (48,620 → 49,000;
  47,499 → 47,000).
- Answers verified by hand: 60 000; 33 743; 31 325; 48 460; 35 191; 9 022; 567;
  6 860; 52; 71; 9/12; 4/10; 0.35; 4 pieces; 0.8 = 0.80; 126 cm²; 256 cm²;
  obtuse; 4 350 m; 82 m; 1 149; 51; 227.5 km; 162; 27.
- Options rotated so the key spreads across A–D: A 6, B 7, C 7, D 5.
- 4 points per item internally only; no score, percentage or correctness shown.

## Sections and topics

| Section | Items | Topics (tentative) |
| --- | --- | --- |
| numbers | 5 | `g4-ricxvebi-sistemebi` |
| operations | 5 | `g4-shekreba-gamokleba`, `g4-gamravleba`, `g4-gayofa` |
| fractions | 5 | `g4-tsiladebi`, `g4-atwiladebi` |
| geometry | 5 | `g4-gazomva`, `g4-geometria` |
| problems | 5 | `g4-mravalsapexuriani-amocanebi`, `g4-shedarebiti-amocanebi`, `g4-dro`, `g4-sichkare-mandzili` |
| algebra | 1 | `g4-algebra` |
| reasoning | 2 | `g4-logika`, `g4-kanonzomierebebi` |

`g4-monacemta-analizi` (data), `g4-finansuri-tsigniereba-fuli` (money) and
`g4-albatoba` (probability) have no items; they keep curriculum order.

## Known weakness

Sections are uneven in size: numbers and algebra have 5 and 1 items respectively,
so one algebra mistake outweighs one numbers mistake five-to-one. The five main
curriculum strands are 5 items each, which is better balanced than Grade 3, but
algebra and reasoning are thin. Do not use per-section accuracy for anything
beyond ordering without fixing this.

## Where it appears

- `/student/diagnostic/grade-4` and `/preview/student/diagnostic/grade-4`.
- Grade 4 learning path panel.
- Landing selector: I–IV preview-ready; V–VIII unavailable.

## Limits

Same as Grades 1–3: `sessionStorage` only (`axiom.preview.grade4.path.v1`),
browser-side keys, no purchase, entitlement, account persistence or server scoring.
