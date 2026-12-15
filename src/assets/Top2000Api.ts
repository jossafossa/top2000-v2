import { getTrackId } from "@utils/getTrackId";
import { isOutdated, readYear, writeYear } from "@utils/yearCache";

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

const downSize = (inputUrl: string) => {
  const url = new URL(inputUrl);
  url.searchParams.set("width", "200");
  url.searchParams.set("height", "200");

  return url.toString();
};

const UNKNOWN_IMAGE = downSize(
  "https://www.nporadio2.nl/images/unknown_track_m.webp"
);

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
    const tracks = this.mergeYears(Object.fromEntries(tracksPerYear));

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

  /** One entry per song, with the info from the newest year it was in */
  mergeYears(years: Record<string, Track[]>): MultiYearTrack[] {
    const songs = new Map<string, MultiYearTrack>();

    // Numeric keys are always in ascending order, so the newest year comes last
    for (const year in years) {
      for (const track of years[year]) {
        const song = songs.get(track.id);
        const hasCover = track.image !== UNKNOWN_IMAGE;

        songs.set(track.id, {
          ...track,
          image: song && !hasCover ? song.image : track.image,
          positions: { ...song?.positions, [year]: track.position },
          previousPositions: {
            ...song?.previousPositions,
            [year]: track.apiPrefPosition,
          },
        });
      }
    }

    return Array.from(songs.values());
  }

  transformResponse(response: ApiResponse): Track[] {
    return response.positions.map((apiTrack) => {
      const { track, position } = apiTrack;
      return {
        id: getTrackId(apiTrack),
        artist: track.artist,
        title: track.title,
        image: track.coverUrl ? downSize(track.coverUrl) : UNKNOWN_IMAGE,
        position: position.current,
        apiPrefPosition: position.previous,
      };
    });
  }
}
