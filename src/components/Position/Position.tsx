import { memo } from "react";
import { type Track } from "@assets/Top2000Api";
import { Label } from "@components/Label";
import { TrackRow } from "@components/TrackRow";
import { getChangeStyle } from "@utils/getChangeStyle";

type PositionProps = Track;

const getChangeLabel = (change: number) => {
  if (change === 0) return "-";
  return change > 0 ? `+${change}` : change;
};

export const Position = memo(function Position({
  title,
  artist,
  image,
  change,
  isNew,
  position,
}: PositionProps) {
  return (
    <TrackRow image={image} title={title} subtitle={artist} position={position}>
      <footer>
        {isNew && <Label>new</Label>}
        <Label style={getChangeStyle(change)}>{getChangeLabel(change)}</Label>
      </footer>
    </TrackRow>
  );
});
