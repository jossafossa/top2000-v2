/** Searching for this opens the debug settings */
export const DEBUG_QUERY = "debug";
const EVENT = "open-debug-settings";

export const openDebugSettings = () => window.dispatchEvent(new Event(EVENT));

export const onOpenDebugSettings = (callback: () => void) => {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
};
