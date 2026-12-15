import { t } from "@utils/translate";
import { useMemo } from "react";
import { ListHeader } from "@components/ListHeader";
import { Score } from "@components/Score";
import { SongDialog } from "@components/SongDialog";
import { SongsPerYearChart } from "@components/SongsPerYearChart";
import { Spinner } from "@components/Spinner";
import { TrackRow } from "@components/TrackRow";
import { formatAmount } from "@utils/formatAmount";
import { getSongScore } from "@utils/getScore";
import { groupByArtist } from "@utils/groupByArtist";
import { searchBy } from "@utils/searchBy";
import { sortBy } from "@utils/sortBy";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";
import styles from "./ArtistPage.module.scss";

export const ArtistPage = () => {
  const { openedArtist, sortType, sortDirection, searchQuery, openSong } =
    useListParams();
  const { data, isFetching } = useGetSongsQuery(YEARS);

  const artist =
    data && groupByArtist(data).find(({ artist }) => artist === openedArtist);
  const songs = useMemo(
    () =>
      searchBy(
        sortBy(artist?.songs ?? [], sortType, sortDirection),
        searchQuery,
        ["title"]
      ),
    [artist, sortType, sortDirection, searchQuery]
  );

  if (!artist) {
    return isFetching ? (
      <Spinner />
    ) : (
      <p>
        {t("There are no songs of {artist} in the Top 2000.", {
          artist: openedArtist ?? "",
        })}
      </p>
    );
  }

  const amountInLatest = artist.songs.filter(
    ({ positions }) => positions[YEARS[0]] !== undefined
  ).length;

  return (
    <>
      <ListHeader
        title={artist.artist}
        summary={t("{songs}, {amount} in {year}", {
          songs: formatAmount(artist.amountOfSongs, "song"),
          amount: amountInLatest,
          year: YEARS[0],
        })}
      />

      <SongsPerYearChart
        title={t("Songs in the list per year")}
        getAmount={(year) =>
          artist.songs.filter(({ positions }) => positions[year] !== undefined)
            .length
        }
      />

      <div className={styles.songs}>
        {songs.map((song) => (
          <TrackRow
            key={`${song.bestYear}-${song.bestPosition}`}
            image={song.image}
            title={song.title}
            subtitle={[
              // Only worth showing for a collab
              ...(song.artist === artist.artist ? [] : [song.artist]),
              t("{times} in the list", {
                times: formatAmount(song.times, "time"),
              }),
            ].join(", ")}
            onClick={() => openSong(song.bestYear, song.bestPosition)}
          >
            <footer>
              <Score {...getSongScore(song, sortType)} />
            </footer>
          </TrackRow>
        ))}
      </div>

      <SongDialog
        list={songs}
        getPlace={({ bestYear, bestPosition }) => ({
          year: bestYear,
          position: bestPosition,
        })}
      />
    </>
  );
};
