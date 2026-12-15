import { CHART_YEARS } from "@utils/years";
import styles from "./HistoryBars.module.scss";

const HEIGHT = 36;

type HistoryBarsProps = {
  amounts: Record<string, number>;
  /** Gets another color */
  year?: string;
};

/** The number of songs of every year, small enough for a row */
export const HistoryBars = ({ amounts, year: marked }: HistoryBarsProps) => {
  const most = Math.max(...Object.values(amounts));

  return (
    <svg
      className={styles.bars}
      viewBox={`0 0 ${CHART_YEARS.length} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      {CHART_YEARS.map((year, index) => {
        const height = ((amounts[year] ?? 0) / most) * HEIGHT;

        return (
          height > 0 && (
            <rect
              key={year}
              className={year === marked ? styles.mark : undefined}
              x={index + 0.2}
              y={HEIGHT - height}
              width={0.6}
              height={height}
            />
          )
        );
      })}
    </svg>
  );
};
