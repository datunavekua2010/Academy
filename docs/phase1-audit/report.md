# Phase 1 exercise audit

Generated: 2026-12-30T17:56:25.027Z

## Key findings

- The main damage is the static Grade 9 bank (`g9-u01-…` to `g9-u18-…`, 900 templates). Every template returns the same question on all 50 samples.
- 381 Grade 9 templates use "სხვა" as a filler choice, so they have only one real option. Most matching tasks pack the items and the full answer into a single text string in the prompt and/or the answer option (for example `g9-u08-03-q4`, the point-to-quadrant task).
- 730 Grade 9 templates carry a skill label that does not match the curriculum subtopic they are filed under. Example: `g9-u08-03-q4` (point and quadrant) is in `u08-03`, whose curriculum skill is "ფუნქციის ჩაწერა და მნიშვნელობის გამოთვლა".
- The generated Grade 1–8 banks have far fewer problems, mostly wording requests ("ჩაწერე…") shown as multiple choice and some ordering tasks shown as choice.
- Arithmetic answer keys were recomputed in code for every unambiguous two-number expression: 0 mismatches and 0 questions with several correct numeric options. Multi-select options were checked separately: 0 missing/duplicate keys.
- `skill_suspect` is a low-confidence keyword heuristic for questions whose wording mentions another domain (often applied word problems). It is listed for review, not counted as a failure.


- Practice templates audited: **8315**; samples generated per template: **50** (total 414695).
- Stored lesson questions audited: **6504**.
- Templates with at least one failure: **0** (0.0%). Skill-keyword review candidates (not counted as failures): **200**.
- Stored lesson questions with at least one failure: **0** (0.0%). Skill-keyword review candidates: **69**.
- Templates that always return the same question (static): **941**.

## Template failures by category

| Category | Templates | Stored lesson questions |
| --- | ---: | ---: |
| other_filler | 0 | 0 |
| only_one_real_choice | 0 | 0 |
| duplicate_options | 0 | 0 |
| crammed_prompt | 0 | 0 |
| answer_in_prompt | 0 | 0 |
| wrong_type | 0 | 0 |
| skill_mismatch | 0 | 0 |
| skill_suspect | 200 | 69 |
| answer_key_mismatch | 0 | 0 |
| multiple_correct | 0 | 0 |
| missing_answer | 0 | 0 |
| static | 941 | n/a |

## Templates by grade

| Grade | Templates | With failures | Skill review candidates | Static |
| --- | ---: | ---: | ---: | ---: |
| 1 | 823 | 0 | 1 | 0 |
| 2 | 1068 | 0 | 10 | 0 |
| 3 | 764 | 0 | 13 | 0 |
| 4 | 1241 | 0 | 13 | 0 |
| 5 | 800 | 0 | 17 | 0 |
| 6 | 1097 | 0 | 17 | 1 |
| 7 | 822 | 0 | 30 | 0 |
| 8 | 800 | 0 | 35 | 40 |
| 9 | 900 | 0 | 64 | 900 |

## Stored lesson questions by grade

| Grade | Questions | With failures | Skill review candidates |
| --- | ---: | ---: | ---: |
| 1 | 240 | 0 | 2 |
| 2 | 240 | 0 | 1 |
| 3 | 960 | 0 | 12 |
| 4 | 984 | 0 | 6 |
| 5 | 960 | 0 | 8 |
| 6 | 960 | 0 | 7 |
| 7 | 960 | 0 | 0 |
| 8 | 960 | 0 | 29 |
| 9 | 240 | 0 | 4 |

## Templates by response kind

| Kind | Templates | With failures |
| --- | ---: | ---: |
| choice | 6387 | 0 |
| number | 868 | 0 |
| interactive | 720 | 0 |
| matching | 130 | 0 |
| polynomial | 62 | 0 |
| order | 40 | 0 |
| symbolic | 36 | 0 |
| factored | 22 | 0 |
| unknown | 17 | 0 |
| inequality | 17 | 0 |
| scientific | 9 | 0 |
| time | 4 | 0 |
| ratio | 3 | 0 |

## Example findings (up to 3 per category)

### skill_suspect

- `g3-px-u05-model-unknown` (grade 3): skill_suspect: prompt hits [fraction], skill hits [divisibility]: უცნობი გასაყოფის და გამყოფის პოვნა უცნობი კომპონენტები გაყოფაში გაყოფა
- `g5-px-u14-rect-area` (grade 5): skill_suspect: prompt hits [area], skill hits [quadrant]: სიბრტყე სახაზავით მანძილის პოვნა კოორდინატებით კოორდინატთა სიბრტყე
- `g6-px-u12-rectangle-area` (grade 6): skill_suspect: prompt hits [area], skill hits [quadrant, symmetry]: წერტილის პოვნა წერტილის პოვნა საკოორდინატო სიბრტყე და სიმეტრია

### static

- `g6-u13-q10` (grade 6): sample: გამოთვალე √1 296 ÷ 6.
- `g8-u01-01-q3` (grade 8): sample: შეავსე: 3/5 = □/20.
- `g8-u01-01-q4` (grade 8): sample: ყოველი მთელი რიცხვი რაციონალური რიცხვია.

## Files

- `docs/phase1-audit/templates.csv`: one row per template with flags, counts and first example.
- `docs/phase1-audit/lesson-questions.csv`: one row per stored lesson question with flags.
- `docs/phase1-audit/summary.json`: machine-readable totals.
- `docs/phase1-audit/examples.json`: examples per category.
