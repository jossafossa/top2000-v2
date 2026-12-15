import { ArtistList } from "@components/ArtistList";
import { SongList } from "@components/SongList";
import { StatsPage } from "@components/StatsPage";
import { YearList } from "@components/YearList";
import { useListParams } from "@utils/useListParams";

export const List = () => {
  const { view, selectedYear } = useListParams();

  if (view === "artists") return <ArtistList />;
  if (view === "stats") return <StatsPage />;
  return selectedYear ? <YearList year={selectedYear} /> : <SongList />;
};
