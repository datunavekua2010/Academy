# Grade 3 placement preview

Fixed, 25-question **preview** using the shared `PlacementDiagnostic` component.
No new backend, account storage or purchase logic.

## Content

- Items: `src/learning-path/grade3-test.ts`.
- Supplied by the product owner in English; the Georgian wording is a translation
  and needs a teacher's review.
- **Q22 was corrected.** As supplied it had no valid answer: "hundreds digit is
  twice the tens digit, ones digit is 3 more than tens, digits sum to 12" gives
  3b + (b + 3) = 12 with no whole-number solution. The question now reads "hundreds
  is twice the tens digit" without the impossible third constraint, and 426 is the
  unique valid answer.
- Option order shuffled so the key spans all four positions:
  A = 5, B = 8, C = 7, D = 5.
- 4 points per item, internal only. No score, percentage or correctness is shown.

## Sections and topics

| Section | Items | Topics (tentative) |
| --- | --- | --- |
| numbers | 5 | `g3-ricxvebi100`, `g3-tvla-mimdevrobebi`, `g3-damrgvaleba`, `g3-raodenobis-shedareba` |
| operations | 5 | `g3-ertnishna-moqmedebebi`, `g3-gamravleba`, `g3-gayofa` |
| problems | 7 | `g3-mravalmoqmedebiani`, `g3-gantolebebi` |
| fractions | 2 | `g3-wiladebi-shesavali` |
| geometry | 3 | `g3-gazomva-geometria`, `g3-dro-kalendari` |
| reasoning | 3 | `g3-kanonzomiereba-logika` |

`g3-fuli` (money) and `g3-monacemebi-albatoba` (data) have no items; they keep
curriculum order between weak and strong groups.

## Known weakness of the section mapping

Sections are not equally weighted: problems has 7 items and fractions has 2, so a
single mistakes carries very different weight per topic. Grade 1 and Grade 2 use
five equal sections; Grade 3 does not, because that is how the supplied test was
structured. Weight per topic rather than per section before this is used for
anything beyond ordering.

## Where it appears

- `/student/diagnostic/grade-3` and `/preview/student/diagnostic/grade-3`.
- Grade 3 learning path panel in the dashboard.
- Landing diagnostic selector: I, II, III now preview-ready; IV–VIII unavailable.

## Limits

Same as Grades 1 and 2: tab-only `sessionStorage` (`axiom.preview.grade3.path.v1`),
browser-side answer keys, no purchase, entitlement, account persistence or
server-side scoring.
