/** Shared types for the fixed, preview-only placement diagnostics. */
export type PlacementItem = {
  id: number;
  prompt: string;
  options: readonly [string, string, string, string];
  answer: number;
};

/**
 * Groups the 25 items into four-point sections. Results are never rendered;
 * this exists only to order topics for the preview path.
 */
export function scorePlacement(items: readonly PlacementItem[], answers: readonly number[]) {
  if (answers.length !== items.length || answers.some((value) => !Number.isInteger(value) || value < 0 || value > 4)) {
    throw new Error('Incomplete diagnostic');
  }
  const correct = answers.filter((value, index) => value === items[index].answer).length;
  return { points: correct * 4, correct };
}

/** Weakest first, strongest last; topics with no items keep curriculum order in between. */
export function orderByAccuracy<T extends { id: string }>(
  topics: readonly T[],
  ratios: Readonly<Record<string, number>>,
  strongAtOrAbove: number,
): T[] {
  const known = topics.filter((topic) => ratios[topic.id] !== undefined);
  if (known.length === 0) return [...topics];
  if (known.every((topic) => ratios[topic.id] >= strongAtOrAbove)) return [...topics];
  return topics
    .map((topic, index) => ({
      topic,
      index,
      ratio: ratios[topic.id] === undefined ? null : ratios[topic.id],
    }))
    .sort((a, b) => {
      const bucket = (ratio: number | null) => (ratio === null ? 1 : ratio >= strongAtOrAbove ? 2 : 0);
      return (
        bucket(a.ratio) - bucket(b.ratio) ||
        (a.ratio !== null && b.ratio !== null ? a.ratio - b.ratio : 0) ||
        a.index - b.index
      );
    })
    .map((entry) => entry.topic);
}
