import type { ReactNode, RefObject } from "react";
import styles from "./VirtualList.module.scss";

/** Height of a row, in px */
export const ROW_HEIGHT = 52;
/** Extra rows rendered above and below the visible part */
const MARGIN_ROWS = 10;

type VirtualListProps<T> = {
  scrollRef: RefObject<HTMLDivElement>;
  items: T[];
  /** What is on screen, from useVisibleRows */
  firstRow: number;
  rowsInView: number;
  renderItem: (item: T) => ReactNode;
  isLoading: boolean;
  children?: ReactNode;
};

/** A scrolling list that only renders the rows that are on screen */
export const VirtualList = <T,>({
  scrollRef,
  items,
  firstRow,
  rowsInView,
  renderItem,
  isLoading,
  children,
}: VirtualListProps<T>) => {
  const start = Math.max(0, firstRow - MARGIN_ROWS);
  const end = firstRow + rowsInView + MARGIN_ROWS;

  return (
    <div className={styles.container} ref={scrollRef} aria-busy={isLoading}>
      {children}
      <ol style={{ height: items.length * ROW_HEIGHT }}>
        {items.slice(start, end).map((item, offset) => (
          <li
            key={start + offset}
            aria-setsize={items.length}
            aria-posinset={start + offset + 1}
            style={{ top: (start + offset) * ROW_HEIGHT, height: ROW_HEIGHT }}
          >
            {renderItem(item)}
          </li>
        ))}
      </ol>
    </div>
  );
};
