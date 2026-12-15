import { useEffect, useState } from "react";

const INTERVAL = 15 * 1000;

/** The time, which moves on every 15 seconds */
export const useNow = () => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), INTERVAL);
    return () => clearInterval(interval);
  }, []);

  return now;
};
