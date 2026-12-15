import styles from "./App.module.scss";
import { Filters } from "@components/Filters";
import { List } from "@components/List";
import { SongDialog } from "@components/SongDialog";
import { ViewNav } from "@components/ViewNav";

function App() {
  return (
    <div className={styles.container}>
      <div className={styles.bar}>
        <ViewNav />
        <Filters />
      </div>

      <main>
        <List />
      </main>

      <SongDialog />
    </div>
  );
}

export default App;
