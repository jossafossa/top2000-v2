import { simplify } from "./searchBy";

/** The same for every spelling of a name, like BLØF and Bløf */
const getKey = (artist: string) =>
  simplify(artist.trim().replace(/^the\s+/i, "")).replace(/[^a-z0-9]/g, "") ||
  artist;

// In a group, so that splitting keeps the separators
const SEPARATOR =
  /(\s+(?:ft\.?|feat\.?|featuring|with|met|&|\+|en|and|vs\.?|x)\s+|\s+ft\.|,\s*|\s*\/\s*)/i;

/** Their last part happens to be the name of another artist */
const NO_COLLABS = new Set(
  [
    "Peter & Gordon",
    "Sam & Dave",
    "Chas and Dave",
    "Country Joe and the Fish",
    "Hank The Knife & The Jets",
  ].map(getKey)
);

/**
 * The artist itself, and every artist in its name that also has a song of its own:
 * "Coldplay x BTS" is also Coldplay, but "Simon & Garfunkel" is nobody else.
 * Long names go first: "Suzan & Freek & Snelle" is Suzan & Freek, and Snelle.
 */
const getArtists = (artist: string, names: Map<string, string>): string[] => {
  if (NO_COLLABS.has(getKey(artist))) return [artist];

  const pieces = artist.split(SEPARATOR);
  const found = [artist];

  // The names are at the even places, with the separators in between
  for (let length = pieces.length - 2; length > 0; length -= 2) {
    for (let start = 0; start + length <= pieces.length; start += 2) {
      const part = pieces.slice(start, start + length);
      const name = part.every(Boolean) && names.get(getKey(part.join("")));
      if (!name) continue;

      found.push(...getArtists(name, names));
      // Don't use this part again for a shorter name
      pieces.fill("", start, start + length);
    }
  }

  return [...new Set(found)];
};

/** Gives every artist one spelling, and links songs to all artists in their name */
export const linkArtists = <T extends { artist: string }>(songs: T[]) => {
  const names = new Map<string, string>();
  for (const { artist } of songs) {
    const key = getKey(artist);
    if (!names.has(key)) names.set(key, artist.trim());
  }

  return songs.map((song) => {
    const artist = names.get(getKey(song.artist))!;
    return { ...song, artist, artists: getArtists(artist, names) };
  });
};
