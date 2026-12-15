import { t } from "@utils/translate";
import { Score } from "@components/Score";
import type { Score as ScoreType } from "@utils/getScore";
import styles from "./StatCard.module.scss";

export type StatItem = {
  title: string;
  subtitle?: string;
  image: string;
  score: ScoreType;
  onClick: () => void;
};

type StatCardProps = {
  title: string;
  description: string;
  items: StatItem[];
  onShowAll: () => void;
};

/** The top of a list */
export const StatCard = ({
  title,
  description,
  items,
  onShowAll,
}: StatCardProps) => {
  return (
    <section className={styles.card}>
      <h2>{title}</h2>
      <p>{description}</p>

      <ol>
        {items.map(({ title, subtitle, image, score, onClick }) => (
          <li key={`${title}-${subtitle}`}>
            <button type="button" onClick={onClick}>
              <img src={image} alt="" loading="lazy" />
              <span className={styles.name}>
                <strong>{title}</strong>
                {subtitle && <small>{subtitle}</small>}
              </span>
              <span className={styles.score}>
                <Score {...score} />
              </span>
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className={styles.more}
        aria-label={t("Show all of {title}", { title })}
        onClick={onShowAll}
      >
        {t("Show all")}
      </button>
    </section>
  );
};
