import classNames from "classnames";
import { useEffect, useRef, type CSSProperties } from "react";
import { formatAmount } from "@utils/formatAmount";
import { getDepth } from "@utils/getDepth";
import { getLinePath } from "@utils/getLinePath";
import { t } from "@utils/translate";
import { CHART_YEARS } from "@utils/years";
import styles from "./YearDial.module.scss";

/** In px, the same as in YearDial.module.scss */
const PLOT_HEIGHT = 92;
const LINE = { top: 22, bottom: 70 };
const BAR_HEIGHT = 62;

export type DialProps = {
  name?: string;
  description: string;
  /** A line with the position of every year */
  positions?: Record<string, number>;
  /** A bar with the number of songs of every year */
  amounts?: Record<string, number>;
  /** Undefined for all years together */
  selectedYear: string | undefined;
  onSelect: (year: string | undefined) => void;
};

export const Dial = ({
  name,
  description,
  positions,
  amounts,
  selectedYear,
  onSelect,
}: DialProps) => {
  const scaleRef = useRef<HTMLDivElement>(null);
  const isEmpty = !positions && !amounts;
  const most = Math.max(...Object.values(amounts ?? {}), 1);

  // The scale is wider than a phone
  useEffect(() => {
    const scale = scaleRef.current;
    const selected = scale?.querySelector("input:checked")?.parentElement;
    if (!scale || !selected) return;

    scale.scrollLeft =
      selected.offsetLeft - (scale.clientWidth - selected.offsetWidth) / 2;
  }, [selectedYear, isEmpty]);

  const getLabel = (year: string) => {
    if (positions) {
      const position = positions[year];
      return position
        ? `${year}, ${t("Number {position}", { position })}`
        : `${year}, ${t("Not in the list")}`;
    }
    return amounts
      ? `${year}, ${formatAmount(amounts[year] ?? 0, "song")}`
      : year;
  };

  return (
    <fieldset className={classNames(styles.dial, isEmpty && styles.empty)}>
      <legend>{t("Year")}</legend>

      <div className={styles.side}>
        <p>
          {name && <strong>{name}</strong>} {description}
        </p>
        <label className={styles.all}>
          <input
            type="radio"
            name="year"
            checked={selectedYear === undefined}
            onChange={() => onSelect(undefined)}
          />
          {t("All years")}
        </label>
      </div>

      <div className={styles.scale} ref={scaleRef}>
        <div className={styles.years}>
          {positions && (
            <svg
              viewBox={`0 0 ${CHART_YEARS.length} ${PLOT_HEIGHT}`}
              preserveAspectRatio="none"
              aria-hidden
            >
              <path d={getLinePath(positions, { step: 1, ...LINE })} />
            </svg>
          )}

          {CHART_YEARS.map((year) => (
            <label key={year} className={styles.year}>
              <input
                type="radio"
                name="year"
                aria-label={getLabel(year)}
                checked={selectedYear === year}
                onChange={() => onSelect(year)}
              />
              {positions?.[year] && (
                <span
                  className={styles.point}
                  style={getTop(
                    LINE.top +
                      getDepth(positions[year]) * (LINE.bottom - LINE.top)
                  )}
                >
                  {positions[year]}
                </span>
              )}
              {amounts?.[year] && (
                <span
                  className={styles.bar}
                  style={getTop(
                    PLOT_HEIGHT - (amounts[year] / most) * BAR_HEIGHT
                  )}
                >
                  {amounts[year]}
                </span>
              )}
              <span className={styles.label}>{year}</span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
};

const getTop = (top: number) => ({ "--top": `${top}px` }) as CSSProperties;
