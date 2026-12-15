import { useRef, type ReactNode } from "react";
import { Select } from "@components/Select";
import { useMenuHeight } from "@utils/menus";
import { SMALLEST_FIRST, type SortKey } from "@utils/sortBy";
import type { SortOptions } from "@utils/sortOptions";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import styles from "./ListBar.module.scss";

type ListBarProps = {
  title: string;
  summary?: ReactNode;
  children?: ReactNode;
  /** Below the controls */
  footer?: ReactNode;
};

/** The title and controls above a list */
export const ListBar = ({ title, summary, children, footer }: ListBarProps) => {
  const ref = useRef<HTMLElement>(null);
  useMenuHeight(ref, "--bar-height");

  return (
    <div className={styles.track}>
      <header ref={ref} className={styles.bar} data-menu>
        <div className={styles.title}>
          <h1>{title}</h1>
          <p aria-live="polite">{summary}</p>
        </div>
        {children && <div className={styles.controls}>{children}</div>}
        {footer}
      </header>
    </div>
  );
};

/** What the list shows, on one line */
export const FilterRow = ({ children }: { children: ReactNode }) => (
  <div className={styles.filters}>{children}</div>
);

export const CompareSelect = () => {
  const { selectedYear, compareYear, setCompareYear } = useListParams();

  return (
    <label className={styles.compare}>
      <span>{t("Compare to")}</span>
      <Select
        onChange={({ target }) => setCompareYear(target.value)}
        value={compareYear ?? ""}
      >
        {!compareYear && <option value="">{t("None")}</option>}
        {YEARS.filter((year) => year !== selectedYear).map((year) => (
          <option key={year}>{year}</option>
        ))}
      </Select>
    </label>
  );
};

export const SortSelect = ({ options }: { options: SortOptions }) => {
  const { sortType, sortDirection, setSort } = useListParams();
  const isAscending = SMALLEST_FIRST.includes(sortType) === sortDirection;

  return (
    <div className={styles.sort}>
      <label>
        <span>{t("Sort by")}</span>
        <Select
          onChange={({ target }) => setSort(target.value as SortKey, true)}
          value={sortType}
        >
          {Object.entries(options).map(([type, label]) => (
            <option key={type} value={type}>
              {label}
            </option>
          ))}
        </Select>
      </label>
      <button
        type="button"
        className={styles.direction}
        onClick={() => setSort(sortType, !sortDirection)}
        aria-label={t("Reverse the order")}
        aria-pressed={!sortDirection}
        title={t("Reverse the order")}
      >
        {isAscending ? "↑" : "↓"}
      </button>
    </div>
  );
};
