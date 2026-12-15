import { useLayoutEffect, useState, type RefObject } from "react";
import { ROW_HEIGHT, type ListLayout } from "@utils/getListLayout";
import { getMenuSpace } from "@utils/menus";

/** Which items of a scrolling list are on screen */
export const useVisibleItems = (
  ref: RefObject<HTMLElement>,
  { tops, covered }: Pick<ListLayout<unknown>, "tops" | "covered">
) => {
  const [firstItem, setFirstItem] = useState(0);
  const [lastItem, setLastItem] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      const start = element.scrollTop + covered;
      const end =
        element.scrollTop + element.clientHeight - getMenuSpace(element);

      setFirstItem(countUntil(tops, start - ROW_HEIGHT + 1));
      setLastItem(Math.max(0, countUntil(tops, end) - 1));
    };

    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [ref, tops, covered]);

  return { firstItem, lastItem };
};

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
