import type { EnhancedTrack } from "@assets/Top2000Api";

/** By the position in a year, with songs that are not in there last */
export const sortByYear = (songs: EnhancedTrack[], year: string | undefined) => {
  const getPosition = ({ positions, bestPosition }: EnhancedTrack) =>
    year ? (positions[year] ?? Infinity) : bestPosition;

  return [...songs].sort((a, b) => {
    const left = getPosition(a);
    const right = getPosition(b);
    // Two songs that are not in there: Infinity - Infinity is not a number
    return left === right ? a.bestPosition - b.bestPosition : left - right;
  });
};
