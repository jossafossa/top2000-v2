import { get, set } from "idb-keyval";
import type { Track } from "@assets/Top2000Api";
import { YEARS } from "./years";

type CachedYear = {
  tracks: Track[];
  cachedAt: Date;
};

const ONE_DAY = 24 * 60 * 60 * 1000;

// The cache used to be one big localStorage entry
localStorage.removeItem("songs");

/** Only the newest list can still change, and needs its air times */
export const isOutdated = (year: string, { tracks, cachedAt }: CachedYear) =>
  year === YEARS[0] &&
  (Date.now() - cachedAt.getTime() > ONE_DAY || !tracks.some((track) => "airTime" in track));

// The cache is optional: without it (blocked, full disk) every visit downloads
export const readYear = async (year: string) => {
  try {
    return await get<CachedYear>(year);
  } catch {
    return undefined;
  }
};

export const writeYear = async (year: string, tracks: Track[]) => {
  try {
    await set(year, { tracks, cachedAt: new Date() } satisfies CachedYear);
  } catch (error) {
    console.warn(`Could not cache ${year}`, error);
  }
};
