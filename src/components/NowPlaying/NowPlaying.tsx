import { useGetYearQuery } from "../../store";
import { t } from "@utils/translate";
import { scrollToOpened } from "@utils/scrollToOpened";
import { useListParams } from "@utils/useListParams";
import { usePlaying } from "@utils/usePlaying";
import { YEARS } from "@utils/years";
import styles from "./NowPlaying.module.scss";

/** The song on the radio and the one after it, only during the Top 2000 */
export const NowPlaying = () => {
  const { openSongInList } = useListParams();
  const { data: list = [] } = useGetYearQuery(YEARS[0]);
  const { playing } = usePlaying();
  const song = list.find(({ position }) => position === playing?.position);
  const next = list.find(({ position }) => position + 1 === playing?.position);

  if (!playing || !song) return null;

  return (
    <section className={styles.bar} aria-label={t("On the radio")}>
      <button
        type="button"
        className={styles.song}
        onClick={() => {
          openSongInList(YEARS[0], song.position);
          // Nothing changes when the song is open already
          scrollToOpened();
        }}
      >
        <img key={song.image} src={song.image} alt="" />
        <span className={styles.label}>
          {playing.isOver ? t("Just played") : t("Now playing")}
        </span>
        <strong className={styles.position}>{song.position}</strong>
        <span className={styles.title}>
          <strong>{song.title}</strong> {song.artist}
        </span>
      </button>
      {next && (
        <p className={styles.next}>
          {t("Next")}: <strong>{next.title}</strong> {next.artist}
        </p>
      )}
    </section>
  );
};
