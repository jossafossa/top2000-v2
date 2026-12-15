import type { ReactNode } from "react";
import styles from "./ListHeader.module.scss";

type ListHeaderProps = {
  title: string;
  summary: ReactNode;
};

export const ListHeader = ({ title, summary }: ListHeaderProps) => {
  return (
    <header className={styles.header}>
      <h1>{title}</h1>
      <p aria-live="polite">{summary}</p>
    </header>
  );
};
