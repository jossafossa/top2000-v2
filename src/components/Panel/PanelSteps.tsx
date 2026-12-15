import { t } from "@utils/translate";
import { useShortcuts } from "@utils/useShortcuts";

type PanelStepsProps = {
  /** Place in the list on screen, or -1 */
  index: number;
  total: number;
  onGoTo: (index: number) => void;
};

/** Goes through the list on screen, also with the arrow keys */
export const PanelSteps = ({ index, total, onGoTo }: PanelStepsProps) => {
  const isInList = index !== -1;
  const goToPrevious = () => index > 0 && onGoTo(index - 1);
  const goToNext = () => index < total - 1 && onGoTo(index + 1);

  useShortcuts(
    isInList ? { ArrowLeft: goToPrevious, ArrowRight: goToNext } : {}
  );

  if (!isInList) return null;

  return (
    <>
      {/* Not disabled at the ends: that would lose the focus */}
      <button
        type="button"
        onClick={goToPrevious}
        aria-disabled={index === 0}
        aria-keyshortcuts="ArrowLeft"
        title={t("Left arrow key")}
      >
        {t("Previous")}
      </button>
      <button
        type="button"
        onClick={goToNext}
        aria-disabled={index === total - 1}
        aria-keyshortcuts="ArrowRight"
        title={t("Right arrow key")}
      >
        {t("Next")}
      </button>
      <span aria-live="polite">
        {t("{number} of {total}", { number: index + 1, total })}
      </span>
    </>
  );
};
