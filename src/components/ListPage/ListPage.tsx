import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { JumpRail } from "@components/JumpRail";
import { Spinner } from "@components/Spinner";
import { ROW_HEIGHT, useVisibleRows, VirtualList } from "@components/VirtualList";
import { groupRows } from "@utils/groupRows";
import { onScrollToOpened } from "@utils/scrollToOpened";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import styles from "./ListPage.module.scss";

/** Shorter lists don't need a rail */
const RAIL_FROM = 100;
/** Rows above the song that is open, after going to another year */
const ROWS_ABOVE = 3;

type ListPageProps<T> = {
  items: T[];
  isLoading: boolean;
  hasFailed: boolean;
  /** Index of the song or artist that is open, or -1 */
  openedIndex: number;
  renderItem: (item: T) => ReactNode;
  /** Items of the same group are below one heading. Has to be memoized */
  getGroup?: (item: T) => number | undefined;
  renderHeading?: (group: number) => ReactNode;
  /** The bar above the list */
  children: ReactNode;
};

export const ListPage = <T,>({
  items,
  isLoading,
  hasFailed,
  openedIndex,
  renderItem,
  getGroup,
  renderHeading,
  children,
}: ListPageProps<T>) => {
  const {
    selectedYear,
    compareYear,
    sortType,
    sortDirection,
    searchQuery,
    selectedShow,
    selectedArtists,
    openedSong,
    openedArtist,
  } = useListParams();
  const scrollRef = useRef<HTMLDivElement>(null);
  const visibleRows = useVisibleRows(scrollRef);

  const rows = useMemo(() => groupRows(items, getGroup), [items, getGroup]);
  /** The row of every item */
  const rowOfItem = useMemo(
    () => rows.flatMap((row, index) => (row.type === "item" ? index : [])),
    [rows]
  );
  const countItemsAbove = (row: number) =>
    getGroup ? rowOfItem.filter((itemRow) => itemRow < row).length : row;

  /** The heading that sticks to the top is on the first row */
  const coveredRows = getGroup ? 1 : 0;
  const coveredRowsRef = useRef(coveredRows);

  const openedRow = rowOfItem[openedIndex] ?? -1;
  const openedRowRef = useRef(openedRow);
  useLayoutEffect(() => {
    openedRowRef.current = openedRow;
    coveredRowsRef.current = coveredRows;
  });

  const scrollToRow = (row: number) =>
    scrollRef.current?.scrollTo(0, Math.max(0, row) * ROW_HEIGHT);

  // Another list starts at the top
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [
    compareYear,
    sortType,
    sortDirection,
    searchQuery,
    selectedShow,
    selectedArtists,
  ]);

  // Another year follows the song that is open
  useLayoutEffect(() => {
    scrollToRow(openedRowRef.current - ROWS_ABOVE);
  }, [selectedYear, isLoading]);

  useLayoutEffect(
    () =>
      onScrollToOpened(() => {
        if (openedRowRef.current !== -1) {
          scrollToRow(openedRowRef.current - ROWS_ABOVE);
        }
      }),
    []
  );

  // Going to the previous or next one keeps it on screen
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element || openedRowRef.current === -1) return;

    const top = openedRowRef.current * ROW_HEIGHT;
    const highest = top + ROW_HEIGHT - element.clientHeight;
    const distance = Math.max(element.scrollTop - top, highest - element.scrollTop);
    if (distance > element.clientHeight) {
      scrollToRow(openedRowRef.current - ROWS_ABOVE);
      return;
    }
    const lowest = top - coveredRowsRef.current * ROW_HEIGHT;
    if (element.scrollTop > lowest) element.scrollTo(0, lowest);
    if (element.scrollTop < highest) element.scrollTo(0, highest);
  }, [openedSong, openedArtist]);

  const firstItem = countItemsAbove(visibleRows.firstRow + coveredRows);
  const message = getMessage({ hasFailed, searchQuery });

  return (
    <main className={styles.page}>
      {children}

      <div className={styles.content}>
        <VirtualList
          scrollRef={scrollRef}
          rows={rows}
          amount={items.length}
          renderItem={renderItem}
          renderHeading={renderHeading}
          isLoading={isLoading}
          {...visibleRows}
        >
          {items.length === 0 && (
            <div className={styles.message}>
              {isLoading ? <Spinner /> : <p>{message}</p>}
            </div>
          )}
        </VirtualList>

        {items.length > RAIL_FROM && !searchQuery && (
          <JumpRail
            amount={items.length}
            onJump={(index) => scrollToRow(rowOfItem[index] - coveredRows)}
            firstRow={firstItem}
            rowsInView={
              countItemsAbove(visibleRows.firstRow + visibleRows.rowsInView) -
              firstItem
            }
          />
        )}
      </div>
    </main>
  );
};

const getMessage = ({
  hasFailed,
  searchQuery,
}: {
  hasFailed: boolean;
  searchQuery: string;
}) => {
  if (hasFailed) {
    return t("The list could not be loaded. Reload the page to try again.");
  }
  if (searchQuery) {
    return t("Nothing matches “{query}”. Try another spelling, or a position.", {
      query: searchQuery,
    });
  }
  return t("Nothing here. Pick another year or filter.");
};
