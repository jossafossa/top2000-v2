import { createSelector } from "@reduxjs/toolkit";
import type { Artist, EnhancedTrack } from "@assets/Top2000Api";
import { groupByArtist } from "./groupByArtist";

/** The artists in the list of one year, with their stats of that year */
export const getArtistsOfYear = createSelector(
  [(songs: EnhancedTrack[]) => songs, (_, year: string) => year],
  (songs, year): Artist[] => {
    const yearBefore = String(Number(year) - 1);

    return groupByArtist(songs).flatMap((artist) => {
      const songsInYear = artist.songs
        .filter(({ positions }) => positions[year])
        .sort((a, b) => a.positions[year] - b.positions[year]);
      if (songsInYear.length === 0) return [];

      const amountBefore = artist.songs.filter(
        ({ positions }) => positions[yearBefore]
      ).length;

      return {
        ...artist,
        songs: songsInYear,
        amountOfSongs: songsInYear.length,
        extraSongs: songsInYear.length - amountBefore,
        points: songsInYear.reduce(
          (total, { positions }) => total + 2001 - positions[year],
          0
        ),
        bestPosition: songsInYear[0].positions[year],
        image: songsInYear[0].image,
      };
    });
  }
);
