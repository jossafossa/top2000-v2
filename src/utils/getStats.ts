import type { Track } from "@assets/Top2000Api";

export const getStats = (tracks: Track[]) => ({
  averageChange:
    Math.floor(
      tracks.reduce((sum, { change }) => sum + change, 0) / tracks.length
    ) || 0,
  amountOfSongs: tracks.length,
});

export type Stats = ReturnType<typeof getStats>;
