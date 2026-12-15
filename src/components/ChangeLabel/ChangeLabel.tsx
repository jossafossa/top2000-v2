import styles from "./ChangeLabel.module.scss";

type ChangeLabelProps = {
  /** Places or songs won, below zero when lost */
  change: number;
};

export const ChangeLabel = ({ change }: ChangeLabelProps) => {
  if (change === 0) return <span className={styles.same}>=</span>;

  return (
    <span className={change > 0 ? styles.up : styles.down}>
      <span aria-hidden>{change > 0 ? "▲" : "▼"}</span>{" "}
      {/* The minus is for screen readers, the arrow and color say the same */}
      {change < 0 && <span className={styles.minus}>-</span>}
      {Math.abs(change)}
    </span>
  );
};

/** For a song that was not in the other list */
export const NewLabel = ({ children }: { children: string }) => (
  <span className={styles.new}>{children}</span>
);
