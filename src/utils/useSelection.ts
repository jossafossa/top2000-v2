import { useMemo } from "react";
import { useGetSongsQuery } from "../store";
import { groupByArtist } from "./groupByArtist";
import { useListParams } from "./useListParams";
import { YEARS } from "./years";

/** The song or artist that is open, once the lists of all years are loaded */
export const useSelection = () => {
  const { openedSong, openedArtist } = useListParams();
  const { data: songs, isFetching } = useGetSongsQuery(YEARS);

  const song = useMemo(() => {
    if (!openedSong) return undefined;

    const [year, position] = openedSong.split("-");
    return songs?.find(({ positions }) => positions[year] === Number(position));
  }, [songs, openedSong]);

  const artist = useMemo(
    () =>
      openedArtist && songs
        ? groupByArtist(songs).find(({ artist }) => artist === openedArtist)
        : undefined,
    [songs, openedArtist]
  );

  return { song, artist, isFetching };
};
