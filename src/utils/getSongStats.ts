import { t } from "./translate";
/** How a song did in one year, compared to the years before it */
export type YearStats = {
  /** Number of years in the list, up to this one */
  times: number;
  /** Number of years in a row, up to this one */
  streak: number;
  /** Number of lists it missed before it came back this year */
  yearsAway: number;
  /** The last earlier year it was in the list */
  lastYear?: string;
  /** Higher than in all years before */
  isBestSoFar: boolean;
  /** Not in the list of the year after */
  isLeaving: boolean;
};

type Move = { amount: number; year: string };

export type SongStats = {
  history: Record<string, YearStats>;
  times: number;
  averagePosition: number;
  bestPosition: number;
  bestYear: string;
  worstPosition: number;
  /** Difference between the best and worst position */
  range: number;
  debutPosition: number;
  debutYear: string;
  numberOnes: number;
  topTens: number;
  /** Number of times it came back in the list */
  comebacks: number;
  longestBreak: number;
  longestBreakYears: string;
  biggestClimb: number;
  biggestClimbYear: string;
  biggestDrop: number;
  biggestDropYear: string;
  /** Years in a row with a higher position */
  longestClimb: number;
  longestClimbYears: string;
  totalChange: number;
  averageChange: number;
};

export const getSongStats = (positions: Record<string, number>): SongStats => {
  const years = Object.keys(positions);
  const history: Record<string, YearStats> = {};

  let total = 0;
  let totalChange = 0;
  let bestYear = years[0];
  let worstPosition = 0;
  let comebacks = 0;
  let longestBreak = 0;
  let longestBreakYears = "";
  let climb: Move = { amount: 0, year: "" };
  let drop: Move = { amount: 0, year: "" };
  let yearsClimbing = 0;
  let longestClimb = 0;
  let longestClimbYears = "";
  let streak = 0;

  years.forEach((year, index) => {
    const position = positions[year];
    const previous: number | undefined = positions[Number(year) - 1];
    const lastYear: string | undefined = years[index - 1];
    const yearsAway = lastYear ? Number(year) - Number(lastYear) - 1 : 0;
    const change = previous ? previous - position : 0;

    total += position;
    totalChange += Math.abs((previous ?? 2000) - position);
    worstPosition = Math.max(worstPosition, position);
    streak = previous ? streak + 1 : 1;
    yearsClimbing = change > 0 ? yearsClimbing + 1 : 0;

    history[year] = {
      times: index + 1,
      streak,
      yearsAway,
      lastYear,
      isBestSoFar: index === 0 || position < positions[bestYear],
      isLeaving: positions[Number(year) + 1] === undefined,
    };

    if (position < positions[bestYear]) bestYear = year;
    if (yearsAway > 0) comebacks++;
    if (yearsAway > longestBreak) {
      longestBreak = yearsAway;
      longestBreakYears = t("{firstYear} to {lastYear}", {
        firstYear: lastYear,
        lastYear: year,
      });
    }
    if (change > climb.amount) climb = { amount: change, year };
    if (-change > drop.amount) drop = { amount: -change, year };
    if (yearsClimbing > longestClimb) {
      longestClimb = yearsClimbing;
      longestClimbYears = t("{firstYear} to {lastYear}", {
        firstYear: Number(year) - yearsClimbing,
        lastYear: year,
      });
    }
  });

  const all = Object.values(positions);

  return {
    history,
    times: years.length,
    averagePosition: Number((total / years.length).toFixed(2)),
    bestPosition: positions[bestYear],
    bestYear,
    worstPosition,
    range: worstPosition - positions[bestYear],
    debutPosition: positions[years[0]],
    debutYear: years[0],
    numberOnes: all.filter((position) => position === 1).length,
    topTens: all.filter((position) => position <= 10).length,
    comebacks,
    longestBreak,
    longestBreakYears,
    biggestClimb: climb.amount,
    biggestClimbYear: climb.year,
    biggestDrop: drop.amount,
    biggestDropYear: drop.year,
    longestClimb,
    longestClimbYears,
    totalChange,
    averageChange: Math.round(totalChange / years.length),
  };
};
