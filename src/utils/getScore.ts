import { t } from "./translate";
import { language } from "./language";
import type { Artist, EnhancedTrack, RankedTrack } from "@assets/Top2000Api";
import { formatAmount } from "./formatAmount";
import type { SortKey } from "./sortBy";

/** What an item is sorted on, to show in the list */
export type Score = {
  value: string;
  detail?: string;
};

type Scores<T> = Partial<Record<SortKey, (item: T) => Score>>;

const YEAR_SCORES: Scores<RankedTrack> = {
  change: ({ change = 0, position, isNew }) => ({
    value: change > 0 ? `+${change}` : String(change),
    detail: isNew
      ? t("new")
      : t("{previous} to {position}", {
          previous: position + change,
          position,
        }),
  }),
  yearsAway: ({ yearsAway = 0, lastYear }) => ({
    value: formatAmount(yearsAway, "year"),
    detail: lastYear && yearsAway
      ? t("last in {year}", { year: lastYear })
      : t("away"),
  }),
  times: ({ times = 0 }) => ({
    value: formatAmount(times, "time"),
    detail: t("in the list"),
  }),
  streak: ({ streak = 0 }) => ({
    value: formatAmount(streak, "year"),
    detail: t("in a row"),
  }),
};

const SONG_SCORES: Scores<EnhancedTrack> = {
  position: ({ averagePosition }) => ({
    value: averagePosition.toLocaleString(language, { useGrouping: false }),
    detail: t("on average"),
  }),
  bestPosition: ({ bestPosition, bestYear }) => ({
    value: `#${bestPosition}`,
    detail: t("in {year}", { year: bestYear }),
  }),
  debutPosition: ({ debutPosition, debutYear }) => ({
    value: `#${debutPosition}`,
    detail: t("in {year}", { year: debutYear }),
  }),
  times: ({ times }) => ({
    value: formatAmount(times, "time"),
    detail: t("in the list"),
  }),
  comebacks: ({ comebacks, times }) => ({
    value: formatAmount(comebacks, "break"),
    detail: t("{times} in the list", { times: formatAmount(times, "time") }),
  }),
  longestBreak: ({ longestBreak, longestBreakYears }) => ({
    value: formatAmount(longestBreak, "year"),
    detail: longestBreakYears || t("never away"),
  }),
  numberOnes: ({ numberOnes }) => ({
    value: formatAmount(numberOnes, "time"),
    detail: t("at number 1"),
  }),
  topTens: ({ topTens, bestPosition }) => ({
    value: formatAmount(topTens, "year"),
    detail: t("best #{position}", { position: bestPosition }),
  }),
  biggestClimb: ({ biggestClimb, biggestClimbYear, positions }) => ({
    value: `+${biggestClimb}`,
    detail: formatMove(positions, biggestClimbYear),
  }),
  biggestDrop: ({ biggestDrop, biggestDropYear, positions }) => ({
    value: `-${biggestDrop}`,
    detail: formatMove(positions, biggestDropYear),
  }),
  longestClimb: ({ longestClimb, longestClimbYears }) => ({
    value: formatAmount(longestClimb, "year"),
    detail: longestClimbYears || t("never up"),
  }),
  range: ({ range, bestPosition, worstPosition }) => ({
    value: formatAmount(range, "place"),
    detail: t("#{best} to #{worst}", {
      best: bestPosition,
      worst: worstPosition,
    }),
  }),
  totalChange: ({ totalChange }) => ({
    value: String(totalChange),
    detail: t("places in total"),
  }),
  averageChange: ({ averageChange }) => ({
    value: String(averageChange),
    detail: t("places per year"),
  }),
};

const ARTIST_SCORES: Scores<Artist> = {
  amountOfSongs: ({ amountOfSongs, bestPosition }) => ({
    value: formatAmount(amountOfSongs, "song"),
    detail: t("best #{position}", { position: bestPosition }),
  }),
  extraSongs: ({ extraSongs = 0, amountOfSongs }) => ({
    value: extraSongs > 0 ? `+${extraSongs}` : String(extraSongs),
    detail: t("{before} to {songs}", {
      before: amountOfSongs - extraSongs,
      songs: formatAmount(amountOfSongs, "song"),
    }),
  }),
  points: ({ points, amountOfSongs }) => ({
    value: points.toLocaleString(language),
    detail: t("points, {songs}", { songs: formatAmount(amountOfSongs, "song") }),
  }),
  bestPosition: ({ bestPosition, amountOfSongs }) => ({
    value: `#${bestPosition}`,
    detail: formatAmount(amountOfSongs, "song"),
  }),
};

const formatMove = (positions: Record<string, number>, year: string) =>
  year
    ? t("{previous} to {position}, {year}", {
        previous: positions[Number(year) - 1],
        position: positions[year],
        year,
      })
    : t("never");

/** Undefined when the position says enough */
export const getYearScore = (track: RankedTrack, sortType: SortKey) =>
  YEAR_SCORES[sortType]?.(track);

export const getSongScore = (song: EnhancedTrack, sortType: SortKey) =>
  (SONG_SCORES[sortType] ?? SONG_SCORES.position!)(song);

export const getArtistScore = (artist: Artist, sortType: SortKey) =>
  (ARTIST_SCORES[sortType] ?? ARTIST_SCORES.amountOfSongs!)(artist);
