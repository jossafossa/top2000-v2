import { downSize, UNKNOWN_IMAGE } from "@utils/coverImage";
import {
  getSongStats,
  type SongStats,
  type YearStats,
} from "@utils/getSongStats";
import { linkArtists } from "@utils/linkArtists";
import { linkSongs } from "@utils/linkSongs";
import { isOutdated, readYear, writeYear } from "@utils/yearCache";

/** A song in the list of one year */
export type Track = {
  artist: string;
  title: string;
  image: string;
  position: number;
  /** Position in the list of the year before, 0 when it was not in there */
  apiPrefPosition: number;
  /** When it is on the radio, missing in lists that were cached before */
  airTime?: number;
};

export type RankedTrack = ListedTrack & {
  /** Places won or lost compared to another year, when there is one */
  change?: number;
  isNew: boolean;
};

/** The stats are missing until the lists of all years are loaded */
export type ListedTrack = Track &
  Partial<YearStats> & {
    /** The artist, and the artists it is a collab of */
    artists: string[];
    positions?: Record<string, number>;
  };

/** A song with its position in every year it was in the list */
export type LinkedSong = Pick<Track, "artist" | "title" | "image"> & {
  positions: Record<string, number>;
};

export type EnhancedTrack = LinkedSong &
  SongStats & {
    /** The artist, and the artists it is a collab of */
    artists: string[];
    /** Rank by average position */
    position: number;
    /** None of its artists has another song */
    isOnlySong: boolean;
  };

/** Stats are of all years together, or of one year */
export type Artist = {
  artist: string;
  songs: EnhancedTrack[];
  amountOfSongs: number;
  /** Songs won or lost since the year before, only in the stats of one year */
  extraSongs?: number;
  /** 2000 for a number 1, down to 1 for number 2000 */
  points: number;
  bestPosition: number;
  /** Songs in the list of every year, also in the stats of one year */
  songsPerYear: Record<string, number>;
  /** Cover of the highest song */
  image: string;
};

export type ApiTrack = {
  id?: string;
  broadcastTime: string;
  broadcastUnixTime: number;
  position: {
    current: number;
    label: string;
    previous: number;
    type: "stale";
  };
  totalPositions: number;
  track: {
    artist: string;
    coverUrl?: string;
    detailUrl: string;
    historyUrl: string;
    id: string;
    isAvailable: boolean;
    previewUrl?: string;
    title: string;
  };
};
/** A song that was on the radio */
export type PlayedTrack = {
  artist: string;
  title: string;
  endedAt: number;
};

type ApiPlayedTrack = {
  artist: string;
  title: string;
  /** In Dutch time, like 2026-12-25T14:03:12 */
  startdatetime: string;
  enddatetime: string;
};

type ApiResponse = {
  chartDate: string;
  editionActive: boolean;
  downloadUrls: {
    excelUrl: string;
    pdfUrl: string;
  };
  slug: string;
  positions: ApiTrack[];
};

const BASE_URL = "https://www.nporadio2.nl/api/charts/";
const PLAYED_URL = "https://www.nporadio2.nl/api/tracks";

export class Top2000Api {
  private pendingYears = new Map<string, Promise<Track[]>>();

  getURL(year: string) {
    const prefix = Number(year) < 2024 ? "" : "npo-radio-2-";
    return `${BASE_URL}${prefix}top-2000-van-${year}-12-25`;
  }

  /** Simultaneous calls for the same year share one request */
  getYear(year: string) {
    const pending = this.pendingYears.get(year);
    if (pending) return pending;

    const request = this.loadYear(year).finally(() =>
      this.pendingYears.delete(year)
    );
    this.pendingYears.set(year, request);

    return request;
  }

  private async loadYear(year: string) {
    const cached = await readYear(year);
    if (cached && !isOutdated(year, cached)) return cached.tracks;

    try {
      const tracks = await this.downloadYear(year);
      await writeYear(year, tracks);

      return tracks;
    } catch (error) {
      // An outdated list is better than none
      if (cached) return cached.tracks;
      throw error;
    }
  }

  private async downloadYear(year: string) {
    const result = await fetch(this.getURL(year));

    return this.transformResponse(await result.json());
  }

  /** The last song that the radio started */
  async getPlayed(): Promise<PlayedTrack | null> {
    const result = await fetch(PLAYED_URL);
    const { data }: { data: ApiPlayedTrack[] } = await result.json();
    const [last] = data.sort((a, b) =>
      b.startdatetime.localeCompare(a.startdatetime)
    );
    if (!last) return null;

    return {
      artist: last.artist,
      title: last.title,
      // The Top 2000 is always in winter time
      endedAt: Date.parse(`${last.enddatetime}+01:00`),
    };
  }

  async getSongs(years: string[]): Promise<EnhancedTrack[]> {
    const tracksPerYear = await Promise.all(
      years.map(async (year) => [year, await this.getYear(year)] as const)
    );

    const songs = linkSongs(Object.fromEntries(tracksPerYear))
      .map((song) => ({ ...song, ...getSongStats(song.positions) }))
      .sort((a, b) => a.averagePosition - b.averagePosition)
      .map((song, index) => ({ ...song, position: index + 1 }));

    const linkedSongs = linkArtists(songs);
    const amounts = new Map<string, number>();
    for (const artist of linkedSongs.flatMap(({ artists }) => artists)) {
      amounts.set(artist, (amounts.get(artist) ?? 0) + 1);
    }

    return linkedSongs.map((song) => ({
      ...song,
      isOnlySong: song.artists.every((artist) => amounts.get(artist) === 1),
    }));
  }

  transformResponse(response: ApiResponse): Track[] {
    return response.positions.map(({ track, position, broadcastUnixTime }) => ({
      artist: track.artist,
      title: track.title,
      image: track.coverUrl ? downSize(track.coverUrl) : UNKNOWN_IMAGE,
      position: position.current,
      apiPrefPosition: position.previous,
      airTime: broadcastUnixTime,
    }));
  }
}
