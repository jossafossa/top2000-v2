import { createSelector } from "@reduxjs/toolkit";
import type { Artist, EnhancedTrack } from "@assets/Top2000Api";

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
