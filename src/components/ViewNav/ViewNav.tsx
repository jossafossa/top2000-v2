import styles from "./ViewNav.module.scss";
import { useListParams, type View } from "@utils/useListParams";

const VIEWS: { type: View; label: string }[] = [
  { type: "years", label: "Year" },
  { type: "songs", label: "Songs" },
  { type: "artists", label: "Artists" },
  { type: "stats", label: "Stats" },
];

export const ViewNav = () => {
  const { page, setView } = useListParams();

  return (
    <nav className={styles.nav} aria-label="View">
      {VIEWS.map(({ type, label }) => (
        <button
          key={type}
          type="button"
          className={styles.view}
          aria-current={page === type ? "page" : undefined}
          onClick={() => setView(type)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
};
