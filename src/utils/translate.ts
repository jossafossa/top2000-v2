import { language } from "./language";
import { nl } from "./nl";

export type Text = keyof typeof nl;

/** Translates an English text, and fills in values like {year} */
export const t = (text: Text, values: Record<string, string | number> = {}) =>
  (language === "nl" ? nl[text] : text).replace(/\{(\w+)\}/g, (match, name) =>
    String(values[name] ?? match)
  );
