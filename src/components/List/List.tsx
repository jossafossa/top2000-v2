import { SongList } from "@components/SongList";
import { YearList } from "@components/YearList";
import { ArtistList } from "@components/ArtistList";

export type ListType = "years" | "songs" | "artists";

type ListProps = {
  type: ListType;
};

export const List = ({ type }: ListProps) => {
  return (
    <>
      {type === "years" && <YearList />}
      {type === "songs" && <SongList />}
      {type === "artists" && <ArtistList />}
    </>
  );
};
