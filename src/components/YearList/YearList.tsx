import { useCallback, useMemo } from "react";
import type { RankedTrack } from "@assets/Top2000Api";
import { ChangeLabel, NewLabel } from "@components/ChangeLabel";
import { ArtistSelect } from "@components/ArtistSelect";
import { ArtistTags } from "@components/ArtistTags";
import { Chips } from "@components/Chips";
import { DetailPanel } from "@components/DetailPanel";
import { HistoryLine } from "@components/HistoryLine";
import { HourHeading } from "@components/HourHeading";
import { CompareSelect, FilterRow, ListBar, SortSelect } from "@components/ListBar";
import { ListPage } from "@components/ListPage";
import { TrackRow } from "@components/TrackRow";
import { getHour } from "@utils/airHour";
import { formatAmount } from "@utils/formatAmount";
import { formatDay, formatTime } from "@utils/formatAirTime";
import { getYearScore, type Score } from "@utils/getScore";
import { searchByPosition } from "@utils/searchByPosition";
import { filterByArtist } from "@utils/filterByArtist";
import { filterByShow, getShowChips, YEAR_SHOW } from "@utils/showOptions";
import { sortBy } from "@utils/sortBy";
import { YEAR_SORT } from "@utils/sortOptions";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { usePlaying } from "@utils/usePlaying";
import { useSelection } from "@utils/useSelection";
import { useAirTimes, useYearTracks } from "@utils/useYearTracks";
import { YEARS } from "@utils/years";

export const YearList = ({ year }: { year: string }) => {
  const {
    compareYear,
    sortType,
    sortDirection,
    searchQuery,
    selectedArtists,
    selectedShow,
    setSelectedShow,
    openSong,
    openArtist,
  } = useListParams();
  const { tracks, isLoading, isComplete } = useYearTracks(year, compareYear);
  const { song } = useSelection();
  const airTimes = useAirTimes(year);
  const { now, isOnAir, playing } = usePlaying();
  // Only the order of the list is the order on the radio
  const hasHours =
    isOnAir && airTimes !== undefined && sortType === "position";

  const artistTracks = useMemo(
    () => filterByArtist(tracks, selectedArtists),
    [tracks, selectedArtists]
  );
  const items = useMemo(
    () =>
      searchByPosition(
        filterByShow(
          sortBy(artistTracks, sortType, sortDirection),
          YEAR_SHOW,
          selectedShow
        ),
        searchQuery,
        ["title", "artist"]
      ),
    [artistTracks, sortType, sortDirection, selectedShow, searchQuery]
  );
  const chips = useMemo(
    () =>
      getShowChips(artistTracks, YEAR_SHOW, selectedShow).filter(
        // The newest list has no year after it
        ({ value }) => value !== "leaving" || year !== YEARS[0]
      ),
    [artistTracks, selectedShow, year]
  );

  const getAirHour = useCallback(
    ({ position }: RankedTrack) => {
      const airTime = airTimes?.get(position);
      return airTime && getHour(airTime);
    },
    [airTimes]
  );

  const getScore = (track: RankedTrack): Score | undefined => {
    const score = getYearScore(track, sortType);
    if (score) return score;

    const airTime = airTimes?.get(track.position);
    // The heading already says it
    if (airTime && !hasHours) {
      return { value: formatTime(airTime), detail: formatDay(airTime) };
    }
    return track.times ? getYearScore(track, "times") : undefined;
  };

  const openedPosition = song?.positions[year];

  return (
    <>
      <ListPage
        items={items}
        isLoading={isLoading || (!isComplete && items.length === 0)}
        hasFailed={tracks.length === 0}
        openedIndex={items.findIndex(
          ({ position }) => position === openedPosition
        )}
        getGroup={hasHours ? getAirHour : undefined}
        renderHeading={(hour) => (
          <HourHeading hour={hour} isNow={hour === getHour(now)} />
        )}
        renderItem={(track) => (
          <TrackRow
            position={track.position}
            image={track.image}
            title={track.title}
            subtitle={track.artist}
            change={<Change track={track} />}
            history={
              track.positions && (
                <HistoryLine positions={track.positions} year={year} />
              )
            }
            score={getScore(track)}
            isScoreFirst={["times", "streak", "yearsAway"].includes(sortType)}
            isSelected={track.position === openedPosition}
            isPlaying={
              year === YEARS[0] &&
              track.position === playing?.position &&
              !playing.isOver
            }
            onClick={() => openSong(year, track.position)}
            onSubtitleClick={() => openArtist(track.artist)}
          />
        )}
      >
        <ListBar
          title={t("Top 2000 from {year}", { year })}
          summary={!isLoading && formatAmount(items.length, "song")}
          footer={<ArtistTags />}
        >
          <CompareSelect />
          <SortSelect options={YEAR_SORT} />
          {isComplete && (
            <FilterRow>
              <ArtistSelect songs={tracks} />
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

      <DetailPanel
        list={items}
        getPlace={({ position }) => ({ year, position })}
      />
    </>
  );
};

const Change = ({ track }: { track: RankedTrack }) => {
  const { change, isNew, times = 1 } = track;

  if (isNew) return <NewLabel>{times > 1 ? t("Back") : t("New")}</NewLabel>;
  return change === undefined ? null : <ChangeLabel change={change} />;
};
