/** Everything, or only the songs of the chosen artists */
export const filterByArtist = <T extends { artist: string }>(
  songs: T[],
  artists: string[]
) =>
  artists.length === 0
    ? songs
    : songs.filter(({ artist }) => artists.includes(artist));
