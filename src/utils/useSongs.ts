import { useMemo } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { useGetSongsQuery } from "../store";
import { filterByArtist } from "./filterByArtist";
import { searchBy } from "./searchBy";
import { filterByShow, SONG_SHOW } from "./showOptions";
import { sortBy, type SortKey } from "./sortBy";
import { useListParams } from "./useListParams";
import { YEARS } from "./years";

const NO_SONGS: EnhancedTrack[] = [];
/** Says nothing about how good a song is, so keep the rank by average */
const KEEPS_POSITION: SortKey[] = ["position", "title", "artist"];

export const useSongs = () => {
  const { sortType, sortDirection, searchQuery, selectedArtists, selectedShow } =
    useListParams();
  const { data = NO_SONGS, isFetching: isLoading } = useGetSongsQuery(YEARS);

  const sorted = useMemo(
    () => {
      const songs = filterByShow(
        sortBy(data, sortType, sortDirection),
        SONG_SHOW,
        selectedShow
      );

      // The number in front is the place in this list, also after a search
      return KEEPS_POSITION.includes(sortType)
        ? songs
        : songs.map((song, index) => ({ ...song, position: index + 1 }));
    },
    [data, sortType, sortDirection, selectedShow]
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
