import { useMemo } from "react";
import { useGetSongsQuery } from "../../store";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { useSelection } from "@utils/useSelection";
import { YEARS } from "@utils/years";
import { Dial, type DialProps } from "./Dial";

type Content = Pick<DialProps, "name" | "description" | "positions" | "amounts">;

/** Picks the year of everything below it, and shows what is open over the years */
export const YearDial = () => {
  const { view, selectedYear, setSelectedYear } = useListParams();
  const { data: songs } = useGetSongsQuery(YEARS);
  const { song, artist } = useSelection();

  const newSongs = useMemo(() => {
    const amounts: Record<string, number> = {};
    for (const { debutYear } of songs ?? []) {
      amounts[debutYear] = (amounts[debutYear] ?? 0) + 1;
    }
    // Everything was new in the first year
    delete amounts[YEARS[YEARS.length - 1]];
    return amounts;
  }, [songs]);

  const getContent = (): Content => {
    if (song) {
      return {
        name: song.title,
        description: t("Position per year"),
        positions: song.positions,
      };
    }
    if (artist) {
      return {
        name: artist.artist,
        description: t("Songs in the list per year"),
        amounts: artist.songsPerYear,
      };
    }
    if (view === "stats" && songs) {
      return { description: t("New songs per year"), amounts: newSongs };
    }
    return {
      description: t("Pick a year, or a song to see its history here"),
    };
  };

  return (
    <Dial
      {...getContent()}
      selectedYear={selectedYear}
      onSelect={setSelectedYear}
    />
  );
};
