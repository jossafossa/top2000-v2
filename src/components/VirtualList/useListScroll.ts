import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ROW_HEIGHT, type ListLayout } from "@utils/getListLayout";
import { getMenuSpace, getScroller } from "@utils/menus";

/** Where a list is scrolled to, and which items are on screen */
export const useListScroll = (
  ref: RefObject<HTMLElement>,
  { tops, covered }: Pick<ListLayout<unknown>, "tops" | "covered">
) => {
  const [firstItem, setFirstItem] = useState(0);
  const [lastItem, setLastItem] = useState(0);
  /**
   * On a small screen a panel takes the place of the list and scrolls the same
   * element, so remember where the list was
   */
  const saved = useRef({ position: 0, isReplaced: false });

  const scroll = useMemo(
    () => ({
      getPosition: () => saved.current.position,
      scrollTo: (position: number) => {
        const element = ref.current;
        saved.current.position = Math.max(0, position);
        if (!element || isHidden(element)) return;

        const scroller = getScroller(element);
        scroller.scrollTo(0, position);
        // It can't go past the end
        saved.current = { position: scroller.scrollTop, isReplaced: false };
      },
    }),
    [ref]
  );

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      if (isHidden(element)) {
        saved.current.isReplaced = true;
        return;
      }
      if (saved.current.isReplaced) scroll.scrollTo(saved.current.position);

      const scroller = getScroller(element);
      const { scrollTop, clientHeight } = scroller;
      saved.current.position = scrollTop;

      const start = scrollTop + covered;
      const end = scrollTop + clientHeight - getMenuSpace(scroller);
      setFirstItem(countUntil(tops, start - ROW_HEIGHT + 1));
      setLastItem(Math.max(0, countUntil(tops, end) - 1));
    };

    update();
    // Scrolling does not bubble, and another element scrolls on a small screen
    document.addEventListener("scroll", update, { capture: true, passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    observer.observe(document.documentElement);

    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      observer.disconnect();
    };
  }, [ref, scroll, tops, covered]);

  return { scroll, visibleItems: { firstItem, lastItem } };
};

const isHidden = (element: Element) => element.getClientRects().length === 0;

/** Amount of items above this place. The places go up, so halve them every time */
const countUntil = (tops: number[], place: number) => {
  let low = 0;
  let high = tops.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (tops[middle] < place) low = middle + 1;
    else high = middle;
  }
  return low;
};
