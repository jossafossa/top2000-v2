import type { LinkedSong, Track } from "@assets/Top2000Api";
import { UNKNOWN_IMAGE } from "./coverImage";
import { stripDiacritics } from "./stripDiacritics";

const getWords = ({ title, artist }: Pick<Track, "title" | "artist">) =>
  stripDiacritics(`${title} ${artist}`.toLowerCase()).match(/[a-z0-9]+/g) ?? [];

/** Things that NPO writes differently from year to year */
const SPELLINGS: [RegExp, string][] = [
  [/^\(i just\)/g, "i just"],
  [/\(.*?\)/g, ""],
  [/\b(the|ft|feat|featuring|and|en)\b/g, ""],
  [/in['’](?=\s|$)/g, "ing"],
  [/\btill\b/g, "til"],
  [/\bfourth\b/g, "4th"],
  [/\blady antebellum\b/g, "lady a"],
  [/^empire state of mind.*broken down$/g, "empire state of mind"],
];

const getName = ({ title, artist }: Track) =>
  [title, artist]
    .map((text) =>
      SPELLINGS.reduce(
        (name, [spelling, replacement]) => name.replace(spelling, replacement),
        stripDiacritics(text.toLowerCase())
      ).replace(/[^a-z0-9]/g, "")
    )
    .join("|");

/** NPO sometimes links two songs that have nothing to do with each other */
const isSameSong = (track: Track, song: LinkedSong) => {
  const words = new Set(getWords(song));
  return getWords(track).some((word) => words.has(word));
};

/**
 * Finds the same song in every year, also when NPO changed its name.
 * The previous position points to the song in the list of the year before. Songs
 * that were not in that list are matched by name to all earlier years.
 */
export const linkSongs = (tracksPerYear: Record<string, Track[]>) => {
  const songs: LinkedSong[] = [];
  const songsByName = new Map<string, LinkedSong>();
  let songsYearBefore = new Map<number, LinkedSong>();

  // Numeric keys are always in ascending order, so this goes from old to new
  for (const [year, tracks] of Object.entries(tracksPerYear)) {
    const songsThisYear = new Map<number, LinkedSong>();
    const isFree = (song: LinkedSong | undefined): song is LinkedSong =>
      song !== undefined && song.positions[year] === undefined;

    // The newest name and cover win
    const add = (song: LinkedSong, { title, artist, image, position }: Track) => {
      song.title = title;
      song.artist = artist;
      if (image !== UNKNOWN_IMAGE) song.image = image;
      song.positions[year] = position;
      songsThisYear.set(position, song);
    };

    const unlinked = tracks.filter((track) => {
      const song = songsYearBefore.get(track.apiPrefPosition);
      if (!isFree(song) || !isSameSong(track, song)) return true;

      add(song, track);
      return false;
    });

    for (const track of unlinked) {
      let song = songsByName.get(getName(track));
      if (!isFree(song)) {
        const { title, artist, image } = track;
        song = { title, artist, image, positions: {} };
        songs.push(song);
      }
      add(song, track);
    }

    for (const track of tracks) {
      songsByName.set(getName(track), songsThisYear.get(track.position)!);
    }
    songsYearBefore = songsThisYear;
  }

  return songs;
};
