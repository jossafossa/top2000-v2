import { searchBy } from "./searchBy";

/** Searches the texts. A number also finds that position, above everything else */
export const searchByPosition = <T extends { position: number }>(
  items: T[],
  searchQuery: string,
  keys: (keyof T)[]
) => {
  const found = searchBy(items, searchQuery, keys);
  const query = searchQuery.trim();
  if (!/^\d+$/.test(query)) return found;

  const isPosition = ({ position }: T) => position === Number(query);
  return [
    ...items.filter(isPosition),
    ...found.filter((item) => !isPosition(item)),
  ];
};
