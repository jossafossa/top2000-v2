import type { SortKey } from "./sortBy";
import { YEARS } from "./years";

/** A stat is the top of one of the lists, with a filter and a sorting */
export type Stat = {
  title: string;
  description: string;
  sort: SortKey;
  /** Turns the sorting around */
  isReversed?: boolean;
  show?: string;
};

type YearStat = Stat & {
  /** Songs that left are only in the list of the year before */
  isYearBefore?: boolean;
};

export const getYearStats = (yearBefore: string): YearStat[] => [
  {
    title: "Longest time away",
    description: "Back in the list after the longest break",
    sort: "yearsAway",
    show: "back",
  },
  {
    title: "Biggest climbers",
    description: `Most places won since ${yearBefore}`,
    sort: "change",
    show: "stayed",
  },
  {
    title: "Biggest drops",
    description: `Most places lost since ${yearBefore}`,
    sort: "change",
    isReversed: true,
    show: "stayed",
  },
  {
    title: "Highest new songs",
    description: "Never in the list before",
    sort: "position",
    show: "new",
  },
  {
    title: "Late bloomers",
    description: "Higher than ever, after all those years",
    sort: "times",
    show: "best",
  },
  {
    title: "End of an era",
    description: "Gone after the most years in a row",
    sort: "streak",
    show: "leaving",
    isYearBefore: true,
  },
  {
    title: "Highest songs that left",
    description: `In the list of ${yearBefore}, but not anymore`,
    sort: "position",
    show: "leaving",
    isYearBefore: true,
  },
  {
    title: "Did not move",
    description: `In the same place as in ${yearBefore}`,
    sort: "position",
    show: "unmoved",
  },
];

export const YEAR_ARTIST_STATS: Stat[] = [
  {
    title: "Most songs",
    description: "Artists with the most songs in the list",
    sort: "amountOfSongs",
  },
  {
    title: "Artists on the rise",
    description: "Most extra songs since the year before",
    sort: "extraSongs",
  },
];

export const SONG_STATS: Stat[] = [
  {
    title: "Longest break",
    description: "Away for the most years before coming back",
    sort: "longestBreak",
  },
  {
    title: "Most breaks",
    description: "Most times out of the list and back again",
    sort: "comebacks",
  },
  {
    title: "Number ones",
    description: "Most years on top of the list",
    sort: "numberOnes",
  },
  {
    title: "Always second best",
    description: "Most years in the top 10, but never number 1",
    sort: "topTens",
    show: "never-first",
  },
  {
    title: "Highest debuts",
    description: `Highest first time in the list, after ${YEARS[YEARS.length - 1]}`,
    sort: "debutPosition",
    show: "later",
  },
  {
    title: "Only way is up",
    description: "Most years in a row with a higher position",
    sort: "longestClimb",
  },
  {
    title: "Biggest climbs",
    description: "Most places won in one year",
    sort: "biggestClimb",
  },
  {
    title: "Biggest drops",
    description: "Most places lost in one year",
    sort: "biggestDrop",
  },
  {
    title: "Rock solid",
    description: "In every list, with the smallest difference in position",
    sort: "range",
    isReversed: true,
    show: "always",
  },
  {
    title: "Roller coasters",
    description: "Biggest difference between best and worst position",
    sort: "range",
  },
  {
    title: "One year wonders",
    description: "Highest songs that were in the list only once",
    sort: "bestPosition",
    show: "once",
  },
  {
    title: "One song is enough",
    description: "Most years in the list as the only song of the artist",
    sort: "times",
    show: "only-song",
  },
];

export const ARTIST_STATS: Stat[] = [
  {
    title: "Greatest artists",
    description: "2000 points for a number 1, down to 1 point for number 2000",
    sort: "points",
  },
  {
    title: "Most songs",
    description: "Artists with the most different songs",
    sort: "amountOfSongs",
  },
];
