import { useState } from "react";
import { applyTheme, getTheme, storeTheme } from "@utils/theme";
import { t } from "@utils/translate";
import styles from "./ThemeSwitch.module.scss";

export const ThemeSwitch = () => {
  const [theme, setTheme] = useState(getTheme);
  const other = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className={styles.switch}
      onClick={() => {
        setTheme(other);
        applyTheme(other);
        storeTheme(other);
      }}
    >
      {other === "dark" ? t("Dark") : t("Light")}
    </button>
  );
};
