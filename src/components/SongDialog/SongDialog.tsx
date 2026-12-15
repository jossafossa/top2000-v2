import { t } from "@utils/translate";
import { getNoun } from "@utils/formatAmount";
import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { PositionChart } from "@components/PositionChart";
import { Spinner } from "@components/Spinner";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";
import styles from "./SongDialog.module.scss";

/** A song is found by its position in a year */
type Place = { year: string; position: number };

type SongDialogProps<T> = {
  /** The list on screen, to go to the previous and next song */
  list: T[];
  getPlace: (item: T) => Place;
};

export function SongDialog<T>({ list, getPlace }: SongDialogProps<T>) {
  const { openedSong, switchSong, closeSong } = useListParams();
  const navigate = useNavigate();
  const { data: songs, isFetching } = useGetSongsQuery(YEARS);

  if (!openedSong) return null;

  const [year, position] = openedSong.split("-");
  const song = songs?.find(
    ({ positions }) => positions[year] === Number(position)
  );

  const index = list.findIndex((item) => {
    const place = getPlace(item);
    return song?.positions[place.year] === place.position;
  });

  const goTo = (newIndex: number) => {
    if (index === -1 || !list[newIndex]) return;
    const place = getPlace(list[newIndex]);
    switchSong(place.year, place.position);
  };

  // React Router counts the pages in the app: 0 when it was opened on this song
  const close = () =>
    window.history.state?.idx > 0 ? navigate(-1) : closeSong();

  return (
    <Dialog
      label={song?.title ?? t("Song")}
      onClose={close}
      onKeyDown={(event) => {
        // The chart uses the arrow keys as well
        if (event.defaultPrevented) return;
        if (event.key === "ArrowLeft") goTo(index - 1);
        if (event.key === "ArrowRight") goTo(index + 1);
      }}
      toolbar={
        index !== -1 && (
          <>
            {/* Not disabled at the ends: that would lose the focus */}
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-disabled={index === 0}
              aria-label={t("Previous song")}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-disabled={index === list.length - 1}
              aria-label={t("Next song")}
            >
              ›
            </button>
            <span aria-live="polite">
              {t("{number} of {total}", {
                number: index + 1,
                total: list.length,
              })}
            </span>
          </>
        )
      }
    >
      {song && <SongDetails song={song} />}
      {!song && isFetching && <Spinner />}
      {!song && !isFetching && (
        <p>
          {t("This song could not be loaded. Reload the page to try again.")}
        </p>
      )}
    </Dialog>
  );
}

type DialogProps = {
  label: string;
  onClose: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  toolbar: ReactNode;
  children: ReactNode;
};

const Dialog = ({
  label,
  onClose,
  onKeyDown,
  toolbar,
  children,
}: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-label={label}
      onClose={onClose}
      onKeyDown={onKeyDown}
      // The content fills the dialog, so this is a click on the backdrop
      onClick={({ target, currentTarget }) =>
        target === currentTarget && currentTarget.close()
      }
    >
      <div className={styles.content}>
        <form method="dialog" className={styles.toolbar}>
          {toolbar}
          <button className={styles.close} aria-label={t("Close")}>
            ✕
          </button>
        </form>
        {children}
      </div>
    </dialog>
  );
};

const SongDetails = ({ song }: { song: EnhancedTrack }) => {
  const { openArtist } = useListParams();
  const { title, artist, image, positions, averagePosition, bestYear } = song;
  const years = Object.keys(positions);
  const latest = years[years.length - 1];

  return (
    <>
      <header className={styles.header}>
        {/* The key removes the previous cover while the next one loads */}
        <img key={image} src={image} alt="" />
        <div>
          <h2>{title}</h2>
          <p>
            <button type="button" onClick={() => openArtist(artist)}>
              {artist}
            </button>
          </p>
        </div>
      </header>

      <dl className={styles.facts}>
        <div>
          <dt>{t("Best position")}</dt>
          <dd>
            {song.bestPosition} <small>{t("in {year}", { year: bestYear })}</small>
          </dd>
        </div>
        <div>
          <dt>{t("Latest position")}</dt>
          <dd>
            {positions[latest]} <small>{t("in {year}", { year: latest })}</small>
          </dd>
        </div>
        <div>
          <dt>{t("Average position")}</dt>
          <dd>{Math.round(averagePosition)}</dd>
        </div>
        <div>
          <dt>{t("Times in the list")}</dt>
          <dd>
            {song.times} <small>{t("of {total}", { total: YEARS.length })}</small>
          </dd>
        </div>
        {song.longestBreak > 0 && (
          <div>
            <dt>{t("Longest break")}</dt>
            <dd>
              {song.longestBreak}{" "}
              <small>
                {getNoun(song.longestBreak, "year")},{" "}
                {song.longestBreakYears}
              </small>
            </dd>
          </div>
        )}
        {song.biggestClimb > 0 && (
          <div>
            <dt>{t("Biggest climb")}</dt>
            <dd>
              +{song.biggestClimb} <small>{t("in {year}", { year: song.biggestClimbYear })}</small>
            </dd>
          </div>
        )}
        {song.biggestDrop > 0 && (
          <div>
            <dt>{t("Biggest drop")}</dt>
            <dd>
              -{song.biggestDrop} <small>{t("in {year}", { year: song.biggestDropYear })}</small>
            </dd>
          </div>
        )}
      </dl>

      <PositionChart positions={positions} bestYear={bestYear} />
    </>
  );
};
