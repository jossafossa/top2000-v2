import styles from "./Filters.module.scss";
import { ActiveFilters } from "@components/ActiveFilters";
import { ArtistSelect } from "@components/ArtistSelect";
import { SearchInput } from "@components/SearchInput";
import { Select } from "@components/Select";
import type { SortKey } from "@utils/sortBy";
import { SONG_SHOW, YEAR_SHOW } from "@utils/showOptions";
import { useListParams, type Page, type StatsPeriod } from "@utils/useListParams";
import { useYearTracks } from "@utils/useYears";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";

/** Pages with a list to search and sort */
type ListPage = Exclude<Page, "stats">;

type SortOptions = Partial<Record<SortKey, string>>;

const SORT_OPTIONS: Record<ListPage, SortOptions> = {
  years: {
    position: "Position",
    title: "Title",
    artist: "Artist",
    change: "Change",
    yearsAway: "Years away",
    times: "Times in the list",
    streak: "Years in a row",
  },
  songs: {
    position: "Average position",
    bestPosition: "Best position",
    debutPosition: "First position",
    title: "Title",
    artist: "Artist",
    times: "Times in the list",
    longestBreak: "Longest break",
    comebacks: "Number of breaks",
    numberOnes: "Years at number 1",
    topTens: "Years in the top 10",
    biggestClimb: "Biggest climb",
    biggestDrop: "Biggest drop",
    longestClimb: "Years climbing in a row",
    range: "Best to worst position",
    totalChange: "Total change",
    averageChange: "Average change",
  },
  artists: {
    amountOfSongs: "Number of songs",
    points: "Points",
    bestPosition: "Best position",
    artist: "Name",
  },
  artist: {
    bestPosition: "Best position",
    position: "Average position",
    title: "Title",
    times: "Times in the list",
    longestBreak: "Longest break",
    comebacks: "Number of breaks",
    biggestClimb: "Biggest climb",
    biggestDrop: "Biggest drop",
  },
};

type ShowOptions = Record<string, { label: string }>;

const SHOW_OPTIONS: Record<ListPage, ShowOptions> = {
  years: YEAR_SHOW,
  songs: SONG_SHOW,
  artists: {},
  artist: {},
};

const SEARCH_LABELS: Record<ListPage, string> = {
  years: "Search title or artist",
  songs: "Search title or artist",
  artists: "Search artist",
  artist: "Search title",
};

export const Filters = () => {
  const { page } = useListParams();

  if (page === "stats") return <StatsFilters />;

  return (
    <>
      <div className={styles.filters}>
        <SearchInput className={styles.search} label={SEARCH_LABELS[page]} />
        <Sort page={page} />
        {page === "years" && <YearFilters />}
        {page === "songs" && <SongFilters />}
        {page === "artists" && <ArtistFilters />}
      </div>

      <ActiveFilters
        hasArtists={page === "years" || page === "songs"}
        showOptions={SHOW_OPTIONS[page]}
      />
    </>
  );
};

const Sort = ({ page }: { page: ListPage }) => {
  const { sortType, sortDirection, setSort, artistYear } = useListParams();
  const options: SortOptions = {
    ...SORT_OPTIONS[page],
    // One year has a year before it to compare with
    ...(page === "artists" && artistYear && { extraSongs: "Extra songs" }),
  };

  return (
    <div className={styles.sort}>
      <label className={styles.field}>
        <span>Sort by</span>
        <Select
          onChange={({ target }) => setSort(target.value as SortKey, true)}
          value={sortType}
        >
          {Object.entries(options).map(([type, label]) => (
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

const PERIODS: { period: StatsPeriod; label: string }[] = [
  { period: "year", label: "One year" },
  { period: "all", label: "All time" },
];

const StatsFilters = () => {
  const { statsPeriod, setStatsPeriod } = useListParams();

  return (
    <div className={styles.filters}>
      <div className={styles.periods} role="group" aria-label="Period">
        {PERIODS.map(({ period, label }) => (
          <button
            key={period}
            type="button"
            aria-pressed={statsPeriod === period}
            onClick={() => setStatsPeriod(period)}
          >
            {label}
          </button>
        ))}
      </div>
      {statsPeriod === "year" && <YearSelect />}
    </div>
  );
};

const YearSelect = () => {
  const { selectedYear, setSelectedYear } = useListParams();

  return (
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
  );
};

const YearFilters = () => {
  const { selectedYear, compareYear, setCompareYear } = useListParams();
  const { tracks } = useYearTracks();
  // The newest list has no year after it
  const { leaving, ...current } = YEAR_SHOW;
  const showOptions =
    selectedYear === YEARS[0] ? current : { ...current, leaving };

  return (
    <>
      <YearSelect />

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

      <ShowSelect options={showOptions} />
      <ArtistSelect songs={tracks} />
    </>
  );
};

const SongFilters = () => {
  const { data: songs = [] } = useGetSongsQuery(YEARS);

  return (
    <>
      <ShowSelect options={SONG_SHOW} />
      <ArtistSelect songs={songs} />
    </>
  );
};

const ShowSelect = ({ options }: { options: ShowOptions }) => {
  const { selectedShow, setSelectedShow } = useListParams();

  return (
    <label className={styles.field}>
      <span>Show</span>
      <Select
        onChange={({ target }) => setSelectedShow(target.value || undefined)}
        value={selectedShow ?? ""}
      >
        <option value="">Everything</option>
        {Object.entries(options).map(([show, { label }]) => (
          <option key={show} value={show}>
            {label}
          </option>
        ))}
      </Select>
    </label>
  );
};

const ArtistFilters = () => {
  const { artistYear, setArtistYear } = useListParams();

  return (
    <label className={styles.field}>
      <span>Year</span>
      <Select
        onChange={({ target }) => setArtistYear(target.value || undefined)}
        value={artistYear ?? ""}
      >
        <option value="">All years</option>
        {YEARS.map((year) => (
          <option key={year}>{year}</option>
        ))}
      </Select>
    </label>
  );
};
