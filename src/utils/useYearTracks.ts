import { useMemo } from "react";
import type { RankedTrack } from "@assets/Top2000Api";
import { useGetSongsQuery, useGetYearQuery } from "../store";
import { getRelativePositions } from "./getRelativePositions";
import { getYearTracks } from "./getYearTracks";
import { YEARS } from "./years";

const NO_TRACKS: RankedTrack[] = [];

/** The whole list of a year, without filters */
export const useYearTracks = (year: string, compareYear?: string) => {
  const { data: songs } = useGetSongsQuery(YEARS);
  const { currentData: list, isFetching } = useGetYearQuery(year);

  const tracks = useMemo(() => {
    if (songs) return getYearTracks(songs, year, compareYear);
    if (!list) return NO_TRACKS;

    // Every list has the positions of the year before, so show it while the
    // other years load
    return getRelativePositions(
      list.map((track) => ({ ...track, artists: [track.artist] })),
      compareYear === String(Number(year) - 1)
        ? ({ apiPrefPosition }) => apiPrefPosition || undefined
        : undefined
    );
  }, [songs, list, year, compareYear]);

  return {
    tracks,
    isLoading: !songs && isFetching,
    /** The stats of every song are there */
    isComplete: songs !== undefined,
  };
};

/** When every position of the newest list is on the radio */
export const useAirTimes = (year: string | undefined) => {
  const { data } = useGetYearQuery(YEARS[0]);

  return useMemo(
    () =>
      year === YEARS[0]
        ? new Map(data?.map(({ position, airTime }) => [position, airTime]))
        : undefined,
    [data, year]
  );
};
