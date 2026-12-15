import type { ComponentProps } from "react";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { MiniRow } from "@components/MiniRow";
import {
  Panel,
  PanelFacts,
  PanelHeader,
  PanelList,
  PanelSteps,
  type Fact,
} from "@components/Panel";
import { formatFullDay, formatTime } from "@utils/formatAirTime";
import { getSongScore } from "@utils/getScore";
import { groupByArtist } from "@utils/groupByArtist";
import { sortByYear } from "@utils/sortByYear";
import type { SortKey } from "@utils/sortBy";
import { SONG_SORT } from "@utils/sortOptions";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { useAirTimes } from "@utils/useYearTracks";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";
import styles from "./SongPanel.module.scss";

const MOST_OTHER_SONGS = 6;

type SongPanelProps = {
  song: EnhancedTrack;
  steps: ComponentProps<typeof PanelSteps>;
  onClose: () => void;
};

export const SongPanel = ({ song, steps, onClose }: SongPanelProps) => {
  const { selectedYear, compareYear, openSong, openArtist } = useListParams();
  const { data: songs = [] } = useGetSongsQuery(YEARS);
  const position = selectedYear && song.positions[selectedYear];
  const airTime = useAirTimes(selectedYear)?.get(position || 0);

  const otherSongs = sortByYear(
    groupByArtist(songs)
      .find(({ artist }) => artist === song.artist)
      ?.songs.filter(({ positions }) => positions !== song.positions) ?? [],
    selectedYear
  );

  return (
    <Panel
      label={song.title}
      contentKey={`${song.bestYear}-${song.bestPosition}`}
      onClose={onClose}
      toolbar={<PanelSteps {...steps} />}
    >
      <PanelHeader image={song.image} title={song.title}>
        {song.artists.map((artist) => (
          <button key={artist} type="button" onClick={() => openArtist(artist)}>
            {artist}
          </button>
        ))}
      </PanelHeader>

      <p className={styles.summary}>
        {getSummary(song, selectedYear, compareYear)}
      </p>
      {airTime && (
        <p className={styles.airTime}>
          {t("On the radio {day} at {time}.", {
            day: formatFullDay(airTime),
            time: formatTime(airTime),
          })}
        </p>
      )}

      <PanelFacts facts={getFacts(song)} />

      {otherSongs.length > 0 && (
        <PanelList title={t("More by {artist}", { artist: song.artist })}>
          {otherSongs.slice(0, MOST_OTHER_SONGS).map((other) => (
            <MiniRow
              key={`${other.bestYear}-${other.bestPosition}`}
              image={other.image}
              title={other.title}
              onClick={() => openSong(other.bestYear, other.bestPosition)}
            >
              <strong>
                {selectedYear
                  ? (other.positions[selectedYear] ?? "–")
                  : `#${other.bestPosition}`}
              </strong>
            </MiniRow>
          ))}
        </PanelList>
      )}
    </Panel>
  );
};

/** One sentence about the song in the selected year */
const getSummary = (
  song: EnhancedTrack,
  year: string | undefined,
  compareYear: string | undefined
) => {
  if (!year) {
    return t("Number {position} of all songs, by average position.", {
      position: song.position,
    });
  }

  const position = song.positions[year];
  if (!position) return t("Not in the list of {year}.", { year });
  if (!compareYear) return t("Number {position} in {year}.", { position, year });

  const previous = song.positions[compareYear];
  const values = { position, year, previous, compareYear };
  if (!previous) {
    return song.debutYear === year
      ? t("Number {position} in {year}, for the first time.", values)
      : t("Number {position} in {year}, and not in {compareYear}.", values);
  }
  if (previous === position) {
    return t("Number {position} in {year}, the same as in {compareYear}.", values);
  }

  const places = Math.abs(previous - position);
  return previous > position
    ? t(
        "Number {position} in {year}, up {places} from {previous} in {compareYear}.",
        { ...values, places }
      )
    : t(
        "Number {position} in {year}, down {places} from {previous} in {compareYear}.",
        { ...values, places }
      );
};

const getFacts = (song: EnhancedTrack): Fact[] => {
  const keys: SortKey[] = ["bestPosition", "debutPosition", "position"];
  if (song.numberOnes > 0) keys.push("numberOnes");
  if (song.biggestClimb > 0) keys.push("biggestClimb");
  if (song.biggestDrop > 0) keys.push("biggestDrop");
  if (song.longestBreak > 0) keys.push("longestBreak");

  return [
    {
      label: t("Times in the list"),
      value: song.times,
      detail: t("of {total}", { total: YEARS.length }),
    },
    ...keys.map((key) => {
      const { value, detail } = getSongScore(song, key);
      return {
        label: SONG_SORT[key]!,
        value,
        // The label already says it
        detail: ["position", "numberOnes"].includes(key) ? undefined : detail,
      };
    }),
  ];
};
