export type SortKey =
  | "position"
  | "bestPosition"
  | "debutPosition"
  | "title"
  | "artist"
  | "change"
  | "totalChange"
  | "averageChange"
  | "amountOfSongs"
  | "extraSongs"
  | "points"
  | "times"
  | "streak"
  | "yearsAway"
  | "comebacks"
  | "longestBreak"
  | "numberOnes"
  | "topTens"
  | "biggestClimb"
  | "biggestDrop"
  | "longestClimb"
  | "range";

/** From low to high. Everything else starts with the biggest */
export const SMALLEST_FIRST: SortKey[] = [
  "position",
  "bestPosition",
  "debutPosition",
  "title",
  "artist",
];

export function sortBy<T extends { [key in SortKey]?: string | number }>(
  items: T[],
  key: SortKey,
  ascending: boolean
) {
  const sign = ascending === SMALLEST_FIRST.includes(key) ? 1 : -1;

  return [...items].sort((a, b) => {
    const left = a[key];
    const right = b[key];

    if (left === undefined || right === undefined) return 0;
    if (left > right) return sign;
    if (left < right) return -sign;
    return 0;
  });
}
