import { t } from "@utils/translate";
import { YearTable } from "@components/YearTable";
import { formatAmount } from "@utils/formatAmount";
import { YEARS } from "@utils/years";
import styles from "./SongsPerYearChart.module.scss";

type SongsPerYearChartProps = {
  title: string;
  /** Newest first */
  years?: string[];
  getAmount: (year: string) => number;
};

export const SongsPerYearChart = ({
  title,
  years = YEARS,
  getAmount,
}: SongsPerYearChartProps) => {
  const chartYears = [...years].reverse();
  const amounts = chartYears.map(getAmount);
  const most = Math.max(...amounts);

  return (
    <figure className={styles.chart}>
      <figcaption>{title}</figcaption>

      <div className={styles.bars} aria-hidden>
        {chartYears.map((year, index) => (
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

      <YearTable
        summary={t("Show all years")}
        label={t("Songs")}
        years={years}
        getValue={getAmount}
      />
    </figure>
  );
};
