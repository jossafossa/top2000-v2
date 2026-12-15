const FIRST_YEAR = 1999;

const getLatestYear = () => {
  const today = new Date();
  // The new edition is available from 14 December
  const isPublished = today.getMonth() === 11 && today.getDate() >= 14;

  return today.getFullYear() - (isPublished ? 0 : 1);
};

/** All editions of the Top 2000, newest first */
export const YEARS = Array.from(
  { length: getLatestYear() - FIRST_YEAR + 1 },
  (_, index) => String(FIRST_YEAR + index)
).reverse();

/** Charts go from old to new */
export const CHART_YEARS = [...YEARS].reverse();
