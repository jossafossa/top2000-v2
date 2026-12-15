import { useGetPlayedQuery, useGetYearQuery } from "../store";
import { getPlaying, isOnAir } from "./getPlaying";
import { useNow } from "./useNow";
import { YEARS } from "./years";

const POLLING_INTERVAL = 30 * 1000;

/** The song of the newest list that is on the radio, only during the Top 2000 */
export const usePlaying = () => {
  const now = useNow();
  const { data: list = [] } = useGetYearQuery(YEARS[0]);
  const isPlaying = isOnAir(list, now);
  const { data: played } = useGetPlayedQuery(undefined, {
    skip: !isPlaying,
    pollingInterval: POLLING_INTERVAL,
  });

  return {
    now,
    isOnAir: isPlaying,
    playing: isPlaying ? getPlaying(list, played, now) : undefined,
  };
};
