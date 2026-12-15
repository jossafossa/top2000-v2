import type { Score as ScoreType } from "@utils/getScore";
import styles from "./Score.module.scss";

export const Score = ({ value, detail }: ScoreType) => {
  return (
    <span className={styles.score}>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </span>
  );
};
