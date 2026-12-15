import { useMemo } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { useGetSongsQuery } from "../store";
import { groupByArtist } from "./groupByArtist";
import { searchBy } from "./searchBy";
import { sortBy } from "./sortBy";
import { useListParams } from "./useListParams";
import { YEARS } from "./years";

const NO_SONGS: EnhancedTrack[] = [];

export const useArtists = () => {
  const { sortType, sortDirection, searchQuery } = useListParams();
  const { data = NO_SONGS, isFetching: isLoading } = useGetSongsQuery(YEARS);

  const sorted = useMemo(
    () => sortBy(groupByArtist(data), sortType, sortDirection),
    [data, sortType, sortDirection]
  );
  const artists = useMemo(
    () => searchBy(sorted, searchQuery, ["artist"]),
    [sorted, searchQuery]
  );

  return { artists, isLoading };
};
