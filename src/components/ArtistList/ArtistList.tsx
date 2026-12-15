import { t } from "@utils/translate";
import { useMemo } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { LazyScroller } from "@components/LazyScroller";
import { ListHeader } from "@components/ListHeader";
import { Score } from "@components/Score";
import { ROW_HEIGHT, TrackRow } from "@components/TrackRow";
import { formatAmount } from "@utils/formatAmount";
import { getArtistsOfYear } from "@utils/getArtists";
import { getArtistScore } from "@utils/getScore";
import { groupByArtist } from "@utils/groupByArtist";
import { searchBy } from "@utils/searchBy";
import { sortBy } from "@utils/sortBy";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";

const NO_SONGS: EnhancedTrack[] = [];

export const ArtistList = () => {
  const { sortType, sortDirection, searchQuery, artistYear, openArtist } =
    useListParams();
  const { data = NO_SONGS, isFetching } = useGetSongsQuery(YEARS);

  const artists = useMemo(
    () =>
      searchBy(
        sortBy(
          artistYear ? getArtistsOfYear(data, artistYear) : groupByArtist(data),
          sortType,
          sortDirection
        ),
        searchQuery,
        ["artist"]
      ),
    [data, artistYear, sortType, sortDirection, searchQuery]
  );

  return (
    <>
      <ListHeader
        title={
          artistYear
            ? t("Artists from {year}", { year: artistYear })
            : t("All artists since {year}", { year: YEARS[YEARS.length - 1] })
        }
        summary={!isFetching && formatAmount(artists.length, "artist")}
      />
      <LazyScroller
        height={ROW_HEIGHT}
        items={artists}
        isLoading={isFetching}
        renderItem={(artist) => (
          <TrackRow
            key={artist.artist}
            image={artist.image}
            title={artist.artist}
            onClick={() => openArtist(artist.artist)}
          >
            <footer>
              <Score {...getArtistScore(artist, sortType)} />
            </footer>
          </TrackRow>
        )}
      />
    </>
  );
};
