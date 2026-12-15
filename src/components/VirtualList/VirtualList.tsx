import type { CSSProperties, ReactNode, RefObject } from "react";
import {
  HEADING_HEIGHT,
  ROW_HEIGHT,
  type ListLayout,
} from "@utils/getListLayout";
import styles from "./VirtualList.module.scss";

/** Extra rows rendered above and below the visible part, also below the menus */
const MARGIN_ROWS = 10;

type VirtualListProps<T> = {
  scrollRef: RefObject<HTMLDivElement>;
  layout: ListLayout<T>;
  /** What is on screen, from useListScroll */
  firstItem: number;
  lastItem: number;
  renderItem: (item: T) => ReactNode;
  renderHeading?: (group: number) => ReactNode;
  isLoading: boolean;
  children?: ReactNode;
};

/** A scrolling list that only renders the rows that are on screen */
export const VirtualList = <T,>({
  scrollRef,
  layout: { groups, tops, height },
  firstItem,
  lastItem,
  renderItem,
  renderHeading,
  isLoading,
  children,
}: VirtualListProps<T>) => {
  const start = Math.max(0, firstItem - MARGIN_ROWS);
  const end = lastItem + MARGIN_ROWS;

  return (
    <div className={styles.container} ref={scrollRef} aria-busy={isLoading}>
      {children}
      <ol style={{ height }}>
        {groups.map(({ group, items, firstIndex, ...box }, groupIndex) => {
          const isOnScreen =
            firstIndex <= end && firstIndex + items.length > start;
          if (!isOnScreen) return null;

          const firstRendered = Math.max(0, start - firstIndex);
          return (
            <li key={groupIndex} className={styles.group} style={box}>
              {group !== undefined && (
                <div
                  className={styles.track}
                  style={{ "--top": `${box.top}px` } as CSSProperties}
                >
                  <div className={styles.belowMenus}>
                    <div
                      className={styles.heading}
                      style={{ height: HEADING_HEIGHT }}
                    >
                      {renderHeading?.(group)}
                    </div>
                  </div>
                </div>
              )}
              <ol>
                {items
                  .slice(firstRendered, end - firstIndex + 1)
                  .map((item, offset) => {
                    const index = firstIndex + firstRendered + offset;
                    return (
                      <li
                        key={index}
                        className={styles.row}
                        aria-setsize={tops.length}
                        aria-posinset={index + 1}
                        style={{ top: tops[index] - box.top, height: ROW_HEIGHT }}
                      >
                        {renderItem(item)}
                      </li>
                    );
                  })}
              </ol>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
