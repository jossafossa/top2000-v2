import type { RankedTrack, Track } from "@assets/Top2000Api";

export const getRelativePositions = (
  tracks: Track[],
  compareTracks: Track[] | undefined
): RankedTrack[] => {
  if (!compareTracks) return tracks.map((track) => ({ ...track, isNew: false }));

  // Ids can collide: the first track with an id wins
  const comparePositions = new Map<string, number>();
  for (const { id, position } of compareTracks) {
    if (!comparePositions.has(id)) comparePositions.set(id, position);
  }

  return tracks.map((track) => {
    const comparePosition = comparePositions.get(track.id);

    return {
      ...track,
      // A new track comes from just below the list
      change: (comparePosition ?? compareTracks.length + 1) - track.position,
      isNew: comparePosition === undefined,
    };
  });
};
