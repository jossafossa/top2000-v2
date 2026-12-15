import { memo } from "react";
import { type RankedTrack } from "@assets/Top2000Api";
import { Label } from "@components/Label";
import { TrackRow } from "@components/TrackRow";
import { getChangeStyle } from "@utils/getChangeStyle";

type PositionProps = {
  track: RankedTrack;
  year: string;
  onSelect: (year: string, position: number) => void;
  onSelectArtist: (artist: string) => void;
};

const getChangeLabel = (change: number) => {
  if (change === 0) return "-";
  return change > 0 ? `+${change}` : change;
};

export const Position = memo(function Position({
  track,
  year,
  onSelect,
  onSelectArtist,
}: PositionProps) {
  const { title, artist, image, change, isNew, position } = track;

  return (
    <TrackRow
      image={image}
      title={title}
      subtitle={artist}
      position={position}
      onSubtitleClick={() => onSelectArtist(artist)}
      onClick={() => onSelect(year, position)}
    >
      <footer>
        {isNew && <Label>new</Label>}
        {!isNew && change !== undefined && (
          <Label style={getChangeStyle(change)}>{getChangeLabel(change)}</Label>
        )}
      </footer>
    </TrackRow>
  );
});
