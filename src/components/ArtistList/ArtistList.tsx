import { LazyScroller } from "@components/LazyScroller";
import { Artist } from "@components/Artist";
import { ROW_HEIGHT } from "@components/TrackRow";
import { useArtists } from "@utils/useArtists";

export const ArtistList = () => {
  const { artists, isLoading } = useArtists();

  return (
    <LazyScroller
      height={ROW_HEIGHT}
      items={artists}
      isLoading={isLoading}
      renderItem={(artist, index) => (
        <Artist key={`${artist.artist}-${index}`} {...artist} />
      )}
    />
  );
};
