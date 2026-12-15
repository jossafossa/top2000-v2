import { getTrackId } from "@utils/getTrackId";

export type Track = {
  id: string;
  artist: string;
  title: string;
  image: string;
  position: number;
  apiPrefPosition: number;
};

export type RankedTrack = Track & {
  /** Places won or lost compared to another year, when there is one */
  change?: number;
  isNew: boolean;
};

export type MultiYearTrack = Track & {
  positions: Record<string, number>;
  previousPositions: Record<string, number>;
};

export type EnhancedTrack = MultiYearTrack & {
  totalChange: number;
  averageChange: number;
  averagePosition: number;
};

export type Artist = {
  artist: string;
  tracks: Track[];
  amountOfSongs: number;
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
const STORAGE_KEY = "songs";

const downSize = (inputUrl: string, width: number, height: number) => {
  const url = new URL(inputUrl);
  url.searchParams.set("width", String(width));
  url.searchParams.set("height", String(height));

  return url.toString();
};

export class Top2000Api {
  private pendingYears = new Map<string, Promise<Track[]>>();

  getURL(year: string) {
    const prefix = Number(year) < 2024 ? "" : "npo-radio-2-";
    return `${BASE_URL}${prefix}top-2000-van-${year}-12-25`;
  }

  getCachedTracks(): Record<string, Track[]> {
    const songs = window.localStorage.getItem(STORAGE_KEY);

    return songs ? this.decompress(JSON.parse(songs)) : {};
  }

  cacheYear(year: string, data: Track[]) {
    // Read again before writing: another request can have added a year
    const songs = this.getCachedTracks();
    songs[year] = data;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(this.compress(songs))
    );
  }

  /** Downloads a year. Simultaneous calls for the same year share one request. */
  fetchYear(year: string) {
    const pending = this.pendingYears.get(year);
    if (pending) return pending;

    const request = this.downloadYear(year).finally(() =>
      this.pendingYears.delete(year)
    );
    this.pendingYears.set(year, request);

    return request;
  }

  private async downloadYear(year: string) {
    const result = await fetch(this.getURL(year));
    const tracks = this.transformResponse(await result.json());

    this.cacheYear(year, tracks);

    return tracks;
  }

  async getYear(year: string) {
    return this.getCachedTracks()[year] ?? this.fetchYear(year);
  }

  async getYears(years: string[]) {
    // Parsing the cache is expensive, so read it once for all years
    const cache = this.getCachedTracks();
    const entries = await Promise.all(
      years.map(
        async (year) =>
          [year, cache[year] ?? (await this.fetchYear(year))] as const
      )
    );

    return Object.fromEntries(entries);
  }

  async getSongs(years: string[]): Promise<EnhancedTrack[]> {
    const tracks = this.compress(await this.getYears(years));

    return tracks
      .map((track) => this.enhanceTrack(track))
      .sort((a, b) => a.averagePosition - b.averagePosition)
      .map((track, index) => ({ ...track, position: index + 1 }));
  }

  enhanceTrack(track: MultiYearTrack): EnhancedTrack {
    const years = Object.keys(track.positions);
    let totalPosition = 0;
    let totalChange = 0;

    for (const year of years) {
      const current = track.positions[year];
      const previous = track.previousPositions[year] || 2000;

      totalPosition += current;
      totalChange += Math.abs(previous - current);
    }

    return {
      ...track,
      totalChange,
      averageChange: Math.round(totalChange / years.length),
      averagePosition: Number((totalPosition / years.length).toFixed(2)),
    };
  }

  decompress(songs: MultiYearTrack[]): Record<string, Track[]> {
    const years: Record<string, Track[]> = {};

    for (const song of songs) {
      for (const year in song.positions) {
        years[year] ??= [];
        years[year].push({
          ...song,
          position: song.positions[year],
          apiPrefPosition: song.previousPositions[year],
        });
      }
    }

    return years;
  }

  compress(years: Record<string, Track[]>): MultiYearTrack[] {
    const tracks = new Map<string, MultiYearTrack>();

    for (const year in years) {
      for (const song of years[year]) {
        let track = tracks.get(song.id);
        if (!track) {
          track = { ...song, positions: {}, previousPositions: {} };
          tracks.set(song.id, track);
        }
        track.positions[year] = song.position;
        track.previousPositions[year] = song.apiPrefPosition;
      }
    }

    return Array.from(tracks.values());
  }

  transformResponse(response: ApiResponse): Track[] {
    return response.positions.map((apiTrack) => {
      const { track, position } = apiTrack;
      const coverURL =
        track.coverUrl ??
        "https://www.nporadio2.nl/images/unknown_track_m.webp";

      return {
        id: getTrackId(apiTrack),
        artist: track.artist,
        title: track.title,
        image: downSize(coverURL, 200, 200),
        position: position.current,
        apiPrefPosition: position.previous,
      };
    });
  }
}
