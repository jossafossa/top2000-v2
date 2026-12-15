import styles from "./App.module.scss";
import { Filters } from "@components/Filters";
import { LanguageSwitch } from "@components/LanguageSwitch";
import { List } from "@components/List";
import { ViewNav } from "@components/ViewNav";

function App() {
  return (
    <div className={styles.container}>
      <div className={styles.bar}>
        <div className={styles.top}>
          <ViewNav />
          <LanguageSwitch />
        </div>
        <Filters />
      </div>

      <main>
        <List />
      </main>
    </div>
  );
}

export default App;
