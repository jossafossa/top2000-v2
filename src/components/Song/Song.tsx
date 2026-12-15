import { memo } from "react";
import { type EnhancedTrack } from "@assets/Top2000Api";
import { Score } from "@components/Score";
import { TrackRow } from "@components/TrackRow";
import { getSongScore } from "@utils/getScore";
import type { SortKey } from "@utils/sortBy";

type SongProps = {
  song: EnhancedTrack;
  sortType: SortKey;
  onSelect: (year: string, position: number) => void;
  onSelectArtist: (artist: string) => void;
};

export const Song = memo(function Song({
  song,
  sortType,
  onSelect,
  onSelectArtist,
}: SongProps) {
  const { title, artist, image, position, bestYear, bestPosition } = song;

  return (
    <TrackRow
      image={image}
      title={title}
      subtitle={artist}
      position={position}
      onSubtitleClick={() => onSelectArtist(artist)}
      onClick={() => onSelect(bestYear, bestPosition)}
    >
      <footer>
        <Score {...getSongScore(song, sortType)} />
      </footer>
    </TrackRow>
  );
});
