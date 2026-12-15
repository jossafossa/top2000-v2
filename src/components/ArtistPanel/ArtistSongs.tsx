import { useState } from "react";
import type { Artist } from "@assets/Top2000Api";
import { MiniRow, ROW_HEIGHT } from "@components/MiniRow";
import { PanelList } from "@components/Panel";
import { searchBy } from "@utils/searchBy";
import { sortByYear } from "@utils/sortByYear";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import styles from "./ArtistSongs.module.scss";

/** Shorter lists don't need a search */
const SEARCH_FROM = 10;

type ArtistSongsProps = {
  artist: Artist;
};

export const ArtistSongs = ({ artist }: ArtistSongsProps) => {
  const { selectedYear, openSong } = useListParams();
  const [query, setQuery] = useState("");

  const songs = sortByYear(artist.songs, selectedYear);
  const found = searchBy(songs, query, ["title", "artist"]);
  const label = t("Search in songs of {artist}", { artist: artist.artist });

  return (
    <PanelList
      title={
        selectedYear
          ? t("Songs by position in {year}", { year: selectedYear })
          : t("Songs by best position")
      }
      search={
        songs.length >= SEARCH_FROM && (
          <input
            type="search"
            className={styles.search}
            value={query}
            onChange={({ target }) => setQuery(target.value)}
            placeholder={label}
            aria-label={label}
          />
        )
      }
      // Otherwise the panel gets shorter, and the search moves while typing
      minHeight={songs.length * ROW_HEIGHT}
    >
      {found.map((song) => (
        <MiniRow
          key={`${song.bestYear}-${song.bestPosition}`}
          image={song.image}
          title={song.title}
          // Only worth showing for a collab
          subtitle={song.artist === artist.artist ? undefined : song.artist}
          onClick={() => openSong(song.bestYear, song.bestPosition)}
        >
          <strong>
            {selectedYear
              ? (song.positions[selectedYear] ?? "–")
              : `#${song.bestPosition}`}
          </strong>
        </MiniRow>
      ))}
      {found.length === 0 && (
        <li className={styles.message}>{t("No song found")}</li>
      )}
    </PanelList>
  );
};
