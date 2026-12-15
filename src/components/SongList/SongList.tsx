import { t } from "@utils/translate";
import { LazyScroller } from "@components/LazyScroller";
import { ListHeader } from "@components/ListHeader";
import { Song } from "@components/Song";
import { SongDialog } from "@components/SongDialog";
import { ROW_HEIGHT } from "@components/TrackRow";
import { formatAmount } from "@utils/formatAmount";
import { useListParams } from "@utils/useListParams";
import { useSongs } from "@utils/useSongs";
import { YEARS } from "@utils/years";

export const SongList = () => {
  const { songs, isLoading } = useSongs();
  const { sortType, openSong, openArtist } = useListParams();

  return (
    <>
      <ListHeader
        title={t("All songs since {year}", {
          year: YEARS[YEARS.length - 1],
        })}
        summary={!isLoading && formatAmount(songs.length, "song")}
      />
      <LazyScroller
        height={ROW_HEIGHT}
        items={songs}
        isLoading={isLoading}
        renderItem={(song, index) => (
          <Song
            key={`${song.title}-${index}`}
            song={song}
            sortType={sortType}
            onSelect={openSong}
            onSelectArtist={openArtist}
          />
        )}
      />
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
