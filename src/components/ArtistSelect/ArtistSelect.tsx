import { useMemo, useRef, useState } from "react";
import { searchBy } from "@utils/searchBy";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import styles from "./ArtistSelect.module.scss";

type ArtistSelectProps = {
  /** The songs to choose artists from */
  songs: { artists: string[] }[];
};

/** Filters the list on one or more artists */
export const ArtistSelect = ({ songs }: ArtistSelectProps) => {
  const { selectedArtists } = useListParams();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <div
      className={styles.field}
      onBlur={({ currentTarget, relatedTarget }) =>
        !currentTarget.contains(relatedTarget) && setIsOpen(false)
      }
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        // Otherwise it closes the song that is open as well
        event.stopPropagation();
        setIsOpen(false);
        buttonRef.current?.focus();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {t("Artists")}
        {selectedArtists.length > 0 && <span>{selectedArtists.length}</span>}
      </button>
      {isOpen && <Options songs={songs} />}
    </div>
  );
};

const Options = ({ songs }: ArtistSelectProps) => {
  const { selectedArtists, setSelectedArtists } = useListParams();
  const [query, setQuery] = useState("");

  const artists = useMemo(() => {
    const amounts = new Map<string, number>();
    for (const artist of songs.flatMap(({ artists }) => artists)) {
      amounts.set(artist, (amounts.get(artist) ?? 0) + 1);
    }

    return Array.from(amounts, ([artist, amount]) => ({ artist, amount })).sort(
      (a, b) => a.artist.localeCompare(b.artist)
    );
  }, [songs]);
  const found = searchBy(artists, query, ["artist"]);

  const toggle = (artist: string) =>
    setSelectedArtists(
      selectedArtists.includes(artist)
        ? selectedArtists.filter((selected) => selected !== artist)
        : [...selectedArtists, artist]
    );

  return (
    // Focusable, so that a click inside does not count as leaving
    <div className={styles.panel} tabIndex={-1}>
      <input
        type="search"
        className={styles.search}
        autoFocus
        value={query}
        onChange={({ target }) => setQuery(target.value)}
        placeholder={t("Search artist")}
        aria-label={t("Search artist")}
      />
      <ul className={styles.options}>
        {found.map(({ artist, amount }) => (
          <li key={artist}>
            <label>
              <input
                type="checkbox"
                checked={selectedArtists.includes(artist)}
                onChange={() => toggle(artist)}
              />
              <span>{artist}</span>
              <small>{amount}</small>
            </label>
          </li>
        ))}
        {found.length === 0 && <li>{t("No artist found")}</li>}
      </ul>
    </div>
  );
};
