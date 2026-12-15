import type { EnhancedTrack, RankedTrack } from "@assets/Top2000Api";
import { getRelativePositions } from "./getRelativePositions";

/** The list of a year, compared to another year, made from all songs */
export const getYearTracks = (
  songs: EnhancedTrack[],
  year: string,
  compareYear: string | undefined
): RankedTrack[] => {
  const songsInYear = songs
    .filter(({ positions }) => positions[year])
    .sort((a, b) => a.positions[year] - b.positions[year]);
  const tracks = songsInYear.map(
    ({ title, artist, artists, image, positions, history }) => ({
      ...history[year],
      title,
      artist,
      artists,
      image,
      positions,
      position: positions[year],
      apiPrefPosition: positions[Number(year) - 1] ?? 0,
    })
  );

  return getRelativePositions(
    tracks,
    compareYear ? ({ positions }) => positions?.[compareYear] : undefined
  );
};
