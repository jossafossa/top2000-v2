import { useEffect, useLayoutEffect, type RefObject } from "react";

/*
 * On a small screen the menus are on top of what scrolls. They move along with
 * it, as if they are part of it: away when scrolling down, and back when
 * scrolling up, from any place. The styles use --menu-offset.
 */

/** Space at the top of a scrolling element for the menus. NaN without menus */
const getSpace = (element: Element) =>
  parseFloat(getComputedStyle(element).scrollPaddingTop);

/** The same, but 0 on a large screen */
export const getMenuSpace = (element: Element) => getSpace(element) || 0;

/** How far the menus are scrolled away, in px */
let offset = 0;

const setOffset = (newOffset: number) => {
  if (newOffset === offset) return;
  offset = newOffset;
  document.documentElement.style.setProperty("--menu-offset", `${offset}px`);
};

/** Pass what is on screen: the menus come back when that changes */
export const useScrollingMenus = (content: string) => {
  useLayoutEffect(() => setOffset(0), [content]);

  useEffect(() => {
    const positions = new WeakMap<Element, number>();

    const handleScroll = ({ target }: Event) => {
      if (!(target instanceof Element)) return;
      const space = getSpace(target);
      if (Number.isNaN(space)) return;

      const { clientHeight, scrollHeight } = target;
      // Safari goes past both ends and bounces back
      const position = Math.min(
        Math.max(0, target.scrollTop),
        scrollHeight - clientHeight
      );
      const move = position - (positions.get(target) ?? 0);
      positions.set(target, position);

      // Going to another place in the list is not scrolling
      const isJump = Math.abs(move) > clientHeight;
      const newOffset = isJump ? offset : offset + move;
      // Never more than is scrolled, that leaves an empty space at the top
      setOffset(Math.max(0, Math.min(newOffset, space, position)));
    };
    // Going through the page with the keyboard
    const handleFocus = ({ target }: FocusEvent) => {
      if (
        target instanceof Element &&
        target.matches("[data-menu] :focus-visible")
      ) {
        setOffset(0);
      }
    };

    // Scrolling does not bubble
    document.addEventListener("scroll", handleScroll, true);
    document.addEventListener("focusin", handleFocus);
    return () => {
      document.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("focusin", handleFocus);
    };
  }, []);
};

/** Keeps the height of a menu in a CSS variable, for the space below it */
export const useMenuHeight = (
  ref: RefObject<HTMLElement>,
  name: "--band-height" | "--bar-height"
) => {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const { style } = document.documentElement;
    const update = () => style.setProperty(name, `${element.offsetHeight}px`);

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element, { box: "border-box" });
    return () => {
      observer.disconnect();
      style.removeProperty(name);
    };
  }, [ref, name]);
};
