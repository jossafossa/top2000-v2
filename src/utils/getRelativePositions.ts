import type { ListedTrack, RankedTrack, Track } from "@assets/Top2000Api";

/** A song that is new in a list comes from just below it */
const BELOW_LIST = 2001;

export const getRelativePositions = (
  tracks: ListedTrack[],
  getComparePosition: ((track: Track) => number | undefined) | undefined
): RankedTrack[] =>
  tracks.map((track) => {
    if (!getComparePosition) return { ...track, isNew: false };

    const comparePosition = getComparePosition(track);

    return {
      ...track,
      change: (comparePosition ?? BELOW_LIST) - track.position,
      isNew: comparePosition === undefined,
    };
  });
