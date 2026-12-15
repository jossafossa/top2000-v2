const LAST = 2000;

/**
 * How far down a chart a position is, from 0 for number 1 to 1 for number 2000.
 * The top gets more space, since 10 places say more there than at the bottom.
 */
export const getDepth = (position: number) =>
  (Math.sqrt(position) - 1) / (Math.sqrt(LAST) - 1);
