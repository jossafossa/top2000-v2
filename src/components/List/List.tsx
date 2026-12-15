import { SongList } from "@components/SongList";
import { YearList } from "@components/YearList";
import { ArtistList } from "@components/ArtistList";
import { ArtistPage } from "@components/ArtistPage";
import { StatsPage } from "@components/StatsPage";
import { useListParams } from "@utils/useListParams";

export const List = () => {
  const { page } = useListParams();

  return (
    <>
      {page === "years" && <YearList />}
      {page === "songs" && <SongList />}
      {page === "artists" && <ArtistList />}
      {page === "artist" && <ArtistPage />}
      {page === "stats" && <StatsPage />}
    </>
  );
};
