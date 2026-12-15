import { t } from "@utils/translate";
import styles from "./JumpRail.module.scss";

const STEPS = [25, 50, 100, 250, 500];
const MOST_MARKS = 11;

type JumpRailProps = {
  amount: number;
  firstRow: number;
  rowsInView: number;
  onJump: (index: number) => void;
};

/** Round numbers from 1 to the end of the list */
const getMarks = (amount: number) => {
  const step =
    STEPS.find((step) => amount / step <= MOST_MARKS) ?? STEPS[STEPS.length - 1];
  const marks = [1];
  // The end is a mark itself, so leave out the one just before it
  for (let mark = step; mark <= amount - step / 2; mark += step) {
    marks.push(mark);
  }
  return [...marks, amount];
};

/** Jumps to a place in a long list */
export const JumpRail = ({
  amount,
  firstRow,
  rowsInView,
  onJump,
}: JumpRailProps) => {
  const marks = getMarks(amount);
  const isAtEnd = firstRow + rowsInView >= amount;
  const current = isAtEnd
    ? amount
    : marks.findLast((mark) => mark <= firstRow + 1);

  return (
    <nav className={styles.rail} aria-label={t("Jump to position")}>
      {marks.map((mark) => (
        <button
          key={mark}
          type="button"
          aria-current={mark === current || undefined}
          onClick={() => onJump(mark - 1)}
        >
          {mark}
        </button>
      ))}
    </nav>
  );
};
