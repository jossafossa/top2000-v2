import { t } from "@utils/translate";
import styles from "./ViewNav.module.scss";
import { useListParams, type View } from "@utils/useListParams";

const VIEWS: { type: View; label: string }[] = [
  { type: "years", label: t("Year") },
  { type: "songs", label: t("Songs") },
  { type: "artists", label: t("Artists") },
  { type: "stats", label: t("Stats") },
];

export const ViewNav = () => {
  const { page, setView } = useListParams();

  return (
    <nav className={styles.nav} aria-label={t("View")}>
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
