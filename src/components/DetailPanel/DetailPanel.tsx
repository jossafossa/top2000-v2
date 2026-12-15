import { ArtistPanel } from "@components/ArtistPanel";
import { Panel } from "@components/Panel";
import { SongPanel } from "@components/SongPanel";
import { Spinner } from "@components/Spinner";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { useSelection } from "@utils/useSelection";

/** A song is found by its position in a year */
type Place = { year: string; position: number };

type DetailPanelProps<T> =
  | {
      /** The list on screen, to go to the previous and next song */
      list: T[];
      getPlace: (item: T) => Place;
      artists?: undefined;
    }
  | {
      list?: undefined;
      getPlace?: undefined;
      /** The artists on screen, to go to the previous and next one */
      artists?: { artist: string }[];
    };

/** The song or artist that is open */
export const DetailPanel = <T,>({
  list,
  getPlace,
  artists = [],
}: DetailPanelProps<T>) => {
  const { openedSong, openedArtist, switchSong, switchArtist, closePanel } =
    useListParams();
  const { song, artist, isFetching } = useSelection();

  if (song) {
    const index = list
      ? list.findIndex((item) => {
          const { year, position } = getPlace(item);
          return song.positions[year] === position;
        })
      : -1;

    return (
      <SongPanel
        song={song}
        steps={{
          index,
          total: list?.length ?? 0,
          onGoTo: (newIndex) => {
            if (!list) return;
            const { year, position } = getPlace(list[newIndex]);
            switchSong(year, position);
          },
        }}
        onClose={closePanel}
      />
    );
  }

  if (artist) {
    return (
      <ArtistPanel
        artist={artist}
        steps={{
          index: artists.findIndex((item) => item.artist === artist.artist),
          total: artists.length,
          onGoTo: (newIndex) => switchArtist(artists[newIndex].artist),
        }}
        onClose={closePanel}
      />
    );
  }

  const opened = openedSong ?? openedArtist;
  if (!opened) return null;

  return (
    <Panel
      label={openedSong ? t("Song") : t("Artist")}
      contentKey={opened}
      onClose={closePanel}
    >
      {isFetching ? (
        <Spinner />
      ) : (
        <p>
          {openedArtist
            ? t("There are no songs of {artist} in the Top 2000.", {
                artist: openedArtist,
              })
            : t("This song could not be loaded. Reload the page to try again.")}
        </p>
      )}
    </Panel>
  );
};
