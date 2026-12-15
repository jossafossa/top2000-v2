import { t } from "@utils/translate";
import { MiniRow } from "@components/MiniRow";
import type { Score } from "@utils/getScore";
import styles from "./StatCard.module.scss";

export type StatItem = {
  title: string;
  subtitle?: string;
  image: string;
  score: Score;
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
        {items.map(({ score, ...item }) => (
          <MiniRow key={`${item.title}-${item.subtitle}`} {...item}>
            <strong>{score.value}</strong>
            <small>{score.detail}</small>
          </MiniRow>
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
