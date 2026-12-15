import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import styles from "./ArtistTags.module.scss";

/** The artists that the list is filtered on, to remove again */
export const ArtistTags = () => {
  const { selectedArtists, setSelectedArtists } = useListParams();

  if (selectedArtists.length === 0) return null;

  return (
    <ul className={styles.tags} aria-label={t("Artists")}>
      {selectedArtists.map((artist) => (
        <li key={artist}>
          <button
            type="button"
            className={styles.tag}
            onClick={() =>
              setSelectedArtists(
                selectedArtists.filter((selected) => selected !== artist)
              )
            }
            aria-label={t("Remove filter {label}", { label: artist })}
          >
            {artist} <span aria-hidden>✕</span>
          </button>
        </li>
      ))}
      {selectedArtists.length > 1 && (
        <li>
          <button
            type="button"
            className={styles.clear}
            onClick={() => setSelectedArtists([])}
          >
            {t("Clear all")}
          </button>
        </li>
      )}
    </ul>
  );
};
