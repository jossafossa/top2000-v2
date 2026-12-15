import { useEffect, useLayoutEffect, type RefObject } from "react";

/*
 * On a small screen the menus scroll along with the content, because they are in
 * it: the browser moves them. When they are completely on screen they stick, and
 * stay there while scrolling up.
 *
 * The only thing to do here is to say where in the content they are, with
 * --menu-top. That changes when the direction changes, at a moment that it makes
 * no difference on screen. Without it the menus stick. See menu-track in
 * mixins.scss.
 */

/** The element that scrolls this one: itself, or the whole page on a small screen */
export const getScroller = (element: Element) =>
  getComputedStyle(element).overflowY === "visible"
    ? (element.closest("[data-scroller]") ?? element)
    : element;

/** Space at the top of a scrolling element for the menus, 0 on a large screen */
export const getMenuSpace = (element: Element) =>
  parseFloat(getComputedStyle(element).scrollPaddingTop) || 0;

/**
 * For the element around the menus and the content. Pass what is on screen: the
 * menus come back when that changes
 */
export const useScrollingMenus = (
  ref: RefObject<HTMLElement>,
  content: string
) => {
  useLayoutEffect(() => {
    ref.current?.style.removeProperty("--menu-top");
  }, [ref, content]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let position = element.scrollTop;
    const setTop = (top: number) =>
      element.style.setProperty("--menu-top", `${top}px`);

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight, style } = element;
      const lastPosition = position;
      // Safari goes past both ends and bounces back
      position = Math.min(Math.max(0, scrollTop), scrollHeight - clientHeight);

      const top = parseFloat(style.getPropertyValue("--menu-top") || "Infinity");
      const hiddenTop = position - getMenuSpace(element);
      const move = position - lastPosition;
      // Going to another place in the list is not scrolling: take them along
      if (Math.abs(move) > clientHeight) {
        if (top < Infinity) setTop(Math.max(0, Math.min(top, lastPosition) + move));
        return;
      }
      // Down: leave them behind here. Up: put them just above the screen
      if (move > 0 && top > position) setTop(position);
      else if (move < 0 && top < hiddenTop) setTop(hiddenTop);
    };
    // Going through the page with the keyboard
    const handleFocus = ({ target }: FocusEvent) => {
      if (
        target instanceof Element &&
        target.matches("[data-menu] :focus-visible")
      ) {
        element.style.removeProperty("--menu-top");
      }
    };

    element.addEventListener("scroll", handleScroll, { passive: true });
    element.addEventListener("focusin", handleFocus);
    return () => {
      element.removeEventListener("scroll", handleScroll);
      element.removeEventListener("focusin", handleFocus);
    };
  }, [ref]);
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
