/** Usual constant of the method; softens the advantage of the first places. */
const K = 60;

/**
 * Merges several rankings into one (reciprocal rank fusion). It only looks at
 * positions, so scores on different scales can be combined.
 */
export function fuseRankings(rankings: string[][]): string[] {
  const scores = new Map<string, number>();
  for (const ranking of rankings) {
    ranking.forEach((id, index) => {
      scores.set(id, (scores.get(id) ?? 0) + 1 / (K + index + 1));
    });
  }
  return [...scores].sort(([, a], [, b]) => b - a).map(([id]) => id);
}
