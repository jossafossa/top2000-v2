import type { ReactNode } from "react";
import { YEARS } from "@utils/years";
import styles from "./YearTable.module.scss";

type YearTableProps = {
  summary: string;
  label: string;
  getValue: (year: string) => ReactNode;
};

/** The numbers behind a chart */
export const YearTable = ({ summary, label, getValue }: YearTableProps) => {
  return (
    <details className={styles.table}>
      <summary>{summary}</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">{label}</th>
          </tr>
        </thead>
        <tbody>
          {YEARS.map((year) => (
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
