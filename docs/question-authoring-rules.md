# Question authoring rules (structured questions)

Use these rules for every question, whether a person writes it or an LLM writes it.
The app validates every question in code before a student sees it. A question that
fails is hidden, and the rejection is logged with the template id, grade, skill
and error codes.

## Structured data (required)

Every question uses this shape (see `src/practice/structured/types.ts`):

| Field | Rule |
| --- | --- |
| `type` | One of: `single-choice`, `multi-select`, `matching`, `ordering`, `number`, `expression`, `tap-diagram`, `code`. |
| `grade` | Grade 1–9. |
| `topicId`, `subtopicId` | Must exist in the curriculum. |
| `skill` | Exact curriculum subtopic title. |
| `prompt` | One clear task. Do not paste item lists, option letters or the answer into the prompt. Keep it under ~220 characters. |
| `items` | Left-column items for matching, or items to arrange for ordering. At least 2. |
| `matchChoices` | Right-column choices for matching. At least 2. |
| `choices` | Options for single/multi-select. The correct choice has no `mistake` tag. Every wrong choice MUST have a `mistake` tag and should have feedback. |
| `correctAnswer` | Canonical answer for the type. Matching: `itemIndex:choiceIndex` pairs joined with `\|`. Ordering: array in correct order. Multicorrect: array of choice ids. |
| `hint` | One short nudge that does not give away the answer. Required. |
| `explanation` | Explain WHY the correct answer is right. It must not only repeat the answer. Required. |
| `interaction` | Required for `tap-diagram`; reuse the existing interaction specs. |
| `code` | Required for `code`: `language` (`python` or `sql`), `starter`, `solution`, and at least one `{ input, expected }` test. |

## Wrong choices and mistake tags

Wrong choices are not random. Build each from a realistic student mistake, then tag it:

`sign-error`, `off-by-one`, `operation-slip`, `place-value`, `rounding`, `unit-slip`, `swapped-coordinates`, `wrong-formula`, `wrong-category`, `partial-set`, `swapped-order`, `wrong-match`, `syntax-error`, `generic`.

Examples:
- `-5` when the answer is `5` → `sign-error`
- `6` when the answer is `7` → `off-by-one`
- `0.5` when the answer is `5` → `place-value`
- first and second coordinates exchanged → `swapped-coordinates`
- missed one element of an answer set → `partial-set`
- wrong order of operations or sequence → `swapped-order`

Do not use "სხვა" (other) as a placeholder choice. Never make a question with only one real option.

## Question types and answer shapes

- **single-choice**: 3–4 distinct options; answer is one option text. No `სხვა`. No duplicated option texts. If the prompt contains an unambiguous arithmetic expression `a op b`, exactly one option and the key must equal that value.
- **multi-select**: at least one correct and one wrong option; every wrong option tagged; the marked set must equal the correct set.
- **matching**: prompt asks to match. Items and choices are separate arrays. The key covers every item with a valid choice index. Do not cram the lists into the prompt.
- **ordering**: items are separate; the key is a full permutation (1-based display indices).
- **number / expression**: typed answer; no options shown. Match the wording to typing ("ჩაწერე", "გამოთვალე").
- **tap-diagram**: reuse an existing interaction (`plane`, `pick`, `bins`, `math-fields`, etc.). The answer is the interaction's canonical answer string.
- **code**: Python or SQL. SQL compares case-insensitively and ignores trailing semicolons; Python compares normalised whitespace and line breaks.

## Validation rules (hard errors)

The validator (`src/practice/structured/validate.ts`) rejects a question when any of these hold:

- empty prompt, unresolved `{placeholder}`, missing hint or explanation;
- explanation equals the answer text;
- "სხვა" filler, duplicated options, only one real choice, answer not in options;
- single-choice without exactly one untagged correct choice, or wrong choice without a known mistake tag;
- multi-select correct set empty or equals all options;
- matching has fewer than 2 items/choices, duplicate items/choices, or an invalid/partial key;
- ordering has fewer than 2 items or a non-permutation key;
- arithmetic `a op b` key mismatch, or several options equal the computed value;
- prompt is crammed (option letters, numbered lists or `ვარიანტები:` inside the prompt);
- wording asks for a different answer type (e.g. "შეუსაბამე" with a single-choice prompt, "ჩაწერე" with choice options, ordering prompt as choice);
- answer text is written verbatim in the prompt (except natural question/premise uses);
- skill does not match the curriculum subtopic title;
- code question missing language, solution or tests;
- tap-diagram question missing an interaction spec.

## LLM instructions

When an LLM writes questions, put these rules in its system prompt:

1. Return JSON that matches the structured schema above. Use the exact curriculum subtopic id and title.
2. Use only the requested question type. Match the verb to the type: "აირჩიე" for choice/multi-select, "შეუსაბამე" for matching, "დაალაგე" for ordering, "ჩაწერე/გამოთვალე" for number/expression, "დაწერე კოდი" for code.
3. Build every wrong choice from a named mistake tag. Include short Georgian feedback for each wrong choice that explains the misconception.
4. Write a hint that guides without revealing the answer. Write an explanation that shows the reasoning and is not just the answer.
5. Do not use "სხვა", do not repeat options, do not put item lists or option letters in the prompt, and never write the answer text in the prompt.
6. For number/expression/code, check the key with code or a careful second pass. For arithmetic `a op b`, the key must equal the computed result.
7. For matching/ordering, keep each item/choice separate in arrays. The key must cover every item exactly once.
8. Keep Georgian text natural. List any new Georgian string for proofreading.
9. The app still validates every generated question in code. Do not rely on the prompt alone; rejected questions are hidden and logged.
