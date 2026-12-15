import { useRef } from "react";
import styles from "./App.module.scss";
import { DebugClock } from "@components/DebugClock";
import { LanguageSwitch } from "@components/LanguageSwitch";
import { List } from "@components/List";
import { NowPlaying } from "@components/NowPlaying";
import { SearchInput } from "@components/SearchInput";
import { ThemeSwitch } from "@components/ThemeSwitch";
import { ViewNav } from "@components/ViewNav";
import { YearDial } from "@components/YearDial";
import { useScrollingMenus, useMenuHeight } from "@utils/menus";
import { useListParams } from "@utils/useListParams";

function App() {
  const { view, openedSong, openedArtist } = useListParams();
  const scrollRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLElement>(null);
  useMenuHeight(bandRef, "--band-height");
  useScrollingMenus(scrollRef, [view, openedSong, openedArtist].join());

  return (
    <div className={styles.container}>
      <div className={styles.scroller} ref={scrollRef} data-scroller>
        <div className={styles.page}>
          <div className={styles.track}>
            <header className={styles.band} ref={bandRef} data-menu>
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
          </div>

          <div className={styles.body}>
            <List />
          </div>
        </div>
      </div>

      <NowPlaying />
      <DebugClock />
    </div>
  );
}

export default App;
