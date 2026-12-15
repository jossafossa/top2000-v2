import { language, type Language } from "./language";

const NOUNS = {
  song: { en: ["song", "songs"], nl: ["nummer", "nummers"] },
  artist: { en: ["artist", "artists"], nl: ["artiest", "artiesten"] },
  year: { en: ["year", "years"], nl: ["jaar", "jaar"] },
  time: { en: ["time", "times"], nl: ["keer", "keer"] },
  place: { en: ["place", "places"], nl: ["plek", "plekken"] },
  break: { en: ["break", "breaks"], nl: ["pauze", "pauzes"] },
} satisfies Record<string, Record<Language, [string, string]>>;

export type Noun = keyof typeof NOUNS;

export const getNoun = (amount: number, noun: Noun) =>
  NOUNS[noun][language][amount === 1 ? 0 : 1];

/** "1 song", "2 songs" */
export const formatAmount = (amount: number, noun: Noun) =>
  `${amount} ${getNoun(amount, noun)}`;
