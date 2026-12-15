import { downSize, UNKNOWN_IMAGE } from "@utils/coverImage";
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
};

export type RankedTrack = Track & {
  /** The artist, and the artists it is a collab of */
  artists: string[];
  /** Places won or lost compared to another year, when there is one */
  change?: number;
  isNew: boolean;
};

/** A song with its position in every year it was in the list */
export type LinkedSong = Pick<Track, "artist" | "title" | "image"> & {
  positions: Record<string, number>;
};

export type EnhancedTrack = LinkedSong & {
  /** The artist, and the artists it is a collab of */
  artists: string[];
  /** Rank by average position */
  position: number;
  totalChange: number;
  averageChange: number;
  averagePosition: number;
  bestPosition: number;
  bestYear: string;
};

export type Artist = {
  artist: string;
  songs: EnhancedTrack[];
  amountOfSongs: number;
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
    if (cached && !isOutdated(year, cached.cachedAt)) return cached.tracks;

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

  async getSongs(years: string[]): Promise<EnhancedTrack[]> {
    const tracksPerYear = await Promise.all(
      years.map(async (year) => [year, await this.getYear(year)] as const)
    );
    
    const songs = linkSongs(Object.fromEntries(tracksPerYear))
      .map((song) => ({ ...song, ...this.getStats(song) }))
      .sort((a, b) => a.averagePosition - b.averagePosition)
      .map((song, index) => ({ ...song, position: index + 1 }));

    return linkArtists(songs);
  }

  getStats({ positions }: LinkedSong) {
    const years = Object.keys(positions);
    let totalPosition = 0;
    let totalChange = 0;

    for (const year of years) {
      const previous = positions[Number(year) - 1] ?? 2000;

      totalPosition += positions[year];
      totalChange += Math.abs(previous - positions[year]);
    }

    const bestYear = years.reduce((best, year) =>
      positions[year] < positions[best] ? year : best
    );

    return {
      bestYear,
      bestPosition: positions[bestYear],
      totalChange,
      averageChange: Math.round(totalChange / years.length),
      averagePosition: Number((totalPosition / years.length).toFixed(2)),
    };
  }

  transformResponse(response: ApiResponse): Track[] {
    return response.positions.map(({ track, position }) => ({
      artist: track.artist,
      title: track.title,
      image: track.coverUrl ? downSize(track.coverUrl) : UNKNOWN_IMAGE,
      position: position.current,
      apiPrefPosition: position.previous,
    }));
  }
}
