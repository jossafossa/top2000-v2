import { t } from "./translate";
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
    title: t("Longest time away"),
    description: t("Back in the list after the longest break"),
    sort: "yearsAway",
    show: "back",
  },
  {
    title: t("Biggest climbers"),
    description: t("Most places won since {year}", { year: yearBefore }),
    sort: "change",
    show: "stayed",
  },
  {
    title: t("Biggest drops"),
    description: t("Most places lost since {year}", { year: yearBefore }),
    sort: "change",
    isReversed: true,
    show: "stayed",
  },
  {
    title: t("Highest new songs"),
    description: t("Never in the list before"),
    sort: "position",
    show: "new",
  },
  {
    title: t("Late bloomers"),
    description: t("Higher than ever, after all those years"),
    sort: "times",
    show: "best",
  },
  {
    title: t("End of an era"),
    description: t("Gone after the most years in a row"),
    sort: "streak",
    show: "leaving",
    isYearBefore: true,
  },
  {
    title: t("Highest songs that left"),
    description: t("In the list of {year}, but not anymore", { year: yearBefore }),
    sort: "position",
    show: "leaving",
    isYearBefore: true,
  },
  {
    title: t("Did not move"),
    description: t("In the same place as in {year}", { year: yearBefore }),
    sort: "position",
    show: "unmoved",
  },
];

export const YEAR_ARTIST_STATS: Stat[] = [
  {
    title: t("Most songs"),
    description: t("Artists with the most songs in the list"),
    sort: "amountOfSongs",
  },
  {
    title: t("Artists on the rise"),
    description: t("Most extra songs since the year before"),
    sort: "extraSongs",
  },
];

export const SONG_STATS: Stat[] = [
  {
    title: t("Longest break"),
    description: t("Away for the most years before coming back"),
    sort: "longestBreak",
  },
  {
    title: t("Most breaks"),
    description: t("Most times out of the list and back again"),
    sort: "comebacks",
  },
  {
    title: t("Number ones"),
    description: t("Most years on top of the list"),
    sort: "numberOnes",
  },
  {
    title: t("Always second best"),
    description: t("Most years in the top 10, but never number 1"),
    sort: "topTens",
    show: "never-first",
  },
  {
    title: t("Highest debuts"),
    description: t("Highest first time in the list, after {year}", {
      year: YEARS[YEARS.length - 1],
    }),
    sort: "debutPosition",
    show: "later",
  },
  {
    title: t("Only way is up"),
    description: t("Most years in a row with a higher position"),
    sort: "longestClimb",
  },
  {
    title: t("Biggest climbs"),
    description: t("Most places won in one year"),
    sort: "biggestClimb",
  },
  {
    title: t("Biggest drops ever"),
    description: t("Most places lost in one year"),
    sort: "biggestDrop",
  },
  {
    title: t("Rock solid"),
    description: t("In every list, with the smallest difference in position"),
    sort: "range",
    isReversed: true,
    show: "always",
  },
  {
    title: t("Roller coasters"),
    description: t("Biggest difference between best and worst position"),
    sort: "range",
  },
  {
    title: t("One year wonders"),
    description: t("Highest songs that were in the list only once"),
    sort: "bestPosition",
    show: "once",
  },
  {
    title: t("One song is enough"),
    description: t("Most years in the list as the only song of the artist"),
    sort: "times",
    show: "only-song",
  },
];

export const ARTIST_STATS: Stat[] = [
  {
    title: t("Greatest artists"),
    description: t("2000 points for a number 1, down to 1 point for number 2000"),
    sort: "points",
  },
  {
    title: t("Most songs"),
    description: t("Artists with the most different songs"),
    sort: "amountOfSongs",
  },
];
