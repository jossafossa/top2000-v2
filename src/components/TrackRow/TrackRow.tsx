import classNames from "classnames";
import type { ReactNode } from "react";
import type { Score } from "@utils/getScore";
import { t } from "@utils/translate";
import styles from "./TrackRow.module.scss";

type TrackRowProps = {
  position: number;
  image: string;
  title: string;
  subtitle?: string;
  change?: ReactNode;
  /** Small chart of all years */
  history?: ReactNode;
  score?: Score;
  /** The list is about the score, so a phone shows it instead of the history */
  isScoreFirst?: boolean;
  isSelected: boolean;
  /** On the radio at this moment */
  isPlaying?: boolean;
  onClick: () => void;
  onSubtitleClick?: () => void;
};

export const TrackRow = ({
  position,
  image,
  title,
  subtitle,
  change,
  history,
  score,
  isScoreFirst = false,
  isSelected,
  isPlaying = false,
  onClick,
  onSubtitleClick,
}: TrackRowProps) => {
  return (
    <article
      className={classNames(
        styles.row,
        isSelected && styles.selected,
        isScoreFirst && styles.scoreFirst
      )}
    >
      <strong className={styles.position}>{position}</strong>
      <span className={styles.change}>{change}</span>
      {/* The key removes the previous cover while the next one loads */}
      <div className={styles.cover}>
        <img key={image} src={image} alt="" loading="lazy" />
        {isPlaying && (
          <span role="img" aria-label={t("On the radio now")}>
            ▶
          </span>
        )}
      </div>

      <div className={styles.name}>
        <h2>
          <button
            type="button"
            aria-current={isSelected || undefined}
            onClick={onClick}
          >
            {title}
          </button>
        </h2>
        {subtitle && (
          <button
            type="button"
            className={styles.subtitle}
            onClick={onSubtitleClick}
          >
            {subtitle}
          </button>
        )}
      </div>

      <div className={styles.history}>{history}</div>

      <p className={styles.score}>
        {score && (
          <>
            <strong>{score.value}</strong>
            <small>{score.detail}</small>
          </>
        )}
      </p>
    </article>
  );
};
