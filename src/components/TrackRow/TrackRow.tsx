import type { PropsWithChildren } from "react";
import styles from "./TrackRow.module.scss";

/** Height of a row including its margin, in px */
export const ROW_HEIGHT = 86;

type TrackRowProps = PropsWithChildren<{
  image: string;
  title: string;
  subtitle?: string;
  position?: number;
  onClick?: () => void;
}>;

export const TrackRow = ({
  image,
  title,
  subtitle,
  position,
  onClick,
  children,
}: TrackRowProps) => {
  return (
    <div className={styles.container}>
      {position !== undefined && (
        <span className={styles.position}>
          <strong>{position}</strong>
        </span>
      )}

      <article className={styles.track}>
        <header>
          <picture>
            <img src={image} alt="" />
          </picture>
        </header>

        <section>
          <h2>
            {onClick ? (
              <button type="button" onClick={onClick}>
                {title}
              </button>
            ) : (
              title
            )}
          </h2>

          {subtitle !== undefined && <h3>{subtitle}</h3>}
        </section>

        {children}
      </article>
    </div>
  );
};
