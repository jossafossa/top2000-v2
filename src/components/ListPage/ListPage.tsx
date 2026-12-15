import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { JumpRail } from "@components/JumpRail";
import { Spinner } from "@components/Spinner";
import { useVisibleItems, VirtualList } from "@components/VirtualList";
import { getListLayout, ROW_HEIGHT } from "@utils/getListLayout";
import { getMenuSpace } from "@utils/menus";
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
  const layout = useMemo(
    () => getListLayout(items, getGroup),
    [items, getGroup]
  );
  const visibleItems = useVisibleItems(scrollRef, layout);

  const latest = useRef({ layout, openedIndex });
  useLayoutEffect(() => {
    latest.current = { layout, openedIndex };
  });

  const scrollToItem = (index: number) => {
    const { tops, covered } = latest.current.layout;
    scrollRef.current?.scrollTo(0, (tops[Math.max(0, index)] ?? 0) - covered);
  };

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
    scrollToItem(latest.current.openedIndex - ROWS_ABOVE);
  }, [selectedYear, isLoading]);

  useLayoutEffect(
    () =>
      onScrollToOpened(() => {
        const { openedIndex } = latest.current;
        if (openedIndex !== -1) scrollToItem(openedIndex - ROWS_ABOVE);
      }),
    []
  );

  // Going to the previous or next one keeps it on screen
  useLayoutEffect(() => {
    const element = scrollRef.current;
    const { layout, openedIndex } = latest.current;
    if (!element || openedIndex === -1) return;

    const { scrollTop, clientHeight } = element;
    const top = layout.tops[openedIndex];
    const highest = top - layout.covered;
    const lowest = top + ROW_HEIGHT + getMenuSpace(element) - clientHeight;

    const distance = Math.max(scrollTop - highest, lowest - scrollTop);
    if (distance > clientHeight) scrollToItem(openedIndex - ROWS_ABOVE);
    else if (scrollTop > highest) element.scrollTo(0, highest);
    else if (scrollTop < lowest) element.scrollTo(0, lowest);
  }, [openedSong, openedArtist]);

  const message = getMessage({ hasFailed, searchQuery });

  return (
    <main className={styles.page}>
      {children}

      <div className={styles.content}>
        <VirtualList
          scrollRef={scrollRef}
          layout={layout}
          renderItem={renderItem}
          renderHeading={renderHeading}
          isLoading={isLoading}
          {...visibleItems}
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
            onJump={scrollToItem}
            {...visibleItems}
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
