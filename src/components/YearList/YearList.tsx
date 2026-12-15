import { t } from "@utils/translate";
import { Position } from "@components/Position";
import { LazyScroller } from "@components/LazyScroller";
import { ListHeader } from "@components/ListHeader";
import { SongDialog } from "@components/SongDialog";
import { ROW_HEIGHT } from "@components/TrackRow";
import { formatAmount } from "@utils/formatAmount";
import { useListParams } from "@utils/useListParams";
import { useYears } from "@utils/useYears";

export const YearList = () => {
  const { positions, isLoading } = useYears();
  const { selectedYear, compareYear, sortType, openSong, openArtist } =
    useListParams();
  const amountOfNew = positions.filter(({ isNew }) => isNew).length;

  return (
    <>
      <ListHeader
        title={t("Top 2000 from {year}", { year: selectedYear })}
        summary={
          !isLoading &&
          (compareYear
            ? t("{songs}, {amount} not in {year}", {
                songs: formatAmount(positions.length, "song"),
                amount: amountOfNew,
                year: compareYear,
              })
            : formatAmount(positions.length, "song"))
        }
      />
      <LazyScroller
        height={ROW_HEIGHT}
        items={positions}
        isLoading={isLoading}
        renderItem={(position, index) => (
          <Position
            key={`${position.title}-${index}`}
            track={position}
            year={selectedYear}
            sortType={sortType}
            onSelect={openSong}
            onSelectArtist={openArtist}
          />
        )}
      />
      <SongDialog
        list={positions}
        getPlace={({ position }) => ({ year: selectedYear, position })}
      />
    </>
  );
};
