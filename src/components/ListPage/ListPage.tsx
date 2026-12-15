import {
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { JumpRail } from "@components/JumpRail";
import { Spinner } from "@components/Spinner";
import { ROW_HEIGHT, useVisibleRows, VirtualList } from "@components/VirtualList";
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
  /** The bar above the list */
  children: ReactNode;
};

export const ListPage = <T,>({
  items,
  isLoading,
  hasFailed,
  openedIndex,
  renderItem,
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

  const openedIndexRef = useRef(openedIndex);
  useLayoutEffect(() => {
    openedIndexRef.current = openedIndex;
  });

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
    const row = Math.max(0, openedIndexRef.current - ROWS_ABOVE);
    scrollRef.current?.scrollTo(0, row * ROW_HEIGHT);
  }, [selectedYear, isLoading]);

  // Going to the previous or next one keeps it on screen
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element || openedIndexRef.current === -1) return;

    const top = openedIndexRef.current * ROW_HEIGHT;
    const highest = top + ROW_HEIGHT - element.clientHeight;
    if (element.scrollTop > top) element.scrollTo(0, top);
    if (element.scrollTop < highest) element.scrollTo(0, highest);
  }, [openedSong, openedArtist]);

  const message = getMessage({ hasFailed, searchQuery });

  return (
    <main className={styles.page}>
      {children}

      <div className={styles.content}>
        <VirtualList
          scrollRef={scrollRef}
          items={items}
          renderItem={renderItem}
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
            onJump={(index) =>
              scrollRef.current?.scrollTo(0, index * ROW_HEIGHT)
            }
            {...visibleRows}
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
