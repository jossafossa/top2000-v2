import { useEffect, useRef } from "react";
import classNames from "classnames";
import { DEBUG_QUERY, openDebugSettings } from "@utils/debugSettings";
import { t } from "@utils/translate";
import { useListParams } from "@utils/useListParams";
import styles from "./SearchInput.module.scss";

type SearchInputProps = {
  className?: string;
};

export const SearchInput = ({ className }: SearchInputProps) => {
  const { view, searchQuery, setSearchQuery } = useListParams();
  const ref = useRef<HTMLInputElement>(null);
  const label =
    view === "artists" ? t("Search artist") : t("Song, artist or position");

  // Not a controlled input: the URL updates too late to keep up with fast typing.
  // So only take over changes from elsewhere, like the back button.
  useEffect(() => {
    const input = ref.current;
    if (input && input !== document.activeElement) input.value = searchQuery;
  }, [searchQuery]);

  return (
    <input
      ref={ref}
      type="search"
      className={classNames(styles.input, className)}
      onChange={({ target }) => {
        if (target.value.toLowerCase() === DEBUG_QUERY) {
          target.value = "";
          openDebugSettings();
        }
        setSearchQuery(target.value);
      }}
      defaultValue={searchQuery}
      placeholder={label}
      aria-label={label}
    />
  );
};
