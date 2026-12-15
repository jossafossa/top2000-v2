export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

const getStoredTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    // The browser can block the storage
    return null;
  }
};

/** The last choice, or else the theme of the system */
export const getTheme = (): Theme => {
  const stored = getStoredTheme();
  if (stored === "light" || stored === "dark") return stored;

  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

/** Every color in the CSS is a light-dark(), which follows the color scheme */
export const applyTheme = (theme: Theme) => {
  document.documentElement.style.colorScheme = theme;
};

export const storeTheme = (theme: Theme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Then the choice can't be remembered
  }
};
