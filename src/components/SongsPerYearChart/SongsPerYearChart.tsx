import type { EnhancedTrack } from "@assets/Top2000Api";
import { YearTable } from "@components/YearTable";
import { formatAmount } from "@utils/formatAmount";
import { YEARS } from "@utils/years";
import styles from "./SongsPerYearChart.module.scss";

const CHART_YEARS = [...YEARS].reverse();

export const SongsPerYearChart = ({ songs }: { songs: EnhancedTrack[] }) => {
  const getAmount = (year: string) =>
    songs.filter(({ positions }) => positions[year] !== undefined).length;

  const amounts = CHART_YEARS.map(getAmount);
  const most = Math.max(...amounts);

  return (
    <figure className={styles.chart}>
      <figcaption>Songs in the list per year</figcaption>

      <div className={styles.bars} aria-hidden>
        {CHART_YEARS.map((year, index) => (
          <div key={year} className={styles.bar}>
            <span className={styles.tooltip}>
              <strong>{formatAmount(amounts[index], "song")}</strong> {year}
            </span>
            {/* Only the first bar with the most songs has a label */}
            {index === amounts.indexOf(most) && <b>{most}</b>}
            <i style={{ height: `${(amounts[index] / most) * 100}%` }} />
            {Number(year) % 5 === 0 && <small>{year}</small>}
          </div>
        ))}
      </div>

      <YearTable summary="Show all years" label="Songs" getValue={getAmount} />
    </figure>
  );
};
