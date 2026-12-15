import { useEffect, useLayoutEffect, type RefObject } from "react";

/*
 * On a small screen the menus are on top of what scrolls. They slide away when
 * scrolling down, and come back when scrolling up. The styles are in the mixins
 * "compact" and "menus-hidden".
 */

/** Less than this is not a deliberate scroll */
const SMALLEST_MOVE = 6;

/** Space at the top of a scrolling element for the menus. NaN without menus */
const getSpace = (element: Element) =>
  parseFloat(getComputedStyle(element).scrollPaddingTop);

/** The same, but 0 on a large screen */
export const getMenuSpace = (element: Element) => getSpace(element) || 0;

const setHidden = (isHidden: boolean) => {
  document.documentElement.toggleAttribute("data-menus-hidden", isHidden);
};

/** Pass what is on screen: the menus come back when that changes */
export const useHidingMenus = (content: string) => {
  useLayoutEffect(() => {
    setHidden(false);
  }, [content]);

  useEffect(() => {
    const positions = new WeakMap<Element, number>();

    const handleScroll = ({ target }: Event) => {
      if (!(target instanceof Element)) return;
      const space = getSpace(target);
      if (Number.isNaN(space)) return;

      const { scrollTop, clientHeight, scrollHeight } = target;
      const move = scrollTop - (positions.get(target) ?? 0);

      // Without the menus there would be an empty space
      if (scrollTop <= space) {
        positions.set(target, scrollTop);
        setHidden(false);
        return;
      }
      if (Math.abs(move) < SMALLEST_MOVE) return;
      positions.set(target, scrollTop);

      // A jump to another place is not scrolling, nor is the bounce at the end
      const isJump = Math.abs(move) > clientHeight / 2;
      const isAtEnd = scrollTop + clientHeight >= scrollHeight - 1;
      if (isJump || (isAtEnd && move < 0)) return;

      setHidden(move > 0);
    };
    // Going through the page with the keyboard
    const handleFocus = ({ target }: FocusEvent) => {
      if (target instanceof Element && target.closest("[data-menu]")) {
        setHidden(false);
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
