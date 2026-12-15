/** Everything, or only the songs of the chosen artists */
export const filterByArtist = <T extends { artists: string[] }>(
  songs: T[],
  selected: string[]
) =>
  selected.length === 0
    ? songs
    : songs.filter(({ artists }) =>
        artists.some((artist) => selected.includes(artist))
      );
