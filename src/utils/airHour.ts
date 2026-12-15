const HOUR = 60 * 60 * 1000;

/** Start of the hour. Also right for Amsterdam, which is whole hours from UTC */
export const getHour = (time: number) => Math.floor(time / HOUR) * HOUR;

export const getNextHour = (time: number) => getHour(time) + HOUR;
