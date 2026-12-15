import styles from "./Filters.module.scss";
import { ActiveFilters } from "@components/ActiveFilters";
import { ArtistSelect } from "@components/ArtistSelect";
import { SearchInput } from "@components/SearchInput";
import { Select } from "@components/Select";
import type { SortKey } from "@utils/sortBy";
import { useListParams, type Page } from "@utils/useListParams";
import { useYearTracks } from "@utils/useYears";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";

const SORT_OPTIONS: Record<Page, Partial<Record<SortKey, string>>> = {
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
  artists: {
    amountOfSongs: "Number of songs",
    artist: "Name",
  },
  artist: {
    bestPosition: "Best position",
    position: "Average position",
    title: "Title",
  },
};

const SEARCH_LABELS: Record<Page, string> = {
  years: "Search title or artist",
  songs: "Search title or artist",
  artists: "Search artist",
  artist: "Search title",
};

export const Filters = () => {
  const { page } = useListParams();

  return (
    <>
      <div className={styles.filters}>
        <SearchInput className={styles.search} label={SEARCH_LABELS[page]} />
        <Sort />
        {page === "years" && <YearFilters />}
        {page === "songs" && <SongFilters />}
      </div>

      <ActiveFilters hasArtists={page === "years" || page === "songs"} />
    </>
  );
};

const Sort = () => {
  const { page, sortType, sortDirection, setSort } = useListParams();

  return (
    <div className={styles.sort}>
      <label className={styles.field}>
        <span>Sort by</span>
        <Select
          onChange={({ target }) => setSort(target.value as SortKey, true)}
          value={sortType}
        >
          {Object.entries(SORT_OPTIONS[page]).map(([type, label]) => (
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
  );
};

const YearFilters = () => {
  const { selectedYear, setSelectedYear, compareYear, setCompareYear } =
    useListParams();
  const { tracks } = useYearTracks();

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

      <ArtistSelect songs={tracks} />
    </>
  );
};

const SongFilters = () => {
  const { data: songs = [] } = useGetSongsQuery(YEARS);

  return <ArtistSelect songs={songs} />;
};
