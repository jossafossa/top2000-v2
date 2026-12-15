import { useCallback } from "react";
import {
  BooleanParam,
  createEnumParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "use-query-params";
import type { SortKey } from "./sortBy";
import { YEARS } from "./years";

export type ListType = "years" | "songs" | "artists";

const PARAMS = {
  view: withDefault(
    createEnumParam<ListType>(["years", "songs", "artists"]),
    "years" as const
  ),
  year: StringParam,
  previous: StringParam,
  position: withDefault(StringParam, "position"),
  direction: withDefault(BooleanParam, true),
  s: withDefault(StringParam, ""),
  song: StringParam,
};

const getYearBefore = (year: string): string | undefined =>
  YEARS[YEARS.indexOf(year) + 1];

/** The state of the list, which lives in the URL */
export const useListParams = () => {
  const [params, setParams] = useQueryParams(PARAMS);

  const selectedYear = YEARS.find((year) => year === params.year) ?? YEARS[0];
  const compareYear =
    YEARS.find((year) => year === params.previous && year !== selectedYear) ??
    getYearBefore(selectedYear);

  /** Changes what the list shows, so start at the top again */
  const updateList = (...args: Parameters<typeof setParams>) => {
    setParams(...args);
    window.scrollTo(0, 0);
  };

  return {
    listType: params.view,
    // Not every list has the same sort options
    setListType: (view: ListType) =>
      updateList({ view, position: undefined, direction: undefined }),
    selectedYear,
    setSelectedYear: (year: string) => updateList({ year }),
    compareYear,
    isComparedToYearBefore: compareYear === getYearBefore(selectedYear),
    // Only remember another year than the default, so it follows the selected year
    setCompareYear: (year: string) =>
      updateList({
        previous: year === getYearBefore(selectedYear) ? undefined : year,
      }),
    sortType: params.position as SortKey,
    sortDirection: params.direction,
    setSort: (position: SortKey, direction: boolean) =>
      updateList({ position, direction }),
    searchQuery: params.s,
    setSearchQuery: (s: string) =>
      updateList({ s: s || undefined }, "replaceIn"),
    /** A song is found by its position in a year, like 2026-5 */
    openedSong: params.song,
    openSong: useCallback(
      (year: string, position: number) =>
        setParams({ song: `${year}-${position}` }),
      [setParams]
    ),
    closeSong: () => setParams({ song: undefined }, "replaceIn"),
  };
};
