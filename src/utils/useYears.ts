import { useMemo } from "react";
import type { EnhancedTrack, Track } from "@assets/Top2000Api";
import { useGetSongsQuery, useGetYearQuery } from "../store";
import { getRelativePositions } from "./getRelativePositions";
import { searchBy } from "./searchBy";
import { sortBy } from "./sortBy";
import { useListParams } from "./useListParams";
import { YEARS } from "./years";

const NO_TRACKS: Track[] = [];

/** Finds the position of a track in another year through the linked songs */
const createComparison = (
  songs: EnhancedTrack[],
  year: string,
  compareYear: string
) => {
  const comparePositions = new Map(
    songs.map(({ positions }) => [positions[year], positions[compareYear]])
  );

  return ({ position }: Track): number | undefined =>
    comparePositions.get(position);
};

export const useYears = () => {
  const {
    selectedYear,
    compareYear,
    isComparedToYearBefore,
    sortType,
    sortDirection,
    searchQuery,
  } = useListParams();

  const { data: tracks = NO_TRACKS, isFetching } =
    useGetYearQuery(selectedYear);
  const { data: songs, isFetching: isFetchingSongs } = useGetSongsQuery(YEARS);

  const getComparePosition = useMemo(() => {
    if (!compareYear) return undefined;
    if (songs) return createComparison(songs, selectedYear, compareYear);

    // Every list has the positions of the year before, so don't wait for the songs
    return isComparedToYearBefore
      ? ({ apiPrefPosition }: Track) => apiPrefPosition || undefined
      : undefined;
  }, [songs, selectedYear, compareYear, isComparedToYearBefore]);

  const sorted = useMemo(
    () =>
      sortBy(
        getRelativePositions(tracks, getComparePosition),
        sortType,
        sortDirection
      ),
    [tracks, getComparePosition, sortType, sortDirection]
  );
  const positions = useMemo(
    () => searchBy(sorted, searchQuery, ["title", "artist"]),
    [sorted, searchQuery]
  );

  return {
    positions,
    isLoading: isFetching || (isFetchingSongs && !isComparedToYearBefore),
  };
};
