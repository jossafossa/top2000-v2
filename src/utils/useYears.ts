import { useMemo } from "react";
import type { Track } from "@assets/Top2000Api";
import { useGetSongsQuery, useGetYearQuery } from "../store";
import { getRelativePositions } from "./getRelativePositions";
import { filterByArtist } from "./filterByArtist";
import { searchBy } from "./searchBy";
import { sortBy } from "./sortBy";
import { useListParams } from "./useListParams";
import { YEARS } from "./years";

const NO_TRACKS: Track[] = [];

/** The whole list of the selected year, without filters */
export const useYearTracks = () => {
  const { selectedYear } = useListParams();
  const { data = NO_TRACKS, isFetching } = useGetYearQuery(selectedYear);
  const { data: songs, isFetching: isFetchingSongs } = useGetSongsQuery(YEARS);

  // The song behind every position of this year
  const songsByPosition = useMemo(
    () => songs && new Map(songs.map((song) => [song.positions[selectedYear], song])),
    [songs, selectedYear]
  );

  // A list can spell an artist differently than other years do
  const tracks = useMemo(
    () =>
      data.map((track) => {
        const { artist, artists } = songsByPosition?.get(track.position) ?? {
          artist: track.artist,
          artists: [track.artist],
        };
        return { ...track, artist, artists };
      }),
    [data, songsByPosition]
  );

  return { tracks, songsByPosition, isFetching, isFetchingSongs };
};

export const useYears = () => {
  const {
    compareYear,
    isComparedToYearBefore,
    sortType,
    sortDirection,
    searchQuery,
    selectedArtists,
  } = useListParams();
  const { tracks, songsByPosition, isFetching, isFetchingSongs } =
    useYearTracks();

  const getComparePosition = useMemo(() => {
    if (!compareYear) return undefined;
    if (songsByPosition) {
      return ({ position }: Track) =>
        songsByPosition.get(position)?.positions[compareYear];
    }

    // Every list has the positions of the year before, so don't wait for the songs
    return isComparedToYearBefore
      ? ({ apiPrefPosition }: Track) => apiPrefPosition || undefined
      : undefined;
  }, [songsByPosition, compareYear, isComparedToYearBefore]);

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
    () =>
      searchBy(filterByArtist(sorted, selectedArtists), searchQuery, [
        "title",
        "artist",
      ]),
    [sorted, searchQuery, selectedArtists]
  );

  return {
    positions,
    isLoading: isFetching || (isFetchingSongs && !isComparedToYearBefore),
  };
};
