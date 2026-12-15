export type SortKey =
  | "position"
  | "title"
  | "artist"
  | "change"
  | "totalChange"
  | "averageChange"
  | "bestPosition"
  | "amountOfSongs";

/** Sorted the other way around, so the biggest comes first */
const BIGGEST_FIRST: SortKey[] = [
  "change",
  "totalChange",
  "averageChange",
  "amountOfSongs",
];

export function sortBy<T extends { [key in SortKey]?: string | number }>(
  items: T[],
  key: SortKey,
  ascending: boolean
) {
  const sign = ascending === BIGGEST_FIRST.includes(key) ? -1 : 1;

  return [...items].sort((a, b) => {
    const left = a[key];
    const right = b[key];

    if (left === undefined || right === undefined) return 0;
    if (left > right) return sign;
    if (left < right) return -sign;
    return 0;
  });
}
