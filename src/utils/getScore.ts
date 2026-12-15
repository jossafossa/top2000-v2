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
    detail: isNew ? "new" : `${position + change} to ${position}`,
  }),
  yearsAway: ({ yearsAway = 0, lastYear }) => ({
    value: formatAmount(yearsAway, "year"),
    detail: yearsAway ? `last in ${lastYear}` : "away",
  }),
  times: ({ times = 0 }) => ({
    value: formatAmount(times, "time"),
    detail: "in the list",
  }),
  streak: ({ streak = 0 }) => ({
    value: formatAmount(streak, "year"),
    detail: "in a row",
  }),
};

const SONG_SCORES: Scores<EnhancedTrack> = {
  position: ({ averagePosition }) => ({
    value: String(averagePosition),
    detail: "on average",
  }),
  bestPosition: ({ bestPosition, bestYear }) => ({
    value: `#${bestPosition}`,
    detail: `in ${bestYear}`,
  }),
  debutPosition: ({ debutPosition, debutYear }) => ({
    value: `#${debutPosition}`,
    detail: `in ${debutYear}`,
  }),
  times: ({ times }) => ({
    value: formatAmount(times, "time"),
    detail: "in the list",
  }),
  comebacks: ({ comebacks, times }) => ({
    value: formatAmount(comebacks, "break"),
    detail: `${formatAmount(times, "time")} in the list`,
  }),
  longestBreak: ({ longestBreak, longestBreakYears }) => ({
    value: formatAmount(longestBreak, "year"),
    detail: longestBreakYears || "never away",
  }),
  numberOnes: ({ numberOnes }) => ({
    value: formatAmount(numberOnes, "time"),
    detail: "at number 1",
  }),
  topTens: ({ topTens, bestPosition }) => ({
    value: formatAmount(topTens, "year"),
    detail: `best #${bestPosition}`,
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
    detail: longestClimbYears || "never up",
  }),
  range: ({ range, bestPosition, worstPosition }) => ({
    value: formatAmount(range, "place"),
    detail: `#${bestPosition} to #${worstPosition}`,
  }),
  totalChange: ({ totalChange }) => ({
    value: String(totalChange),
    detail: "places in total",
  }),
  averageChange: ({ averageChange }) => ({
    value: String(averageChange),
    detail: "places per year",
  }),
};

const ARTIST_SCORES: Scores<Artist> = {
  amountOfSongs: ({ amountOfSongs, bestPosition }) => ({
    value: formatAmount(amountOfSongs, "song"),
    detail: `best #${bestPosition}`,
  }),
  extraSongs: ({ extraSongs = 0, amountOfSongs }) => ({
    value: extraSongs > 0 ? `+${extraSongs}` : String(extraSongs),
    detail: `${amountOfSongs - extraSongs} to ${formatAmount(amountOfSongs, "song")}`,
  }),
  points: ({ points, amountOfSongs }) => ({
    value: points.toLocaleString("en"),
    detail: `points, ${formatAmount(amountOfSongs, "song")}`,
  }),
  bestPosition: ({ bestPosition, amountOfSongs }) => ({
    value: `#${bestPosition}`,
    detail: formatAmount(amountOfSongs, "song"),
  }),
};

const formatMove = (positions: Record<string, number>, year: string) =>
  year
    ? `${positions[Number(year) - 1]} to ${positions[year]}, ${year}`
    : "never";

/** Undefined when the position says enough */
export const getYearScore = (track: RankedTrack, sortType: SortKey) =>
  YEAR_SCORES[sortType]?.(track);

export const getSongScore = (song: EnhancedTrack, sortType: SortKey) =>
  (SONG_SCORES[sortType] ?? SONG_SCORES.position!)(song);

export const getArtistScore = (artist: Artist, sortType: SortKey) =>
  (ARTIST_SCORES[sortType] ?? ARTIST_SCORES.amountOfSongs!)(artist);
