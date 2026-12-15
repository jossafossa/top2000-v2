import { Sorter } from "@components/Sorter";
import styles from "./Filters.module.scss";
import { EnhancedTrack } from "@assets/Top2000Api";
import { Select } from "@components/Select";
import { Input } from "@components/Input";
import classNames from "classnames";
import { useState } from "react";
import type { ListType } from "@components/List";
import { useYears } from "@components/YearsContext";
import type { Stats as StatsT } from "@utils/getStats";
import { useListParams } from "@utils/useListParams";
import { useSongs } from "@utils/useSongs";
import { YEARS } from "@utils/years";

type SortOption = { type: keyof EnhancedTrack; label: string };

const SHARED_SORT_OPTIONS: SortOption[] = [
  { type: "position", label: "position" },
  { type: "title", label: "title" },
  { type: "artist", label: "artist" },
];

const SORT_OPTIONS: Record<ListType, SortOption[]> = {
  years: [...SHARED_SORT_OPTIONS, { type: "change", label: "change" }],
  songs: [
    ...SHARED_SORT_OPTIONS,
    { type: "totalChange", label: "Total change" },
    { type: "averageChange", label: "Average change" },
  ],
  artists: [...SHARED_SORT_OPTIONS, { type: "change", label: "change" }],
};

type FiltersProps = {
  listType: ListType;
  onListTypeChange: (listType: ListType) => void;
};

export const Filters = ({ listType, onListTypeChange }: FiltersProps) => {
  const { sortType, setSort, searchQuery, setSearchQuery } = useListParams();
  const { positions } = useYears();
  const [active, setActive] = useState(true);

  return (
    <>
      <div className={styles.list}>
        <label className={styles.label}>
          <span>Show filters</span>
          <Input
            type="checkbox"
            onChange={({ target }) => setActive(target.checked)}
            checked={active}
          />
        </label>
      </div>
      <div className={classNames(styles.filters, active && styles.active)}>
        <div className={styles.list}>
          <label className={styles.label}>
            List type
            <Select
              onChange={({ target }) =>
                onListTypeChange(target.value as ListType)
              }
              value={listType}
            >
              <option value="years">Years</option>
              <option value="songs">Songs</option>
            </Select>
          </label>
        </div>

        <table className={styles.table}>
          <tbody>
            {listType === "years" && <YearStats />}
            {listType === "songs" && <SongsStats />}
          </tbody>
        </table>

        <div className={styles.list}>
          {listType === "years" && <YearFilters />}
          {listType === "songs" && <SongsFilters />}

          <label className={styles.label}>
            <Input
              type="search"
              onChange={({ target }) => setSearchQuery(target.value)}
              defaultValue={searchQuery}
              placeholder="Search"
            />
            {searchQuery && `${positions.length} results`}
          </label>
        </div>
      </div>
      <hr className={styles.line} />
      <div className={styles.list}>
        <span>Sort by</span>
        {SORT_OPTIONS[listType].map(({ type, label }) => (
          <Sorter
            key={type}
            label={label}
            active={sortType === type}
            onChange={(direction) => setSort(type, direction)}
          />
        ))}
      </div>
    </>
  );
};

const Stats = ({ stats }: { stats: StatsT }) =>
  Object.entries(stats).map(([key, value]) => (
    <tr key={key}>
      <td>{key}</td>
      <td>{value}</td>
    </tr>
  ));

const YearStats = () => <Stats stats={useYears().stats} />;

const SongsStats = () => <Stats stats={useSongs().stats} />;

const YearFilters = () => {
  const { selectedYear, setSelectedYear, compareYear, setCompareYear } =
    useListParams();

  return (
    <>
      <label className={styles.label}>
        Year
        <Select
          onChange={({ target }) => setSelectedYear(target.value)}
          value={selectedYear}
        >
          {YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
          <option value="all">All</option>
        </Select>
      </label>

      <label className={styles.label}>
        /
        <Select
          onChange={({ target }) => setCompareYear(target.value)}
          value={compareYear}
        >
          <option value="previous">previous</option>
          {YEARS.filter((year) => year !== selectedYear).map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </Select>
      </label>
    </>
  );
};

const SongsFilters = () => {
  return (
    <div>
      <h2>Songs filters</h2>
    </div>
  );
};
