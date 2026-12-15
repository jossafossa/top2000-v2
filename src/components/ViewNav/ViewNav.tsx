import { t } from "@utils/translate";
import styles from "./ViewNav.module.scss";
import { useListParams, type View } from "@utils/useListParams";

const VIEWS: { type: View; label: string }[] = [
  { type: "list", label: t("List") },
  { type: "artists", label: t("Artists") },
  { type: "stats", label: t("Records") },
];

export const ViewNav = () => {
  const { view, setView } = useListParams();

  return (
    <nav className={styles.nav} aria-label={t("View")}>
      {VIEWS.map(({ type, label }) => (
        <button
          key={type}
          type="button"
          className={styles.view}
          aria-current={view === type ? "page" : undefined}
          onClick={() => setView(type)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
};
