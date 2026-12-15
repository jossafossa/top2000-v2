import styles from "./ViewNav.module.scss";
import { useListParams, type ListType } from "@utils/useListParams";

const VIEWS: { type: ListType; label: string }[] = [
  { type: "years", label: "Per year" },
  { type: "songs", label: "All songs" },
];

export const ViewNav = () => {
  const { listType, setListType } = useListParams();

  return (
    <nav className={styles.nav} aria-label="View">
      {VIEWS.map(({ type, label }) => (
        <button
          key={type}
          type="button"
          className={styles.view}
          aria-current={listType === type ? "page" : undefined}
          onClick={() => setListType(type)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
};
