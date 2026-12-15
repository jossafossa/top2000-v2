import type { ReactNode } from "react";
import styles from "./MiniRow.module.scss";

/** Height of a row, in px */
export const ROW_HEIGHT = 52;

type MiniRowProps = {
  image: string;
  title: string;
  subtitle?: string;
  onClick: () => void;
  /** At the end of the row */
  children: ReactNode;
};

/** A song or artist in a short list */
export const MiniRow = ({
  image,
  title,
  subtitle,
  onClick,
  children,
}: MiniRowProps) => {
  return (
    <li>
      <button type="button" className={styles.row} onClick={onClick}>
        <img key={image} src={image} alt="" loading="lazy" />
        <span className={styles.name}>
          <strong>{title}</strong>
          {subtitle && <small>{subtitle}</small>}
        </span>
        <span className={styles.end}>{children}</span>
      </button>
    </li>
  );
};
