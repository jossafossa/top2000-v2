import type { SortKey } from "./sortBy";
import { t } from "./translate";

export type SortOptions = Partial<Record<SortKey, string>>;

export const YEAR_SORT: SortOptions = {
  position: t("Position"),
  change: t("Change"),
  times: t("Times in the list"),
  streak: t("Years in a row"),
  yearsAway: t("Years away"),
  title: t("Title"),
  artist: t("Artist"),
};

export const SONG_SORT: SortOptions = {
  position: t("Average position"),
  bestPosition: t("Best position"),
  debutPosition: t("First position"),
  times: t("Times in the list"),
  numberOnes: t("Years at number 1"),
  topTens: t("Years in the top 10"),
  biggestClimb: t("Biggest climb"),
  biggestDrop: t("Biggest drop"),
  longestClimb: t("Years climbing in a row"),
  longestBreak: t("Longest break"),
  comebacks: t("Number of breaks"),
  range: t("Best to worst position"),
  totalChange: t("Total change"),
  averageChange: t("Average change"),
  title: t("Title"),
  artist: t("Artist"),
};

export const ARTIST_SORT: SortOptions = {
  amountOfSongs: t("Number of songs"),
  points: t("Points"),
  bestPosition: t("Best position"),
  artist: t("Name"),
};

/** One year has a year before it to compare with */
export const YEAR_ARTIST_SORT: SortOptions = {
  ...ARTIST_SORT,
  extraSongs: t("Extra songs"),
};
