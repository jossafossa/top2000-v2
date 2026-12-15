import { useMemo } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { useGetSongsQuery } from "../store";
import { getStats } from "./getStats";
import { searchBy } from "./searchBy";
import { sortBy } from "./sortBy";
import { useListParams } from "./useListParams";
import { YEARS } from "./years";

const NO_SONGS: EnhancedTrack[] = [];

export const useSongs = () => {
  const { sortType, sortDirection, searchQuery } = useListParams();
  const { data = NO_SONGS, isFetching: isLoading } = useGetSongsQuery(YEARS);

  const sorted = useMemo(
    () => sortBy(data, sortType, sortDirection),
    [data, sortType, sortDirection]
  );
  const songs = useMemo(
    () => searchBy(sorted, searchQuery, ["title", "artist"]),
    [sorted, searchQuery]
  );

  return { songs, stats: getStats(songs), isLoading };
};
