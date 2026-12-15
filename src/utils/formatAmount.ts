/** "1 song", "2 songs" */
export const formatAmount = (amount: number, noun: string) =>
  `${amount} ${noun}${amount === 1 ? "" : "s"}`;
