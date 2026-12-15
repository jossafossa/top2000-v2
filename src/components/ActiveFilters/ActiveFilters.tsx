import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import styles from "./ActiveFilters.module.scss";

type ActiveFiltersProps = {
  hasArtists: boolean;
  showOptions: Record<string, { label: string }>;
};

/** Everything that hides songs from the list, to remove again */
export const ActiveFilters = ({
  hasArtists,
  showOptions,
}: ActiveFiltersProps) => {
  const {
    searchQuery,
    setSearchQuery,
    selectedArtists,
    setSelectedArtists,
    selectedShow,
    setSelectedShow,
    clearFilters,
  } = useListParams();

  const show = selectedShow ? showOptions[selectedShow] : undefined;

  const filters = [
    ...(searchQuery
      ? [{ label: `“${searchQuery}”`, remove: () => setSearchQuery("") }]
      : []),
    ...(show
      ? [{ label: show.label, remove: () => setSelectedShow(undefined) }]
      : []),
    ...(hasArtists ? selectedArtists : []).map((artist) => ({
      label: artist,
      remove: () =>
        setSelectedArtists(selectedArtists.filter((name) => name !== artist)),
    })),
  ];

  if (filters.length === 0) return null;

  return (
    <ul className={styles.filters} aria-label={t("Active filters")}>
      {filters.map(({ label, remove }) => (
        <li key={label}>
          <button
            type="button"
            className={styles.filter}
            onClick={remove}
            aria-label={t("Remove filter {label}", { label })}
          >
            {label} <span aria-hidden>✕</span>
          </button>
        </li>
      ))}
      <li>
        <button type="button" className={styles.clear} onClick={clearFilters}>
          {t("Clear all")}
        </button>
      </li>
    </ul>
  );
};
