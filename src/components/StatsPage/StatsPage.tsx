import { t } from "@utils/translate";
import { formatAmount } from "@utils/formatAmount";
import { useMemo, useState } from "react";
import type { Artist, EnhancedTrack, RankedTrack } from "@assets/Top2000Api";
import { ListHeader } from "@components/ListHeader";
import { SongDialog } from "@components/SongDialog";
import { SongsPerYearChart } from "@components/SongsPerYearChart";
import { Spinner } from "@components/Spinner";
import { StatCard } from "@components/StatCard";
import { getArtistsOfYear } from "@utils/getArtists";
import {
  getArtistScore,
  getSongScore,
  getYearScore,
  type Score,
} from "@utils/getScore";
import { getYearTracks } from "@utils/getYearTracks";
import { groupByArtist } from "@utils/groupByArtist";
import { filterByShow, SONG_SHOW, YEAR_SHOW } from "@utils/showOptions";
import { sortBy } from "@utils/sortBy";
import {
  ARTIST_STATS,
  getYearStats,
  SONG_STATS,
  YEAR_ARTIST_STATS,
  type Stat,
} from "@utils/stats";
import { useListParams, type ListTarget } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";
import styles from "./StatsPage.module.scss";

const AMOUNT = 5;

export const StatsPage = () => {
  const { statsPeriod } = useListParams();
  const { data: songs, isFetching } = useGetSongsQuery(YEARS);

  if (!songs) {
    return isFetching ? (
      <Spinner />
    ) : (
      <p>
        {t("The stats could not be loaded. Reload the page to try again.")}
      </p>
    );
  }

  return statsPeriod === "year" ? (
    <YearStats songs={songs} />
  ) : (
    <AllTimeStats songs={songs} />
  );
};

type StatsProps = {
  songs: EnhancedTrack[];
};

const YearStats = ({ songs }: StatsProps) => {
  const { selectedYear, openList } = useListParams();
  const yearBefore = String(Number(selectedYear) - 1);
  // The first list has nothing to compare with
  const isFirst = !YEARS.includes(yearBefore);

  const { cards, totals } = useMemo(() => {
    const tracks = getYearTracks(songs, selectedYear);
    const tracksBefore = getYearTracks(songs, yearBefore);
    const count = (tracks: RankedTrack[], show: string) =>
      filterByShow(tracks, YEAR_SHOW, show).length;

    return {
      cards: getYearStats(yearBefore).map(({ isYearBefore, ...stat }) => {
        const year = isYearBefore ? yearBefore : selectedYear;

        return {
          ...getSongCard(
            stat,
            filterByShow(
              isYearBefore ? tracksBefore : tracks,
              YEAR_SHOW,
              stat.show
            ),
            (track) =>
              getYearScore(track, stat.sort) ?? {
                value: `#${track.position}`,
                detail: t("in {year}", { year }),
              },
            ({ position }) => ({ year, position })
          ),
          target: { view: "years", year },
        } satisfies SongCard;
      }),
      totals: [
        { label: t("New"), show: "new", year: selectedYear },
        { label: t("Back again"), show: "back", year: selectedYear },
        { label: t("Gone"), show: "leaving", year: yearBefore },
        { label: t("Did not move"), show: "unmoved", year: selectedYear },
      ].map((total) => ({
        ...total,
        amount: count(
          total.year === yearBefore ? tracksBefore : tracks,
          total.show
        ),
      })),
    };
  }, [songs, selectedYear, yearBefore]);

  return (
    <>
      <ListHeader
        title={t("Stats of {year}", { year: selectedYear })}
        summary={
          isFirst
            ? t("The first Top 2000, so there is nothing to compare it with")
            : t("Compared to {year}", { year: yearBefore })
        }
      />

      {!isFirst && (
        <ul className={styles.totals}>
          {totals.map(({ label, amount, show, year }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => openList({ view: "years", show, year })}
              >
                <span>{label}</span>
                <strong>{amount}</strong>
              </button>
            </li>
          ))}
        </ul>
      )}

      <StatCards
        songCards={isFirst ? [] : cards}
        artistStats={isFirst ? YEAR_ARTIST_STATS.slice(0, 1) : YEAR_ARTIST_STATS}
        artists={getArtistsOfYear(songs, selectedYear)}
        artistYear={selectedYear}
      />
    </>
  );
};

const AllTimeStats = ({ songs }: StatsProps) => {
  const cards = useMemo(
    () =>
      SONG_STATS.map(
        (stat): SongCard => ({
          ...getSongCard(
            stat,
            filterByShow(songs, SONG_SHOW, stat.show),
            (song) => getSongScore(song, stat.sort),
            ({ bestYear, bestPosition }) => ({
              year: bestYear,
              position: bestPosition,
            })
          ),
          target: { view: "songs" },
        })
      ),
    [songs]
  );
  const amountAlways = filterByShow(songs, SONG_SHOW, "always").length;

  return (
    <>
      <ListHeader
        title={t("Stats of all time")}
        summary={t("{songs} in {years}, {amount} of them in every list", {
          songs: formatAmount(songs.length, "song"),
          years: formatAmount(YEARS.length, "year"),
          amount: amountAlways,
        })}
      />

      <StatCards
        songCards={cards}
        artistStats={ARTIST_STATS}
        artists={groupByArtist(songs)}
      />

      <div className={styles.chart}>
        <SongsPerYearChart
          title={t("New songs per year")}
          // Everything was new in the first year
          years={YEARS.slice(0, -1)}
          getAmount={(year) =>
            songs.filter(({ debutYear }) => debutYear === year).length
          }
        />
      </div>
    </>
  );
};

/** A song is found by its position in a year */
type Place = { year: string; position: number };

type SongCard = {
  stat: Stat;
  /** The list that "Show all" opens */
  target: ListTarget;
  items: { title: string; subtitle: string; image: string; score: Score }[];
  /** Of the whole list, to go through in the popup */
  places: Place[];
};

const getSongCard = <T extends RankedTrack | EnhancedTrack>(
  stat: Stat,
  songs: T[],
  getScore: (song: T) => Score,
  getPlace: (song: T) => Place
) => {
  const sorted = sortBy(songs, stat.sort, !stat.isReversed);

  return {
    stat,
    items: sorted.slice(0, AMOUNT).map((song) => ({
      title: song.title,
      subtitle: song.artist,
      image: song.image,
      score: getScore(song),
    })),
    places: sorted.map(getPlace),
  };
};

type StatCardsProps = {
  songCards: SongCard[];
  artistStats: Stat[];
  artists: Artist[];
  artistYear?: string;
};

const StatCards = ({
  songCards,
  artistStats,
  artists,
  artistYear,
}: StatCardsProps) => {
  const { openSong, openArtist, openList } = useListParams();
  // The popup goes through the songs of the stat it was opened from
  const [places, setPlaces] = useState<Place[]>([]);

  return (
    <>
      <div className={styles.cards}>
        {songCards
          .filter(({ items }) => items.length > 0)
          .map(({ stat, target, items, places }) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              description={stat.description}
              items={items.map((item, index) => ({
                ...item,
                onClick: () => {
                  setPlaces(places);
                  openSong(places[index].year, places[index].position);
                },
              }))}
              onShowAll={() => openList({ ...target, ...getListParams(stat) })}
            />
          ))}

        {artistStats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            description={stat.description}
            items={sortBy(artists, stat.sort, true)
              .slice(0, AMOUNT)
              .map((artist) => ({
                title: artist.artist,
                image: artist.image,
                score: getArtistScore(artist, stat.sort),
                onClick: () => openArtist(artist.artist),
              }))}
            onShowAll={() =>
              openList({ view: "artists", artistYear, ...getListParams(stat) })
            }
          />
        ))}
      </div>

      <SongDialog list={places} getPlace={(place) => place} />
    </>
  );
};

const getListParams = ({ sort, isReversed, show }: Stat) => ({
  sort,
  isReversed,
  show,
});
