import {
  BooleanParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "use-query-params";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { YEARS } from "./years";

const PARAMS = {
  year: withDefault(StringParam, YEARS[0]),
  previous: withDefault(StringParam, "previous"),
  position: withDefault(StringParam, "position"),
  direction: withDefault(BooleanParam, true),
  s: withDefault(StringParam, ""),
};

/** The state of the list, which lives in the URL */
export const useListParams = () => {
  const [params, setParams] = useQueryParams(PARAMS);

  return {
    selectedYear: params.year,
    setSelectedYear: (year: string) => setParams({ year }),
    compareYear: params.previous,
    setCompareYear: (previous: string) => setParams({ previous }),
    sortType: params.position as keyof EnhancedTrack,
    sortDirection: params.direction,
    setSort: (position: keyof EnhancedTrack, direction: boolean) =>
      setParams({ position, direction }),
    searchQuery: params.s,
    setSearchQuery: (s: string) => setParams({ s }),
  };
};
