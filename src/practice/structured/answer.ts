/**
 * Answer normalisation for structured answer types (matching, code).
 * Kept separate from the session so the question validator and tests can use
 * the same rules as the runner.
 */

/** `itemIndex:choiceIndex` pairs joined by `|`; pair order does not matter. */
export function normalizeMatchingKey(value: string): string {
  return value
    .split('|')
    .map((pair) => pair.trim())
    .filter(Boolean)
    .sort()
    .join('|');
}

export function matchingKeysEqual(typed: string, expected: string): boolean {
  return normalizeMatchingKey(typed) === normalizeMatchingKey(expected);
}

/**
 * Code answers compare on their normalised source:
 *  - SQL: case-insensitive, whitespace collapsed, trailing semicolons removed;
 *  - Python: newlines and indentation kept, trailing spaces and repeated
 *    horizontal spacing trimmed.
 */
export function normalizeCodeAnswer(value: string, language?: 'python' | 'sql'): string {
  let text = value.trim().replace(/\r\n/g, '\n');
  if (language === 'sql') {
    text = text.replace(/;+\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
  } else {
    text = text
      .split('\n')
      .map((line) => line.replace(/\s+$/, ''))
      .join('\n')
      .replace(/[ \t]+/g, ' ')
      .trim();
  }
  return text;
}
