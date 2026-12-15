export type SortKey =
  | "position"
  | "title"
  | "artist"
  | "change"
  | "totalChange"
  | "averageChange";

/** Sorted the other way around, so the biggest change comes first */
const BIGGEST_FIRST: SortKey[] = ["change", "totalChange", "averageChange"];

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
