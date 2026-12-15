import type { Track } from "@assets/Top2000Api";

export const getRelativePositions = (
  tracks: Track[],
  comparePositions: Track[]
) => {
  const compareToPrevious = comparePositions.length === 0;

  // Ids can collide: the first track with an id wins
  const compareById = new Map<string, number>();
  for (const { id, position } of comparePositions) {
    if (!compareById.has(id)) compareById.set(id, position);
  }

  return tracks.map((track) => {
    const previousPosition = compareToPrevious
      ? track.apiPrefPosition || tracks.length
      : compareById.get(track.id) ?? tracks.length;

    return {
      ...track,
      change: previousPosition - track.position,
      isNew: previousPosition === tracks.length,
    };
  });
};
