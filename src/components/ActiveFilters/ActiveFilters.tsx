import { useListParams } from "@utils/useListParams";
import styles from "./ActiveFilters.module.scss";

type ActiveFiltersProps = {
  hasArtists: boolean;
};

/** Everything that hides songs from the list, to remove again */
export const ActiveFilters = ({ hasArtists }: ActiveFiltersProps) => {
  const {
    searchQuery,
    setSearchQuery,
    selectedArtists,
    setSelectedArtists,
    clearFilters,
  } = useListParams();

  const filters = [
    ...(searchQuery
      ? [{ label: `“${searchQuery}”`, remove: () => setSearchQuery("") }]
      : []),
    ...(hasArtists ? selectedArtists : []).map((artist) => ({
      label: artist,
      remove: () =>
        setSelectedArtists(selectedArtists.filter((name) => name !== artist)),
    })),
  ];

  if (filters.length === 0) return null;

  return (
    <ul className={styles.filters} aria-label="Active filters">
      {filters.map(({ label, remove }) => (
        <li key={label}>
          <button
            type="button"
            className={styles.filter}
            onClick={remove}
            aria-label={`Remove filter ${label}`}
          >
            {label} <span aria-hidden>✕</span>
          </button>
        </li>
      ))}
      <li>
        <button type="button" className={styles.clear} onClick={clearFilters}>
          Clear all
        </button>
      </li>
    </ul>
  );
};
