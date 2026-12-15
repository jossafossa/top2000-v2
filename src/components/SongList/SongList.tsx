import { LazyScroller } from "@components/LazyScroller";
import { Song } from "@components/Song";
import { ROW_HEIGHT } from "@components/TrackRow";
import { useListParams } from "@utils/useListParams";
import { useSongs } from "@utils/useSongs";

export const SongList = () => {
  const { songs, isLoading } = useSongs();
  const { sortType } = useListParams();

  return (
    <LazyScroller
      height={ROW_HEIGHT}
      items={songs}
      isLoading={isLoading}
      renderItem={(song, index) => (
        <Song key={`${song.id}-${index}`} song={song} sortType={sortType} />
      )}
    />
  );
};
