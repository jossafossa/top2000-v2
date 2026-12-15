import { createSelector } from "@reduxjs/toolkit";
import type { Artist, EnhancedTrack } from "@assets/Top2000Api";

const countPerYear = (songs: EnhancedTrack[]) => {
  const amounts: Record<string, number> = {};
  for (const year of songs.flatMap(({ positions }) => Object.keys(positions))) {
    amounts[year] = (amounts[year] ?? 0) + 1;
  }
  return amounts;
};

/** Remembers the result, so the list and the page of an artist share it */
export const groupByArtist = createSelector(
  [(songs: EnhancedTrack[]) => songs],
  (songs): Artist[] => {
    const artists = new Map<string, EnhancedTrack[]>();

    for (const song of songs) {
      for (const artist of song.artists) {
        const artistSongs = artists.get(artist);
        if (artistSongs) artistSongs.push(song);
        else artists.set(artist, [song]);
      }
    }

    return Array.from(artists, ([artist, artistSongs]) => ({
      artist,
      songs: artistSongs,
      amountOfSongs: artistSongs.length,
      songsPerYear: countPerYear(artistSongs),
      points: artistSongs
        .flatMap(({ positions }) => Object.values(positions))
        .reduce((total, position) => total + 2001 - position, 0),
      bestPosition: Math.min(
        ...artistSongs.map(({ bestPosition }) => bestPosition)
      ),
      image: artistSongs[0].image,
    }));
  }
);
