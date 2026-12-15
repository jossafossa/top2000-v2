import { useEffect, useState } from "react";
import { getNow, onClockChange } from "./clock";

const INTERVAL = 15 * 1000;

/** The time, which moves on every 15 seconds */
export const useNow = () => {
  const [now, setNow] = useState(getNow);

  useEffect(() => {
    const update = () => setNow(getNow());
    const interval = setInterval(update, INTERVAL);
    const unsubscribe = onClockChange(update);

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, []);

  return now;
};
