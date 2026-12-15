import styles from "./App.module.scss";
import { Filters } from "@components/Filters";
import { List } from "@components/List";
import { SongDialog } from "@components/SongDialog";
import { ViewNav } from "@components/ViewNav";

function App() {
  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <ViewNav />
        <Filters />
      </aside>

      <main>
        <List />
      </main>

      <SongDialog />
    </div>
  );
}

export default App;
