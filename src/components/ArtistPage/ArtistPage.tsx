import { useMemo } from "react";
import { ListHeader } from "@components/ListHeader";
import { SongDialog } from "@components/SongDialog";
import { SongsPerYearChart } from "@components/SongsPerYearChart";
import { Spinner } from "@components/Spinner";
import { TrackRow } from "@components/TrackRow";
import { formatAmount } from "@utils/formatAmount";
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
      <p>There are no songs of {openedArtist} in the Top 2000.</p>
    );
  }

  const amountInLatest = artist.songs.filter(
    ({ positions }) => positions[YEARS[0]] !== undefined
  ).length;

  return (
    <>
      <ListHeader
        title={artist.artist}
        summary={`${formatAmount(artist.amountOfSongs, "song")}, ${amountInLatest} in ${YEARS[0]}`}
      />

      <SongsPerYearChart songs={artist.songs} />

      <div className={styles.songs}>
        {songs.map(({ title, artist: songArtist, image, positions, bestPosition, bestYear }) => (
          <TrackRow
            key={`${bestYear}-${bestPosition}`}
            image={image}
            title={title}
            subtitle={[
              // Only worth showing for a collab
              ...(songArtist === artist.artist ? [] : [songArtist]),
              `${formatAmount(Object.keys(positions).length, "time")} in the list`,
            ].join(", ")}
            onClick={() => openSong(bestYear, bestPosition)}
          >
            <footer>
              Best {bestPosition} in {bestYear}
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
