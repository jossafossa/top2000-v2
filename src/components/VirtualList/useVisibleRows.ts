import { useLayoutEffect, useState, type RefObject } from "react";
import { ROW_HEIGHT } from "./VirtualList";

/** Which rows of a scrolling list are on screen */
export const useVisibleRows = (ref: RefObject<HTMLElement>) => {
  const [firstRow, setFirstRow] = useState(0);
  const [rowsInView, setRowsInView] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      setFirstRow(Math.max(0, Math.floor(element.scrollTop / ROW_HEIGHT)));
      setRowsInView(Math.ceil(element.clientHeight / ROW_HEIGHT));
    };

    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [ref]);

  return { firstRow, rowsInView };
};
