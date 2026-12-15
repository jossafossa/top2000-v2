import { stripDiacritics } from "./stripDiacritics";

export const simplify = (text: string) =>
  stripDiacritics(text.toLowerCase())
    .replaceAll("ø", "o") // not a diacritic, so it survives the step above
    .replaceAll(/\s/g, "");

export function searchBy<T>(items: T[], searchQuery: string, keys: (keyof T)[]) {
  const query = simplify(searchQuery);
  if (!query) return items;

  return items.filter((item) =>
    keys.some((key) => simplify(String(item[key])).includes(query))
  );
}
