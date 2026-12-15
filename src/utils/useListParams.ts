import { useCallback, useMemo } from "react";
import {
  ArrayParam,
  BooleanParam,
  createEnumParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "use-query-params";
import { isPanelOverList } from "./isPanelOverList";
import type { SortKey } from "./sortBy";
import { YEARS } from "./years";

export type View = "list" | "artists" | "stats";

const DEFAULT_SORT: Record<View, SortKey> = {
  list: "position",
  artists: "amountOfSongs",
  stats: "position",
};

/** The value of the year in the URL for all years together */
const ALL_YEARS = "all";

const PARAMS = {
  view: withDefault(
    createEnumParam<View>(["list", "artists", "stats"]),
    "list" as const
  ),
  year: StringParam,
  previous: StringParam,
  position: StringParam,
  direction: withDefault(BooleanParam, true),
  s: withDefault(StringParam, ""),
  show: StringParam,
  song: StringParam,
  artist: StringParam,
  artists: ArrayParam,
};

const NO_SORT = { position: undefined, direction: undefined };
const NO_FILTERS = { s: undefined, show: undefined };
const NO_PANEL = { song: undefined, artist: undefined };

/** A list with a sorting and filter, like the stats open */
export type ListTarget = {
  view: View;
  /** Undefined for all years together */
  year: string | undefined;
  sort: SortKey;
  isReversed?: boolean;
  show?: string;
};

const getYearBefore = (year: string): string | undefined =>
  YEARS[YEARS.indexOf(year) + 1];

/** The state of the app, which lives in the URL */
export const useListParams = () => {
  const [params, setParams] = useQueryParams(PARAMS);
  const { view } = params;
  const selectedArtists = useMemo(
    () => (params.artists ?? []).filter((artist) => artist !== null),
    [params.artists]
  );

  const selectedYear =
    params.year === ALL_YEARS
      ? undefined
      : (YEARS.find((year) => year === params.year) ?? YEARS[0]);
  const yearBefore = selectedYear && getYearBefore(selectedYear);
  const compareYear =
    selectedYear &&
    (YEARS.find((year) => year === params.previous && year !== selectedYear) ??
      yearBefore);

  return {
    view,
    // Not every view has the same sort options
    setView: (view: View) =>
      setParams({ view, ...NO_SORT, ...NO_FILTERS, ...NO_PANEL }),
    openList: ({ sort, isReversed, year, show, view }: ListTarget) =>
      setParams({
        view,
        show,
        s: undefined,
        artists: undefined,
        year: year ?? ALL_YEARS,
        previous: undefined,
        position: sort,
        direction: isReversed ? false : undefined,
      }),
    /** Undefined for all years together */
    selectedYear,
    setSelectedYear: (year: string | undefined) => {
      const isOtherKind = (year === undefined) !== (selectedYear === undefined);

      setParams({
        year: year ?? ALL_YEARS,
        // One year has other sort options and filters than all years
        ...(isOtherKind && { ...NO_SORT, show: undefined }),
        // The newest list has no year after it
        ...(year === YEARS[0] &&
          params.show === "leaving" && { show: undefined }),
      });
    },
    compareYear,
    // Only remember another year than the default, so it follows the selected year
    setCompareYear: (year: string) =>
      setParams({ previous: year === yearBefore ? undefined : year }),
    sortType: (params.position ?? DEFAULT_SORT[view]) as SortKey,
    sortDirection: params.direction,
    setSort: (position: SortKey, direction: boolean) =>
      setParams({ position, direction }),
    searchQuery: params.s,
    setSearchQuery: (s: string) =>
      setParams(
        {
          s: s || undefined,
          // The stats have nothing to search in
          ...(view === "stats" && { view: "list", ...NO_SORT }),
          // Otherwise the results are not visible
          ...(isPanelOverList() && NO_PANEL),
        },
        "replaceIn"
      ),
    /** Only a part of the list, like the new songs */
    selectedShow: params.show ?? undefined,
    setSelectedShow: (show: string | undefined) => setParams({ show }),
    /** Only songs of these artists, or of everyone when empty */
    selectedArtists,
    setSelectedArtists: (artists: string[]) =>
      setParams({ artists: artists.length ? artists : undefined }),
    /** The list with only the songs of one artist, to sort and filter */
    openArtistInList: (artist: string) =>
      setParams({
        view: "list",
        artists: [artist],
        artist: undefined,
        ...NO_SORT,
        ...NO_FILTERS,
      }),
    /** A song is found by its position in a year, like 2026-5 */
    openedSong: params.song ?? undefined,
    openSong: useCallback(
      (year: string, position: number) =>
        setParams({ song: `${year}-${position}`, artist: undefined }),
      [setParams]
    ),
    /** The song in the whole list of a year, in the order of that list */
    openSongInList: (year: string, position: number) =>
      setParams({
        view: "list",
        year,
        song: `${year}-${position}`,
        artist: undefined,
        artists: undefined,
        ...NO_SORT,
        ...NO_FILTERS,
      }),
    /** Goes to another song, without a step extra in the history */
    switchSong: (year: string, position: number) =>
      setParams({ song: `${year}-${position}` }, "replaceIn"),
    openedArtist: params.artist ?? undefined,
    openArtist: useCallback(
      (artist: string) => setParams({ artist, song: undefined }),
      [setParams]
    ),
    /** Goes to another artist, without a step extra in the history */
    switchArtist: (artist: string) => setParams({ artist }, "replaceIn"),
    closePanel: () => setParams(NO_PANEL, "replaceIn"),
  };
};
