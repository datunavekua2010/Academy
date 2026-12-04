# Grade 2 placement preview

The Grade 2 diagnostic is a fixed, 25-question **preview**. It reuses the Grade 1
preview contract (`src/learning-path/PlacementDiagnostic.tsx`) and adds no new
backend, account storage or purchase logic.

## Content

- Items live in `src/learning-path/grade2-test.ts`.
- The questions were supplied by the product owner in English; the Georgian wording
  is a translation and should be reviewed by a Georgian-speaking teacher.
- Correct answers were checked by hand and are asserted in
  `tests/grade2-placement-flow.test.tsx`:
  1 B, 2 C, 3 B, 4 C, 5 B, 6 B, 7 C, 8 A, 9 C, 10 B, 11 C, 12 A, 13 C, 14 A,
  15 B, 16 C, 17 B, 18 B, 19 B, 20 B, 21 C, 22 C, 23 B, 24 B, 25 C (A–D as in the
  original English ordering).
- Option order was shuffled so the key is spread across all four positions
  (7 A, 7 B, 6 C, 5 D). The original test had 12 B, 10 C, 3 A and no D.
- Scoring is 4 points per item for internal signals only. Points, percentages and
  correctness are never shown to the student.

## Placement order

All five sections weight equally (5 items each). Topic sections are a tentative
instructional grouping, not an official curriculum mapping:

| Topics | Section |
| --- | --- |
| `g2-ricxvebi100`, `g2-datvla-mimdevroba`, `g2-shedareba-dalageba`, `g2-damrgvaleba` | numbers |
| `g2-ertnishna-moqmedebebi`, `g2-ornishna-sekreba`, `g2-ornishna-gamokleba`, `g2-raodenobis-modelebi` | operations |
| `g2-mravalnabijiani-amocanebi` | problems |
| `g2-gazomva-geometria`, `g2-dro`, `g2-wiladebi` | geometry |
| `g2-kanonzomiereba-logika` | reasoning |

`g2-monacemebi-albatoba` and `g2-fuli` have no items; they keep curriculum order
between the weak and strong groups. A section counts as strong only when all five
items in it are correct; if every section is strong the curriculum order is kept.

## Where it appears

- `/student/diagnostic/grade-2` (and `/preview/student/diagnostic/grade-2`).
- The Grade 2 learning path panel in the dashboard switcher.
- The landing "სადიაგნოსტიკო ტესტი" selector now marks I and II as preview-ready and
  links to parent registration; III–VIII still say the assessment is unavailable.

## Limits (unchanged from Grade 1)

- Answers live in component state; only the ordered topic IDs are written to
  `sessionStorage` under `axiom.preview.grade2.path.v1`.
- Answer keys and scoring run in the browser, so this is not tamper-resistant.
- No purchase verification, entitlement, account persistence or server-side
  scoring exists; the result screen says the path is created but not accessible.
- The 25-question set is not a validated Grade 2 curriculum assessment; the
  strand mapping has not been checked against the Georgian national curriculum.
