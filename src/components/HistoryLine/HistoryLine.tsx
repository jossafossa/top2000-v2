import { memo } from "react";
import { getDepth } from "@utils/getDepth";
import { getLinePath } from "@utils/getLinePath";
import { CHART_YEARS } from "@utils/years";
import styles from "./HistoryLine.module.scss";

const STEP = 6;
const HEIGHT = 36;
const LINE = { top: 5, bottom: HEIGHT - 5 };

type HistoryLineProps = {
  positions: Record<string, number>;
  /** Gets a dot */
  year?: string;
};

/** The position of every year, small enough for a row */
export const HistoryLine = memo(function HistoryLine({
  positions,
  year,
}: HistoryLineProps) {
  const position = year && positions[year];

  return (
    <svg
      className={styles.line}
      viewBox={`0 0 ${CHART_YEARS.length * STEP} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d={getLinePath(positions, { step: STEP, ...LINE })} />
      {position && (
        <path
          className={styles.mark}
          d={`M${(CHART_YEARS.indexOf(year) + 0.5) * STEP} ${
            LINE.top + getDepth(position) * (LINE.bottom - LINE.top)
          }h.01`}
        />
      )}
    </svg>
  );
});
