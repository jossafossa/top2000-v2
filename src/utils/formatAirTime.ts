import { language } from "./language";

const format = (airTime: number, options: Intl.DateTimeFormatOptions) =>
  new Date(airTime).toLocaleString(language === "nl" ? "nl-NL" : "en-GB", {
    timeZone: "Europe/Amsterdam",
    ...options,
  });

/** "22:54" */
export const formatTime = (airTime: number) =>
  format(airTime, { hour: "2-digit", minute: "2-digit" });

/** "31 Dec" */
export const formatDay = (airTime: number) =>
  format(airTime, { day: "numeric", month: "short" });

/** "Thursday 31 December" */
export const formatFullDay = (airTime: number) =>
  format(airTime, { weekday: "long", day: "numeric", month: "long" });
