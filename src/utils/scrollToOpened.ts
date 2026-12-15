const EVENT = "scroll-to-opened";

/** Brings the song that is open back on screen, also when it was open already */
export const scrollToOpened = () => window.dispatchEvent(new Event(EVENT));

export const onScrollToOpened = (callback: () => void) => {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
};
