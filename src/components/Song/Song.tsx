import { memo } from "react";
import { type EnhancedTrack } from "@assets/Top2000Api";
import { Label } from "@components/Label";
import { TrackRow } from "@components/TrackRow";
import { getChangeStyle } from "@utils/getChangeStyle";

type SongProps = {
  song: EnhancedTrack;
  sortType: keyof EnhancedTrack;
};

export const Song = memo(function Song({ song, sortType }: SongProps) {
  const { title, artist, image, position } = song;
  const value = song[sortType === "position" ? "averagePosition" : sortType];
  const showLabel = sortType !== "title" && sortType !== "artist";

  return (
    <TrackRow image={image} title={title} subtitle={artist} position={position}>
      {showLabel && (
        <Label title={sortType} style={getChangeStyle(Number(value))}>
          {String(value)}
        </Label>
      )}
    </TrackRow>
  );
});
