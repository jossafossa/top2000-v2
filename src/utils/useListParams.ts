import { useCallback, useMemo } from "react";
import {
  ArrayParam,
  BooleanParam,
  createEnumParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "use-query-params";
import type { SortKey } from "./sortBy";
import { YEARS } from "./years";

export type View = "years" | "songs" | "artists" | "stats";
/** Stats of the selected year, or of all years together */
export type StatsPeriod = "year" | "all";
/** What is on screen: a view, or the page of one artist */
export type Page = View | "artist";

const DEFAULT_SORT: Record<Exclude<Page, "stats">, SortKey> = {
  years: "position",
  songs: "position",
  artists: "amountOfSongs",
  artist: "bestPosition",
};

const PARAMS = {
  view: withDefault(
    createEnumParam<View>(["years", "songs", "artists", "stats"]),
    "years" as const
  ),
  year: StringParam,
  period: withDefault(
    createEnumParam<StatsPeriod>(["year", "all"]),
    "year" as const
  ),
  previous: StringParam,
  position: StringParam,
  direction: withDefault(BooleanParam, true),
  s: withDefault(StringParam, ""),
  song: StringParam,
  artist: StringParam,
  artists: ArrayParam,
  show: StringParam,
  artistYear: StringParam,
};

const NO_SORT = { position: undefined, direction: undefined };
const NO_FILTERS = { s: undefined, artists: undefined, show: undefined };

/** A list with a sorting and filter, like the stats open */
export type ListTarget = {
  view: View;
  sort?: SortKey;
  isReversed?: boolean;
  show?: string;
  year?: string;
  artistYear?: string;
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

  const page: Page = params.artist ? "artist" : params.view;
  const selectedArtists = useMemo(
    () => (params.artists ?? []).filter((artist) => artist !== null),
    [params.artists]
  );

  /** Changes what the list shows, so start at the top again */
  const updateList = (...args: Parameters<typeof setParams>) => {
    setParams(...args);
    window.scrollTo(0, 0);
  };

  return {
    page,
    // Not every page has the same sort options
    setView: (view: View) =>
      updateList({ view, artist: undefined, show: undefined, ...NO_SORT }),
    openList: ({ sort, isReversed, year, ...target }: ListTarget) =>
      updateList({
        ...NO_FILTERS,
        ...target,
        ...(year && { year, previous: undefined }),
        position: sort,
        direction: isReversed ? false : undefined,
      }),
    openedArtist: params.artist,
    openArtist: useCallback(
      (artist: string) => {
        setParams({ artist, song: undefined, ...NO_SORT, ...NO_FILTERS });
        window.scrollTo(0, 0);
      },
      [setParams]
    ),
    selectedYear,
    setSelectedYear: (year: string) => updateList({ year }),
    statsPeriod: params.period,
    setStatsPeriod: (period: StatsPeriod) => updateList({ period }),
    compareYear,
    isComparedToYearBefore: compareYear === getYearBefore(selectedYear),
    // Only remember another year than the default, so it follows the selected year
    setCompareYear: (year: string) =>
      updateList({
        previous: year === getYearBefore(selectedYear) ? undefined : year,
      }),
    sortType: (params.position ??
      (page === "stats" ? undefined : DEFAULT_SORT[page])) as SortKey,
    sortDirection: params.direction,
    setSort: (position: SortKey, direction: boolean) =>
      updateList({ position, direction }),
    searchQuery: params.s,
    setSearchQuery: (s: string) =>
      updateList({ s: s || undefined }, "replaceIn"),
    /** Only songs of these artists, or of everyone when empty */
    selectedArtists,
    setSelectedArtists: (artists: string[]) => updateList({ artists }),
    /** Only a part of the list, like the new songs */
    selectedShow: params.show,
    setSelectedShow: (show: string | undefined) => updateList({ show }),
    /** Year of the list of artists, or undefined for all years */
    artistYear: YEARS.find((year) => year === params.artistYear),
    setArtistYear: (artistYear: string | undefined) =>
      updateList({ artistYear, ...NO_SORT }),
    clearFilters: () => updateList(NO_FILTERS),
    /** A song is found by its position in a year, like 2026-5 */
    openedSong: params.song,
    openSong: useCallback(
      (year: string, position: number) =>
        setParams({ song: `${year}-${position}` }),
      [setParams]
    ),
    /** Shows another song in the popup, so going back still closes it */
    switchSong: (year: string, position: number) =>
      setParams({ song: `${year}-${position}` }, "replaceIn"),
    closeSong: () => setParams({ song: undefined }, "replaceIn"),
  };
};
