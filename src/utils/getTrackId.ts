import type { ApiTrack } from "@assets/Top2000Api";
import { stripDiacritics } from "./stripDiacritics";

// Removed one by one, in this order: the resulting ids are cached in localStorage
const IGNORED_WORDS = [
  "and",
  "the",
  "de",
  "en",
  "&",
  "n'",
  "ng",
  "pts",
  "part",
  "sta",
  "ster",
  "'m",
  "'em",
];

const slugify = (input: string) =>
  IGNORED_WORDS.reduce(
    (text, word) => text.replaceAll(word, ""),
    stripDiacritics(input.toLowerCase())
  )
    .replaceAll(/\(.*\)/g, "")
    .replaceAll(/[^a-z]/g, "")
    // sort letters alphabetically
    .split("")
    .sort()
    .join("");

export const getTrackId = ({ track }: ApiTrack) =>
  `${slugify(track.title)}${slugify(track.artist)}`;
