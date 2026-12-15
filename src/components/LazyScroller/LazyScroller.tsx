import { useRef, useState } from "react";
import styles from "./LazyScroller.module.scss";
import classNames from "classnames";
import { Spinner } from "@components/Spinner";

/** Extra rows rendered above and below the visible part */
const MARGIN_ROWS = 20;

export function LazyScroller<T>({
  height,
  items,
  isLoading,
  renderItem,
}: {
  height: number;
  items: T[];
  isLoading: boolean;
  renderItem: (item: T, index: number) => React.ReactNode;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);

  const viewHeight = scrollRef.current?.clientHeight ?? 0;
  const start = Math.max(
    0,
    Math.floor(scrollPosition / height) - MARGIN_ROWS + 1
  );
  const end = Math.ceil((scrollPosition + viewHeight) / height) + MARGIN_ROWS;

  return (
    <div className={styles.container}>
      <div className={classNames(styles.loader, isLoading && styles.active)}>
        <Spinner />
      </div>
      <div
        className={styles.scroll}
        ref={scrollRef}
        onScroll={({ currentTarget }) =>
          setScrollPosition(currentTarget.scrollTop)
        }
      >
        <div className={styles.inner} style={{ height: items.length * height }}>
          {items.slice(start, end).map((item, offset) => {
            const index = start + offset;

            return (
              <div
                className={styles.track}
                key={index}
                style={{ top: `${index * height}px` }}
              >
                {renderItem(item, index)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
