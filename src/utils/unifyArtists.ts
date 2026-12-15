import { simplify } from "./searchBy";

/** The same for every spelling of a name, like BLØF and Bløf */
const getKey = (artist: string) =>
  simplify(artist.trim().replace(/^the\s+/i, "")).replace(/[^a-z0-9]/g, "") ||
  artist;

/** Gives every artist one spelling, so artists can be compared by name */
export const unifyArtists = <T extends { artist: string }>(songs: T[]): T[] => {
  const names = new Map<string, string>();

  return songs.map((song) => {
    const key = getKey(song.artist);
    if (!names.has(key)) names.set(key, song.artist.trim());

    return { ...song, artist: names.get(key)! };
  });
};
