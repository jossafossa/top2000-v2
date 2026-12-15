import { language, setLanguage } from "@utils/language";
import styles from "./LanguageSwitch.module.scss";

// In the language itself, for people who can't read the current one
const OTHER =
  language === "nl"
    ? ({ code: "en", label: "Switch to English" } as const)
    : ({ code: "nl", label: "Wissel naar Nederlands" } as const);

export const LanguageSwitch = () => {
  return (
    <button
      type="button"
      className={styles.switch}
      lang={OTHER.code}
      title={OTHER.label}
      aria-label={OTHER.label}
      onClick={() => setLanguage(OTHER.code)}
    >
      {OTHER.code.toUpperCase()}
    </button>
  );
};
