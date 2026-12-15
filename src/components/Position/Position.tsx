import { t } from "@utils/translate";
import { memo } from "react";
import { type RankedTrack } from "@assets/Top2000Api";
import { Label } from "@components/Label";
import { Score } from "@components/Score";
import { TrackRow } from "@components/TrackRow";
import { getChangeStyle } from "@utils/getChangeStyle";
import { getYearScore } from "@utils/getScore";
import type { SortKey } from "@utils/sortBy";

type PositionProps = {
  track: RankedTrack;
  year: string;
  sortType: SortKey;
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
  sortType,
  onSelect,
  onSelectArtist,
}: PositionProps) {
  const { title, artist, image, change, isNew, position } = track;
  // The label already shows the change
  const score = sortType !== "change" && getYearScore(track, sortType);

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
        {score && <Score {...score} />}
        {!score && isNew && <Label>{t("new")}</Label>}
        {!score && !isNew && change !== undefined && (
          <Label style={getChangeStyle(change)}>{getChangeLabel(change)}</Label>
        )}
      </footer>
    </TrackRow>
  );
});
