import { useEffect, useState } from "react";
import { isClockChanged, setClock } from "@utils/clock";
import { onOpenDebugSettings } from "@utils/debugSettings";
import { formatDay, formatTime } from "@utils/formatAirTime";
import { useNow } from "@utils/useNow";
import { YEARS } from "@utils/years";
import styles from "./DebugClock.module.scss";

const PRESETS = [
  { label: "Just before", time: "12-24T23:59" },
  { label: "First songs", time: "12-25T00:10" },
  { label: "Halfway", time: "12-28T12:20" },
  { label: "Number 1", time: "12-31T23:55" },
];

/** Dutch winter time, like the Top 2000 */
const ZONE = "+01:00";
const ZONE_OFFSET = 60 * 60 * 1000;

/** Like 2026-12-27T14:20, for the field */
const toFieldValue = (time: number) =>
  new Date(time + ZONE_OFFSET).toISOString().slice(0, 16);

/** Hidden settings to see the app at another time. Not translated on purpose */
export const DebugClock = () => {
  const [isOpen, setIsOpen] = useState(false);
  const now = useNow();

  useEffect(() => onOpenDebugSettings(() => setIsOpen(true)), []);

  // A reminder that the time is wrong
  if (!isOpen) {
    return isClockChanged() ? (
      <button
        type="button"
        className={styles.reminder}
        onClick={() => setIsOpen(true)}
      >
        Clock: {formatDay(now)} {formatTime(now)}
      </button>
    ) : null;
  }

  return (
    <section
      className={styles.settings}
      aria-label="Debug settings"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        // Otherwise it closes the song that is open as well
        event.stopPropagation();
        setIsOpen(false);
      }}
    >
      <header>
        <h2>Debug clock</h2>
        <button type="button" autoFocus onClick={() => setIsOpen(false)}>
          Close
        </button>
      </header>

      <label>
        Dutch time
        <input
          type="datetime-local"
          value={toFieldValue(now)}
          onChange={({ target }) =>
            // Empty while typing a date that does not exist
            target.value && setClock(Date.parse(target.value + ZONE))
          }
        />
      </label>

      <div className={styles.presets}>
        {PRESETS.map(({ label, time }) => (
          <button
            key={label}
            type="button"
            onClick={() => setClock(Date.parse(`${YEARS[0]}-${time}${ZONE}`))}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          disabled={!isClockChanged()}
          onClick={() => setClock()}
        >
          Real time
        </button>
      </div>
    </section>
  );
};
