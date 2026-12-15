import { useEffect, useRef } from "react";

type Shortcuts = Partial<Record<string, () => void>>;

/** Fields use the keys themselves. The dial has no use for Escape, though */
const usesKey = ({ target, key }: KeyboardEvent) =>
  target instanceof Element &&
  target.matches(
    key === "Escape"
      ? "input:not([type=radio]), select"
      : "input, select"
  );

/** Keys that work anywhere on the page, by the name of the key */
export const useShortcuts = (shortcuts: Shortcuts) => {
  const latest = useRef(shortcuts);
  useEffect(() => {
    latest.current = shortcuts;
  });

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const { altKey, ctrlKey, metaKey, shiftKey } = event;
      // Like Alt + arrow, to go back in the browser
      if (altKey || ctrlKey || metaKey || shiftKey) return;

      const shortcut = latest.current[event.key];
      if (!shortcut || usesKey(event)) return;

      event.preventDefault();
      shortcut();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
};
