import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import type {
  Artist,
  EnhancedTrack,
  RankedTrack,
} from "@assets/Top2000Api";
import { DetailPanel } from "@components/DetailPanel";
import { ListBar } from "@components/ListBar";
import { Spinner } from "@components/Spinner";
import { StatCard } from "@components/StatCard";
import { formatAmount } from "@utils/formatAmount";
import { getArtistsOfYear } from "@utils/getArtists";
import {
  getArtistScore,
  getSongScore,
  getYearScore,
  type Score,
} from "@utils/getScore";
import { getYearTracks } from "@utils/getYearTracks";
import { groupByArtist } from "@utils/groupByArtist";
import { getScroller } from "@utils/menus";
import { filterByShow, SONG_SHOW, YEAR_SHOW } from "@utils/showOptions";
import { sortBy } from "@utils/sortBy";
import {
  ARTIST_STATS,
  getYearStats,
  SONG_STATS,
  YEAR_ARTIST_STATS,
  type Stat,
} from "@utils/stats";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";
import styles from "./StatsPage.module.scss";

const AMOUNT = 5;

export const StatsPage = () => {
  const { selectedYear } = useListParams();
  const { data: songs, isFetching } = useGetSongsQuery(YEARS);

  const getContent = () => {
    if (songs) {
      return selectedYear ? (
        <YearStats songs={songs} year={selectedYear} />
      ) : (
        <AllTimeStats songs={songs} />
      );
    }

    return (
      <div className={styles.message}>
        {isFetching ? (
          <Spinner />
        ) : (
          <p>
            {t("The stats could not be loaded. Reload the page to try again.")}
          </p>
        )}
      </div>
    );
  };

  return (
    <>
      <main className={styles.page}>{getContent()}</main>
      <DetailPanel />
    </>
  );
};

const YearStats = ({
  songs,
  year,
}: {
  songs: EnhancedTrack[];
  year: string;
}) => {
  const { openSong } = useListParams();
  const yearBefore = String(Number(year) - 1);
  // The first list has nothing to compare with
  const isFirst = !YEARS.includes(yearBefore);

  const cards = useMemo(() => {
    if (isFirst) return [];

    const getTracks = (year: string) =>
      getYearTracks(songs, year, String(Number(year) - 1));
    const tracks = getTracks(year);
    const tracksBefore = getTracks(yearBefore);

    return getYearStats(yearBefore).map(({ isYearBefore, ...stat }) => ({
      stat,
      year: isYearBefore ? yearBefore : year,
      items: getTop(
        filterByShow(isYearBefore ? tracksBefore : tracks, YEAR_SHOW, stat.show),
        stat
      ),
    }));
  }, [songs, year, yearBefore, isFirst]);

  const getScore = (track: RankedTrack, stat: Stat, year: string): Score =>
    getYearScore(track, stat.sort) ?? {
      value: `#${track.position}`,
      detail: t("in {year}", { year }),
    };

  return (
    <>
      <ListBar
        title={t("Records of {year}", { year })}
        summary={
          isFirst
            ? t("The first Top 2000, so there is nothing to compare it with")
            : t("Compared to {year}", { year: yearBefore })
        }
      />

      <Cards>
        {cards
          .filter(({ items }) => items.length > 0)
          .map(({ stat, year, items }) => (
            <StatSection
              key={stat.title}
              stat={stat}
              view="list"
              year={year}
              items={items.map((track) => ({
                title: track.title,
                subtitle: track.artist,
                image: track.image,
                score: getScore(track, stat, year),
                onClick: () => openSong(year, track.position),
              }))}
            />
          ))}
        <ArtistSections
          stats={isFirst ? YEAR_ARTIST_STATS.slice(0, 1) : YEAR_ARTIST_STATS}
          artists={getArtistsOfYear(songs, year)}
          year={year}
        />
      </Cards>
    </>
  );
};

const AllTimeStats = ({ songs }: { songs: EnhancedTrack[] }) => {
  const { openSong } = useListParams();
  const cards = useMemo(
    () =>
      SONG_STATS.map((stat) => ({
        stat,
        items: getTop(filterByShow(songs, SONG_SHOW, stat.show), stat),
      })),
    [songs]
  );

  return (
    <>
      <ListBar
        title={t("Records of all years")}
        summary={t("{songs} in {years}, {amount} of them in every list", {
          songs: formatAmount(songs.length, "song"),
          years: formatAmount(YEARS.length, "year"),
          amount: filterByShow(songs, SONG_SHOW, "always").length,
        })}
      />

      <Cards>
        {cards.map(({ stat, items }) => (
          <StatSection
            key={stat.title}
            stat={stat}
            view="list"
            items={items.map((song) => ({
              title: song.title,
              subtitle: song.artist,
              image: song.image,
              score: getSongScore(song, stat.sort),
              onClick: () => openSong(song.bestYear, song.bestPosition),
            }))}
          />
        ))}
        <ArtistSections stats={ARTIST_STATS} artists={groupByArtist(songs)} />
      </Cards>
    </>
  );
};

const getTop = <T extends RankedTrack | EnhancedTrack>(songs: T[], stat: Stat) =>
  sortBy(songs, stat.sort, !stat.isReversed).slice(0, AMOUNT);

const Cards = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);

  // The list before it can have scrolled the same element
  useLayoutEffect(() => {
    if (ref.current) getScroller(ref.current).scrollTo(0, 0);
  }, []);

  return (
    <div ref={ref} className={styles.cards}>
      {children}
    </div>
  );
};

type ArtistSectionsProps = {
  stats: Stat[];
  artists: Artist[];
  year?: string;
};

const ArtistSections = ({ stats, artists, year }: ArtistSectionsProps) => {
  const { openArtist } = useListParams();

  return stats.map((stat) => (
    <StatSection
      key={stat.description}
      stat={stat}
      view="artists"
      year={year}
      items={sortBy(artists, stat.sort, true)
        .slice(0, AMOUNT)
        .map((artist) => ({
          title: artist.artist,
          image: artist.image,
          score: getArtistScore(artist, stat.sort),
          onClick: () => openArtist(artist.artist),
        }))}
    />
  ));
};

type StatSectionProps = {
  stat: Stat;
  /** The list that "Show all" opens */
  view: "list" | "artists";
  year?: string;
  items: Parameters<typeof StatCard>[0]["items"];
};

const StatSection = ({ stat, view, year, items }: StatSectionProps) => {
  const { openList } = useListParams();
  const { title, description, sort, isReversed, show } = stat;

  return (
    <StatCard
      title={title}
      description={description}
      items={items}
      onShowAll={() => openList({ view, year, sort, isReversed, show })}
    />
  );
};
