import { memo } from "react";
import { type Artist as ArtistT } from "@assets/Top2000Api";
import { TrackRow } from "@components/TrackRow";

type ArtistProps = ArtistT;

export const Artist = memo(function Artist({
  artist,
  image,
  amountOfSongs,
}: ArtistProps) {
  return (
    <TrackRow image={image} title={artist}>
      <footer>
        <span>{amountOfSongs} songs</span>
      </footer>
    </TrackRow>
  );
});
