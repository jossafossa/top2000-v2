import { t } from "@utils/translate";
import type { ReactNode } from "react";
import { YEARS } from "@utils/years";
import styles from "./YearTable.module.scss";

type YearTableProps = {
  summary: string;
  label: string;
  years?: string[];
  getValue: (year: string) => ReactNode;
};

/** The numbers behind a chart */
export const YearTable = ({
  summary,
  label,
  years = YEARS,
  getValue,
}: YearTableProps) => {
  return (
    <details className={styles.table}>
      <summary>{summary}</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">{t("Year")}</th>
            <th scope="col">{label}</th>
          </tr>
        </thead>
        <tbody>
          {years.map((year) => (
            <tr key={year}>
              <th scope="row">{year}</th>
              <td>{getValue(year)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
};
