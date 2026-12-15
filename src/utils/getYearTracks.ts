import type { EnhancedTrack, RankedTrack } from "@assets/Top2000Api";
import { getRelativePositions } from "./getRelativePositions";

/** The list of a year, compared to the year before, made from all songs */
export const getYearTracks = (
  songs: EnhancedTrack[],
  year: string
): RankedTrack[] => {
  const yearBefore = Number(year) - 1;
  const tracks = songs
    .filter(({ positions }) => positions[year])
    .map(({ title, artist, artists, image, positions, history }) => ({
      ...history[year],
      title,
      artist,
      artists,
      image,
      position: positions[year],
      apiPrefPosition: positions[yearBefore] ?? 0,
    }))
    .sort((a, b) => a.position - b.position);

  return getRelativePositions(
    tracks,
    ({ apiPrefPosition }) => apiPrefPosition || undefined
  );
};
