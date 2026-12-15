import { SongList } from "@components/SongList";
import { YearList } from "@components/YearList";
import { ArtistList } from "@components/ArtistList";
import { useListParams } from "@utils/useListParams";

export const List = () => {
  const { listType } = useListParams();

  return (
    <>
      {listType === "years" && <YearList />}
      {listType === "songs" && <SongList />}
      {listType === "artists" && <ArtistList />}
    </>
  );
};
