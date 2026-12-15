import { t } from "./translate";
import type { EnhancedTrack, RankedTrack } from "@assets/Top2000Api";
import { YEARS } from "./years";

type ShowOption<T> = {
  label: string;
  test: (item: T) => boolean;
  /** Only used by the stats, so not a choice in the list */
  isHidden?: boolean;
};

/** Parts of the list of a year */
export const YEAR_SHOW: Record<string, ShowOption<RankedTrack>> = {
  new: {
    label: t("New"),
    test: ({ times }) => times === 1,
  },
  back: {
    label: t("Back again"),
    test: ({ yearsAway = 0 }) => yearsAway > 0,
  },
  stayed: {
    label: t("Not new"),
    test: ({ isNew }) => !isNew,
    isHidden: true,
  },
  climbed: {
    label: t("Climbed"),
    test: ({ change = 0, isNew }) => change > 0 && !isNew,
  },
  dropped: {
    label: t("Dropped"),
    test: ({ change = 0, isNew }) => change < 0 && !isNew,
  },
  unmoved: {
    label: t("Did not move"),
    test: ({ change, isNew }) => change === 0 && !isNew,
  },
  best: {
    label: t("Higher than ever"),
    test: ({ isBestSoFar = false, times = 0 }) => isBestSoFar && times > 1,
  },
  leaving: {
    label: t("Gone a year later"),
    test: ({ isLeaving = false }) => isLeaving,
  },
};

/** Parts of the list of all songs */
export const SONG_SHOW: Record<string, ShowOption<EnhancedTrack>> = {
  always: {
    label: t("In every list"),
    test: ({ times }) => times === YEARS.length,
  },
  once: {
    label: t("Only once, then gone"),
    test: ({ times, positions }) => times === 1 && !positions[YEARS[0]],
  },
  current: {
    label: t("In {year}", { year: YEARS[0] }),
    test: ({ positions }) => positions[YEARS[0]] !== undefined,
  },
  gone: {
    label: t("Not in {year}", { year: YEARS[0] }),
    test: ({ positions }) => positions[YEARS[0]] === undefined,
  },
  later: {
    label: t("New after {year}", { year: YEARS[YEARS.length - 1] }),
    test: ({ debutYear }) => debutYear !== YEARS[YEARS.length - 1],
  },
  "never-first": {
    label: t("Never number 1"),
    test: ({ numberOnes }) => numberOnes === 0,
  },
  "only-song": {
    label: t("Only song of the artist"),
    test: ({ isOnlySong }) => isOnlySong,
  },
};

/** Everything, or only a part when there is one chosen */
export const filterByShow = <T>(
  items: T[],
  options: Record<string, ShowOption<T>>,
  show: string | null | undefined
) => {
  const option = show ? options[show] : undefined;
  return option ? items.filter(option.test) : items;
};

/** Everything and every part that a list can show, with the number of songs */
export const getShowChips = <T>(
  items: T[],
  options: Record<string, ShowOption<T>>,
  selected: string | undefined
) => [
  { value: undefined, label: t("Everything"), amount: items.length },
  ...Object.entries(options)
    .filter(([show, { isHidden }]) => !isHidden || show === selected)
    .map(([show, { label, test }]) => ({
      value: show,
      label,
      amount: items.filter(test).length,
    })),
];
