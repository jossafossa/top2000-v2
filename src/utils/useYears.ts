import { useMemo } from "react";
import type { ListedTrack, Track } from "@assets/Top2000Api";
import { useGetSongsQuery, useGetYearQuery } from "../store";
import { getRelativePositions } from "./getRelativePositions";
import { filterByArtist } from "./filterByArtist";
import { searchBy } from "./searchBy";
import { filterByShow, YEAR_SHOW } from "./showOptions";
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
      data.map((track): ListedTrack => {
        const song = songsByPosition?.get(track.position);
        if (!song) return { ...track, artists: [track.artist] };

        const { artist, artists, history } = song;
        return { ...track, ...history[selectedYear], artist, artists };
      }),
    [data, songsByPosition, selectedYear]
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
    selectedShow,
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
      searchBy(
        filterByArtist(
          filterByShow(sorted, YEAR_SHOW, selectedShow),
          selectedArtists
        ),
        searchQuery,
        ["title", "artist"]
      ),
    [sorted, searchQuery, selectedArtists, selectedShow]
  );

  const needsAllYears =
    !isComparedToYearBefore ||
    Boolean(selectedShow) ||
    !["position", "title", "artist", "change"].includes(sortType);

  return {
    positions,
    isLoading: isFetching || (isFetchingSongs && needsAllYears),
  };
};
