import type { ReactNode, RefObject } from "react";
import type { ListRow } from "@utils/groupRows";
import styles from "./VirtualList.module.scss";

/** Height of a row, in px */
export const ROW_HEIGHT = 52;
/** Extra rows rendered above and below the visible part */
const MARGIN_ROWS = 10;

type VirtualListProps<T> = {
  scrollRef: RefObject<HTMLDivElement>;
  rows: ListRow<T>[];
  /** Without the headings */
  amount: number;
  /** What is on screen, from useVisibleRows */
  firstRow: number;
  rowsInView: number;
  renderItem: (item: T) => ReactNode;
  renderHeading?: (group: number) => ReactNode;
  isLoading: boolean;
  children?: ReactNode;
};

/** A scrolling list that only renders the rows that are on screen */
export const VirtualList = <T,>({
  scrollRef,
  rows,
  amount,
  firstRow,
  rowsInView,
  renderItem,
  renderHeading,
  isLoading,
  children,
}: VirtualListProps<T>) => {
  const start = Math.max(0, firstRow - MARGIN_ROWS);
  const end = firstRow + rowsInView + MARGIN_ROWS;
  const heading = rows
    .slice(0, firstRow + 1)
    .findLast((row) => row.type === "heading");

  return (
    <div className={styles.container} ref={scrollRef} aria-busy={isLoading}>
      {children}
      {heading && (
        // Stays on top of the first row, until the next heading gets there
        <div
          className={styles.sticky}
          style={{ height: ROW_HEIGHT, marginBottom: -ROW_HEIGHT }}
          aria-hidden
        >
          {renderHeading?.(heading.group)}
        </div>
      )}
      <ol style={{ height: rows.length * ROW_HEIGHT }}>
        {rows.slice(start, end).map((row, offset) => {
          const style = {
            top: (start + offset) * ROW_HEIGHT,
            height: ROW_HEIGHT,
          };

          return row.type === "heading" ? (
            <li key={start + offset} role="presentation" style={style}>
              {renderHeading?.(row.group)}
            </li>
          ) : (
            <li
              key={start + offset}
              aria-setsize={amount}
              aria-posinset={row.index + 1}
              style={style}
            >
              {renderItem(row.item)}
            </li>
          );
        })}
      </ol>
    </div>
  );
};
