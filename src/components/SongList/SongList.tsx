import { useMemo } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { ArtistSelect } from "@components/ArtistSelect";
import { ArtistTags } from "@components/ArtistTags";
import { Chips } from "@components/Chips";
import { DetailPanel } from "@components/DetailPanel";
import { HistoryLine } from "@components/HistoryLine";
import { FilterRow, ListBar, SortSelect } from "@components/ListBar";
import { ListPage } from "@components/ListPage";
import { TrackRow } from "@components/TrackRow";
import { formatAmount } from "@utils/formatAmount";
import { getSongScore } from "@utils/getScore";
import { searchByPosition } from "@utils/searchByPosition";
import { filterByArtist } from "@utils/filterByArtist";
import { filterByShow, getShowChips, SONG_SHOW } from "@utils/showOptions";
import { sortBy, type SortKey } from "@utils/sortBy";
import { SONG_SORT } from "@utils/sortOptions";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { useSelection } from "@utils/useSelection";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";

const NO_SONGS: EnhancedTrack[] = [];
/** Says nothing about how good a song is, so keep the rank by average */
const KEEPS_POSITION: SortKey[] = ["position", "title", "artist"];

const getPlace = ({ bestYear, bestPosition }: EnhancedTrack) => ({
  year: bestYear,
  position: bestPosition,
});

export const SongList = () => {
  const {
    sortType,
    sortDirection,
    searchQuery,
    selectedArtists,
    selectedShow,
    setSelectedShow,
    openSong,
    openArtist,
  } = useListParams();
  const { data: songs = NO_SONGS, isFetching } = useGetSongsQuery(YEARS);
  const { song: openedSong } = useSelection();

  const items = useMemo(() => {
    const sorted = filterByShow(
      sortBy(songs, sortType, sortDirection),
      SONG_SHOW,
      selectedShow
    );

    // The number in front is the place in this list, also after a search or
    // with only some artists
    const ranked = KEEPS_POSITION.includes(sortType)
      ? sorted
      : sorted.map((song, index) => ({ ...song, position: index + 1 }));

    return searchByPosition(
      filterByArtist(ranked, selectedArtists),
      searchQuery,
      ["title", "artist"]
    );
  }, [
    songs,
    sortType,
    sortDirection,
    selectedShow,
    selectedArtists,
    searchQuery,
  ]);
  const chips = useMemo(
    () =>
      getShowChips(
        filterByArtist(songs, selectedArtists),
        SONG_SHOW,
        selectedShow
      ),
    [songs, selectedArtists, selectedShow]
  );

  // The place in the list can be another one than the rank
  const isOpened = ({ positions }: EnhancedTrack) =>
    positions === openedSong?.positions;

  return (
    <>
      <ListPage
        items={items}
        isLoading={isFetching}
        hasFailed={songs.length === 0}
        openedIndex={items.findIndex(isOpened)}
        renderItem={(song) => (
          <TrackRow
            position={song.position}
            image={song.image}
            title={song.title}
            subtitle={song.artist}
            history={<HistoryLine positions={song.positions} />}
            score={getSongScore(song, sortType)}
            isScoreFirst
            isSelected={isOpened(song)}
            onClick={() => openSong(song.bestYear, song.bestPosition)}
            onSubtitleClick={() => openArtist(song.artist)}
          />
        )}
      >
        <ListBar
          title={t("All songs since {year}", { year: YEARS[YEARS.length - 1] })}
          summary={!isFetching && formatAmount(items.length, "song")}
          footer={<ArtistTags />}
        >
          <SortSelect options={SONG_SORT} />
          {songs.length > 0 && (
            <FilterRow>
              <ArtistSelect songs={songs} />
              <Chips
                label={t("Show")}
                chips={chips}
                selected={selectedShow}
                onSelect={setSelectedShow}
              />
            </FilterRow>
          )}
        </ListBar>
      </ListPage>

      <DetailPanel list={items} getPlace={getPlace} />
    </>
  );
};
