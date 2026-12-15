import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { EnhancedTrack } from "@assets/Top2000Api";
import { PositionChart } from "@components/PositionChart";
import { Spinner } from "@components/Spinner";
import { useListParams } from "@utils/useListParams";
import { YEARS } from "@utils/years";
import { useGetSongsQuery } from "../../store";
import styles from "./SongDialog.module.scss";

export const SongDialog = () => {
  const { openedSong, closeSong } = useListParams();
  const navigate = useNavigate();
  // Not when the app was opened on a link to this song
  const canGoBack = useLocation().key !== "default";

  // Also runs while closed: it prefetches all years, so songs open without waiting
  const { data: songs, isFetching } = useGetSongsQuery(YEARS);

  if (!openedSong) return null;

  const [year, position] = openedSong.split("-");
  const song = songs?.find(
    ({ positions }) => positions[year] === Number(position)
  );

  return (
    <Dialog
      label={song?.title ?? "Song"}
      onClose={() => (canGoBack ? navigate(-1) : closeSong())}
    >
      {song && <SongDetails song={song} />}
      {!song && isFetching && <Spinner />}
      {!song && !isFetching && (
        <p>This song could not be loaded. Reload the page to try again.</p>
      )}
    </Dialog>
  );
};

type DialogProps = {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
};

const Dialog = ({ label, onClose, children }: DialogProps) => {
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
      // The content fills the dialog, so this is a click on the backdrop
      onClick={({ target, currentTarget }) =>
        target === currentTarget && currentTarget.close()
      }
    >
      <div className={styles.content}>
        <form method="dialog" className={styles.close}>
          <button aria-label="Close">✕</button>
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
        <img src={image} alt="" />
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
          <dt>Best position</dt>
          <dd>
            {song.bestPosition} <small>in {bestYear}</small>
          </dd>
        </div>
        <div>
          <dt>Latest position</dt>
          <dd>
            {positions[latest]} <small>in {latest}</small>
          </dd>
        </div>
        <div>
          <dt>Average position</dt>
          <dd>{Math.round(averagePosition)}</dd>
        </div>
        <div>
          <dt>Times in the list</dt>
          <dd>
            {years.length} <small>of {YEARS.length}</small>
          </dd>
        </div>
      </dl>

      <PositionChart positions={positions} bestYear={bestYear} />
    </>
  );
};
