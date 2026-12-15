import { useMemo } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { ChangeLabel } from "@components/ChangeLabel";
import { DetailPanel } from "@components/DetailPanel";
import { HistoryBars } from "@components/HistoryBars";
import { ListBar, SortSelect } from "@components/ListBar";
import { ListPage } from "@components/ListPage";
import { TrackRow } from "@components/TrackRow";
import { formatAmount } from "@utils/formatAmount";
import { getArtistsOfYear } from "@utils/getArtists";
import { getArtistScore } from "@utils/getScore";
import { groupByArtist } from "@utils/groupByArtist";
import { searchByPosition } from "@utils/searchByPosition";
import { sortBy } from "@utils/sortBy";
import { ARTIST_SORT, YEAR_ARTIST_SORT } from "@utils/sortOptions";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";

const NO_SONGS: EnhancedTrack[] = [];
const FIRST_YEAR = YEARS[YEARS.length - 1];

export const ArtistList = () => {
  const {
    selectedYear,
    sortType,
    sortDirection,
    searchQuery,
    openedArtist,
    openArtist,
  } = useListParams();
  const { data: songs = NO_SONGS, isFetching } = useGetSongsQuery(YEARS);

  const items = useMemo(() => {
    const artists = sortBy(
      selectedYear ? getArtistsOfYear(songs, selectedYear) : groupByArtist(songs),
      sortType,
      sortDirection
    ).map((artist, index) => ({ ...artist, position: index + 1 }));

    return searchByPosition(artists, searchQuery, ["artist"]);
  }, [songs, selectedYear, sortType, sortDirection, searchQuery]);

  return (
    <>
      <ListPage
        items={items}
        isLoading={isFetching}
        hasFailed={songs.length === 0}
        openedIndex={items.findIndex(({ artist }) => artist === openedArtist)}
        renderItem={(item) => (
          <TrackRow
            position={item.position}
            image={item.image}
            title={item.artist}
            // Everyone is new in the first list
            change={
              selectedYear !== FIRST_YEAR &&
              Boolean(item.extraSongs) && (
                <ChangeLabel change={item.extraSongs ?? 0} />
              )
            }
            history={
              <HistoryBars amounts={item.songsPerYear} year={selectedYear} />
            }
            score={getArtistScore(item, sortType)}
            isScoreFirst
            isSelected={item.artist === openedArtist}
            onClick={() => openArtist(item.artist)}
          />
        )}
      >
        <ListBar
          title={
            selectedYear
              ? t("Artists from {year}", { year: selectedYear })
              : t("All artists since {year}", { year: FIRST_YEAR })
          }
          summary={!isFetching && formatAmount(items.length, "artist")}
        >
          <SortSelect options={selectedYear ? YEAR_ARTIST_SORT : ARTIST_SORT} />
        </ListBar>
      </ListPage>

      <DetailPanel artists={items} />
    </>
  );
};
