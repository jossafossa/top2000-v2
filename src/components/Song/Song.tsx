import { memo } from "react";
import { type EnhancedTrack } from "@assets/Top2000Api";
import { Label } from "@components/Label";
import { TrackRow } from "@components/TrackRow";
import type { SortKey } from "@utils/sortBy";

type SongProps = {
  song: EnhancedTrack;
  sortType: SortKey;
  onSelect: (year: string, position: number) => void;
};

const getSortedValue = (song: EnhancedTrack, sortType: SortKey) => {
  if (sortType === "position") return song.averagePosition;
  if (sortType === "totalChange") return song.totalChange;
  if (sortType === "averageChange") return song.averageChange;
};

export const Song = memo(function Song({
  song,
  sortType,
  onSelect,
}: SongProps) {
  const { title, artist, image, position, positions } = song;
  const latestYear = Object.keys(positions).pop()!;
  const value = getSortedValue(song, sortType);

  return (
    <TrackRow
      image={image}
      title={title}
      subtitle={artist}
      position={position}
      onClick={() => onSelect(latestYear, positions[latestYear])}
    >
      <footer>{value !== undefined && <Label>{value}</Label>}</footer>
    </TrackRow>
  );
});
