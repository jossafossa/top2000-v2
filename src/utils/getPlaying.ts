import type { PlayedTrack, Track } from "@assets/Top2000Api";
import { getHour, getNextHour } from "./airHour";
import { simplify } from "./searchBy";

const MINUTE = 60 * 1000;
/** The radio can be this many songs ahead of the schedule, or behind */
const MOST_OFF_SCHEDULE = 40;
/** The log of the radio is too late to be of use after this */
const MOST_BEHIND = 3 * MINUTE;
/** The schedule has no end times, and there is a break for the news */
const LONGEST_SONG = 10 * MINUTE;

export type Playing = {
  position: number;
  /** There is a break after this song */
  isOver: boolean;
};

/** From the hour of the first song until the end of the hour of the last one */
export const isOnAir = (list: Track[], now: number) => {
  const times = list.flatMap(({ airTime }) => airTime ?? []);
  if (times.length === 0) return false;

  // Not Math.min(...times), that is a lot of arguments
  const first = times.reduce((a, b) => Math.min(a, b));
  const last = times.reduce((a, b) => Math.max(a, b));
  return now >= getHour(first) && now < getNextHour(last);
};

/**
 * The song on the radio: what the radio says it plays, or else what the
 * schedule says. The radio can run ahead of the schedule, or behind.
 */
export const getPlaying = (
  list: Track[],
  played: PlayedTrack | null | undefined,
  now: number
): Playing | undefined => {
  const scheduled = list
    .filter(({ airTime }) => airTime && airTime <= now)
    .reduce<Track | undefined>(
      (last, track) => (last && last.airTime! > track.airTime! ? last : track),
      undefined
    );

  if (played && now - played.endedAt < MOST_BEHIND) {
    const expected = scheduled?.position ?? list.length;
    const track = list.find(
      (track) =>
        Math.abs(track.position - expected) <= MOST_OFF_SCHEDULE &&
        isSameSong(track, played)
    );
    if (track) {
      return { position: track.position, isOver: now > played.endedAt };
    }
  }

  return (
    scheduled && {
      position: scheduled.position,
      isOver: now - scheduled.airTime! > LONGEST_SONG,
    }
  );
};

/** One of them can have an addition, like "(Albumversie)" or "ft. Someone" */
const isSameSong = (a: PlayedTrack | Track, b: PlayedTrack | Track) =>
  isSameText(a.title, b.title) && isSameText(a.artist, b.artist);

const isSameText = (a: string, b: string) => {
  const [first, second] = [simplify(a), simplify(b)];
  return first.startsWith(second) || second.startsWith(first);
};
