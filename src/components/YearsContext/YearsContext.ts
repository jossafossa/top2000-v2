import { createContext, useContext, useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import type { Track } from "@assets/Top2000Api";
import { getRelativePositions } from "@utils/getRelativePositions";
import { getStats } from "@utils/getStats";
import { searchBy } from "@utils/searchBy";
import { sortBy } from "@utils/sortBy";
import { useListParams } from "@utils/useListParams";
import { useGetYearQuery } from "../../store";

const NO_TRACKS: Track[] = [];

export const useYearsState = () => {
  const { selectedYear, compareYear, sortType, sortDirection, searchQuery } =
    useListParams();

  const { data: tracks = NO_TRACKS, isFetching } =
    useGetYearQuery(selectedYear);
  const { data: compareTracks = NO_TRACKS, isFetching: isFetchingCompare } =
    useGetYearQuery(compareYear === "previous" ? skipToken : compareYear);

  const sorted = useMemo(
    () =>
      sortBy(
        getRelativePositions(tracks, compareTracks),
        sortType as keyof Track,
        sortDirection
      ),
    [tracks, compareTracks, sortType, sortDirection]
  );
  const positions = useMemo(
    () => searchBy(sorted, searchQuery, ["title", "artist"]),
    [sorted, searchQuery]
  );

  return {
    positions,
    stats: getStats(positions),
    isLoading: isFetching || isFetchingCompare,
  };
};

const Context = createContext<ReturnType<typeof useYearsState> | null>(null);

export const YearsProvider = Context.Provider;
export const useYears = () => useContext(Context)!;
