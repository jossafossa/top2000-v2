import { useMemo } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { LazyScroller } from "@components/LazyScroller";
import { ListHeader } from "@components/ListHeader";
import { ROW_HEIGHT, TrackRow } from "@components/TrackRow";
import { formatAmount } from "@utils/formatAmount";
import { groupByArtist } from "@utils/groupByArtist";
import { searchBy } from "@utils/searchBy";
import { sortBy } from "@utils/sortBy";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";

const NO_SONGS: EnhancedTrack[] = [];

export const ArtistList = () => {
  const { sortType, sortDirection, searchQuery, openArtist } = useListParams();
  const { data = NO_SONGS, isFetching } = useGetSongsQuery(YEARS);

  const artists = useMemo(
    () =>
      searchBy(
        sortBy(groupByArtist(data), sortType, sortDirection),
        searchQuery,
        ["artist"]
      ),
    [data, sortType, sortDirection, searchQuery]
  );

  return (
    <>
      <ListHeader
        title={`All artists since ${YEARS[YEARS.length - 1]}`}
        summary={!isFetching && formatAmount(artists.length, "artist")}
      />
      <LazyScroller
        height={ROW_HEIGHT}
        items={artists}
        isLoading={isFetching}
        renderItem={({ artist, image, amountOfSongs }) => (
          <TrackRow
            key={artist}
            image={image}
            title={artist}
            onClick={() => openArtist(artist)}
          >
            <footer>{formatAmount(amountOfSongs, "song")}</footer>
          </TrackRow>
        )}
      />
    </>
  );
};
