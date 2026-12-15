import styles from "./App.module.scss";
import { Filters } from "@components/Filters";
import { List } from "@components/List";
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
    </div>
  );
}

export default App;
