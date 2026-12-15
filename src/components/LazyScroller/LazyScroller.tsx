import { useLayoutEffect, useRef, useState } from "react";
import styles from "./LazyScroller.module.scss";
import classNames from "classnames";
import { Spinner } from "@components/Spinner";

/** Extra rows rendered above and below the visible part */
const MARGIN_ROWS = 20;

/** Renders only the rows that are on screen, while the page itself scrolls */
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
  const listRef = useRef<HTMLDivElement>(null);
  const [firstRow, setFirstRow] = useState(0);
  const [rowsInView, setRowsInView] = useState(0);

  useLayoutEffect(() => {
    const update = () => {
      if (!listRef.current) return;
      const { top } = listRef.current.getBoundingClientRect();

      setFirstRow(Math.max(0, Math.floor(-top / height)));
      setRowsInView(Math.ceil(window.innerHeight / height));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [height]);

  const start = Math.max(0, firstRow - MARGIN_ROWS);
  const end = firstRow + rowsInView + MARGIN_ROWS;

  return (
    <div
      className={styles.container}
      ref={listRef}
      style={{ height: items.length * height }}
      aria-busy={isLoading}
    >
      <div className={classNames(styles.loader, isLoading && styles.active)}>
        <Spinner />
      </div>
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
  );
}
