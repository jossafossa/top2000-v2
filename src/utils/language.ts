const LANGUAGES = ["nl", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = "language";

const findLanguage = (codes: readonly (string | null)[]) =>
  codes
    .map((code) => LANGUAGES.find((language) => code?.startsWith(language)))
    .find(Boolean);

const getStoredLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    // The browser can block the storage
    return null;
  }
};

/** The last choice, or else the language of the browser */
export const language: Language =
  findLanguage([getStoredLanguage(), ...navigator.languages]) ?? "en";

/** Reloads the page, so texts never have to change while the app runs */
export const setLanguage = (newLanguage: Language) => {
  try {
    localStorage.setItem(STORAGE_KEY, newLanguage);
  } catch {
    // Then the choice can't be remembered
  }
  window.location.reload();
};
