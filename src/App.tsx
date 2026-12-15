import styles from "./App.module.scss";
import { DebugClock } from "@components/DebugClock";
import { LanguageSwitch } from "@components/LanguageSwitch";
import { List } from "@components/List";
import { NowPlaying } from "@components/NowPlaying";
import { SearchInput } from "@components/SearchInput";
import { ThemeSwitch } from "@components/ThemeSwitch";
import { ViewNav } from "@components/ViewNav";
import { YearDial } from "@components/YearDial";

function App() {
  return (
    <div className={styles.container}>
      <header className={styles.band}>
        <div className={styles.top}>
          <span className={styles.brand}>Top 2000</span>
          <ViewNav />
          <SearchInput className={styles.search} />
          <div className={styles.settings}>
            <LanguageSwitch />
            <ThemeSwitch />
          </div>
        </div>
        <YearDial />
      </header>

      <NowPlaying />

      <div className={styles.body}>
        <List />
      </div>

      <DebugClock />
    </div>
  );
}

export default App;
