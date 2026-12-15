import { useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import type { Track } from "@assets/Top2000Api";
import { useGetYearQuery } from "../store";
import { getRelativePositions } from "./getRelativePositions";
import { searchBy } from "./searchBy";
import { sortBy } from "./sortBy";
import { useListParams } from "./useListParams";

const NO_TRACKS: Track[] = [];

export const useYears = () => {
  const { selectedYear, compareYear, sortType, sortDirection, searchQuery } =
    useListParams();

  const { data: tracks = NO_TRACKS, isFetching } =
    useGetYearQuery(selectedYear);
  // currentData: never compare to the year that was selected before this one
  const { currentData: compareTracks, isFetching: isFetchingCompare } =
    useGetYearQuery(compareYear ?? skipToken);

  const sorted = useMemo(
    () =>
      sortBy(
        getRelativePositions(tracks, compareTracks),
        sortType,
        sortDirection
      ),
    [tracks, compareTracks, sortType, sortDirection]
  );
  const positions = useMemo(
    () => searchBy(sorted, searchQuery, ["title", "artist"]),
    [sorted, searchQuery]
  );

  return { positions, isLoading: isFetching || isFetchingCompare };
};
