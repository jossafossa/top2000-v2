import type { Artist, EnhancedTrack } from "@assets/Top2000Api";

export const groupByArtist = (songs: EnhancedTrack[]): Artist[] => {
  const artists = new Map<string, EnhancedTrack[]>();

  for (const song of songs) {
    const tracks = artists.get(song.artist);
    if (tracks) tracks.push(song);
    else artists.set(song.artist, [song]);
  }

  return Array.from(artists, ([artist, tracks]) => ({
    artist,
    tracks,
    amountOfSongs: tracks.length,
    image: tracks[0].image,
  }));
};
