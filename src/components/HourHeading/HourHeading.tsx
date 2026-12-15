import { getNextHour } from "@utils/airHour";
import { formatFullDay, formatTime } from "@utils/formatAirTime";
import { t } from "@utils/translate";
import styles from "./HourHeading.module.scss";

type HourHeadingProps = {
  /** Start of the hour */
  hour: number;
  isNow: boolean;
};

/** Above the songs that are on the radio in the same hour */
export const HourHeading = ({ hour, isNow }: HourHeadingProps) => (
  <h2 className={styles.heading}>
    <strong>
      {formatTime(hour)} – {formatTime(getNextHour(hour))}
    </strong>
    <span>{formatFullDay(hour)}</span>
    {isNow && <em>{t("Now")}</em>}
  </h2>
);
