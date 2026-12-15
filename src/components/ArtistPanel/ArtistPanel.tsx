import type { ComponentProps } from "react";
import type { Artist } from "@assets/Top2000Api";
import { MiniRow } from "@components/MiniRow";
import {
  Panel,
  PanelFacts,
  PanelHeader,
  PanelList,
  PanelSteps,
} from "@components/Panel";
import { formatAmount } from "@utils/formatAmount";
import { language } from "@utils/language";
import { sortByYear } from "@utils/sortByYear";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";

type ArtistPanelProps = {
  artist: Artist;
  steps: ComponentProps<typeof PanelSteps>;
  onClose: () => void;
};

export const ArtistPanel = ({ artist, steps, onClose }: ArtistPanelProps) => {
  const { selectedYear, openSong, openArtistInList } = useListParams();

  return (
    <Panel
      label={artist.artist}
      contentKey={artist.artist}
      onClose={onClose}
      toolbar={<PanelSteps {...steps} />}
    >
      <PanelHeader image={artist.image} title={artist.artist}>
        <button type="button" onClick={() => openArtistInList(artist.artist)}>
          {t("Search and sort in the list")}
        </button>
      </PanelHeader>

      <PanelFacts
        facts={[
          ...(selectedYear
            ? [
                {
                  label: t("In {year}", { year: selectedYear }),
                  value: formatAmount(
                    artist.songsPerYear[selectedYear] ?? 0,
                    "song"
                  ),
                },
              ]
            : []),
          {
            label: t("All years"),
            value: formatAmount(artist.amountOfSongs, "song"),
          },
          { label: t("Best position"), value: `#${artist.bestPosition}` },
          {
            label: t("Points"),
            value: artist.points.toLocaleString(language),
          },
        ]}
      />

      <PanelList
        title={
          selectedYear
            ? t("Songs by position in {year}", { year: selectedYear })
            : t("Songs by best position")
        }
      >
        {sortByYear(artist.songs, selectedYear).map((song) => (
          <MiniRow
            key={`${song.bestYear}-${song.bestPosition}`}
            image={song.image}
            title={song.title}
            // Only worth showing for a collab
            subtitle={song.artist === artist.artist ? undefined : song.artist}
            onClick={() => openSong(song.bestYear, song.bestPosition)}
          >
            <strong>
              {selectedYear
                ? (song.positions[selectedYear] ?? "–")
                : `#${song.bestPosition}`}
            </strong>
          </MiniRow>
        ))}
      </PanelList>
    </Panel>
  );
};
