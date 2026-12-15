import styles from "./Filters.module.scss";
import { Select } from "@components/Select";
import { Input } from "@components/Input";
import type { SortKey } from "@utils/sortBy";
import { useListParams, type ListType } from "@utils/useListParams";
import { YEARS } from "@utils/years";

const SORT_OPTIONS: Record<ListType, Partial<Record<SortKey, string>>> = {
  years: {
    position: "Position",
    title: "Title",
    artist: "Artist",
    change: "Change",
  },
  songs: {
    position: "Average position",
    title: "Title",
    artist: "Artist",
    totalChange: "Total change",
    averageChange: "Average change",
  },
  artists: { artist: "Artist" },
};

export const Filters = () => {
  const {
    listType,
    sortType,
    sortDirection,
    setSort,
    searchQuery,
    setSearchQuery,
  } = useListParams();

  return (
    <div className={styles.filters}>
      <Input
        className={styles.search}
        type="search"
        onChange={({ target }) => setSearchQuery(target.value)}
        // Not controlled: the URL updates too late to keep up with fast typing
        defaultValue={searchQuery}
        placeholder="Search title or artist"
        aria-label="Search title or artist"
      />

      {listType === "years" && <YearFilters />}

      <div className={styles.sort}>
        <label className={styles.field}>
          <span>Sort by</span>
          <Select
            onChange={({ target }) => setSort(target.value as SortKey, true)}
            value={sortType}
          >
            {Object.entries(SORT_OPTIONS[listType]).map(([type, label]) => (
              <option key={type} value={type}>
                {label}
              </option>
            ))}
          </Select>
        </label>
        <button
          type="button"
          className={styles.direction}
          onClick={() => setSort(sortType, !sortDirection)}
          aria-label="Reverse the order"
          aria-pressed={!sortDirection}
          title="Reverse the order"
        >
          {sortDirection ? "▼" : "▲"}
        </button>
      </div>
    </div>
  );
};

const YearFilters = () => {
  const { selectedYear, setSelectedYear, compareYear, setCompareYear } =
    useListParams();

  return (
    <>
      <label className={styles.field}>
        <span>Year</span>
        <Select
          onChange={({ target }) => setSelectedYear(target.value)}
          value={selectedYear}
        >
          {YEARS.map((year) => (
            <option key={year}>{year}</option>
          ))}
        </Select>
      </label>

      <label className={styles.field}>
        <span>Compare to</span>
        <Select
          onChange={({ target }) => setCompareYear(target.value)}
          value={compareYear ?? ""}
        >
          {!compareYear && <option value="">None</option>}
          {YEARS.filter((year) => year !== selectedYear).map((year) => (
            <option key={year}>{year}</option>
          ))}
        </Select>
      </label>
    </>
  );
};
