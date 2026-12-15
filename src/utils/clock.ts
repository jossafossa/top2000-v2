/** Only for this tab, and it survives a reload */
const KEY = "clock-offset";
const EVENT = "clock-change";

let offset = Number(sessionStorage.getItem(KEY)) || 0;

/** The time of the app, which the debug settings can change */
export const getNow = () => Date.now() + offset;

export const isClockChanged = () => offset !== 0;

/** The clock runs on from this time. Without a time it is right again */
export const setClock = (time?: number) => {
  offset = time === undefined ? 0 : time - Date.now();
  if (offset) sessionStorage.setItem(KEY, String(offset));
  else sessionStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
};

export const onClockChange = (callback: () => void) => {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
};
