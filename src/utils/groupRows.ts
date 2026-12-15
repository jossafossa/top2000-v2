export type ListRow<T> =
  | { type: "heading"; group: number }
  | { type: "item"; item: T; index: number };

/** Adds a heading where the group changes. Without groups there are only items */
export const groupRows = <T>(
  items: T[],
  getGroup?: (item: T) => number | undefined
): ListRow<T>[] => {
  let current: number | undefined;

  return items.flatMap((item, index): ListRow<T>[] => {
    const group = getGroup?.(item);
    const row = { type: "item" as const, item, index };
    if (group === undefined || group === current) return [row];

    current = group;
    return [{ type: "heading", group }, row];
  });
};
