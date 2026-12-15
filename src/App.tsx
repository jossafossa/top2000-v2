import { useState } from "react";
import { YearsProvider, useYearsState } from "@components/YearsContext";
import styles from "./App.module.scss";
import { Filters } from "@components/Filters";
import { List, type ListType } from "@components/List";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "./store";

function App() {
  const years = useYearsState();
  const { selectedYear } = useListParams();
  const [listType, setListType] = useState<ListType>("years");

  // Prefetch all years, so the songs list opens without waiting
  useGetSongsQuery(YEARS);

  const yearTitle = selectedYear === "all" ? "all years" : selectedYear;

  return (
    <YearsProvider value={years}>
      <article className={styles.container}>
        <header>
          <h1>
            Top {years.positions.length} from {yearTitle}
          </h1>

          <Filters listType={listType} onListTypeChange={setListType} />
        </header>

        <section>
          <List type={listType} />
        </section>
      </article>
    </YearsProvider>
  );
}

export default App;
