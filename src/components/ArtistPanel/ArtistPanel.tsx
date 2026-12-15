import type { ComponentProps } from "react";
import type { Artist } from "@assets/Top2000Api";
import { Panel, PanelFacts, PanelHeader, PanelSteps } from "@components/Panel";
import { formatAmount } from "@utils/formatAmount";
import { language } from "@utils/language";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { ArtistSongs } from "./ArtistSongs";

type ArtistPanelProps = {
  artist: Artist;
  steps: ComponentProps<typeof PanelSteps>;
  onClose: () => void;
};

export const ArtistPanel = ({ artist, steps, onClose }: ArtistPanelProps) => {
  const { selectedYear, openArtistInList } = useListParams();

  return (
    <Panel
      label={artist.artist}
      contentKey={artist.artist}
      onClose={onClose}
      toolbar={<PanelSteps {...steps} />}
    >
      <PanelHeader image={artist.image} title={artist.artist}>
        <button type="button" onClick={() => openArtistInList(artist.artist)}>
          {t("Show in list")}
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

      {/* The key empties the search for another artist */}
      <ArtistSongs key={artist.artist} artist={artist} />
    </Panel>
  );
};
