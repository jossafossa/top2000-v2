import { useMemo } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { useGetSongsQuery } from "../store";
import { filterByArtist } from "./filterByArtist";
import { searchBy } from "./searchBy";
import { sortBy } from "./sortBy";
import { useListParams } from "./useListParams";
import { YEARS } from "./years";

const NO_SONGS: EnhancedTrack[] = [];

export const useSongs = () => {
  const { sortType, sortDirection, searchQuery, selectedArtists } =
    useListParams();
  const { data = NO_SONGS, isFetching: isLoading } = useGetSongsQuery(YEARS);

  const sorted = useMemo(
    () => sortBy(data, sortType, sortDirection),
    [data, sortType, sortDirection]
  );
  const songs = useMemo(
    () =>
      searchBy(filterByArtist(sorted, selectedArtists), searchQuery, [
        "title",
        "artist",
      ]),
    [sorted, searchQuery, selectedArtists]
  );

  return { songs, isLoading };
};
