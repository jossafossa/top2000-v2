import { useEffect, useRef } from "react";
import { Input } from "@components/Input";
import { useListParams } from "@utils/useListParams";

type SearchInputProps = {
  label: string;
  className?: string;
};

export const SearchInput = ({ label, className }: SearchInputProps) => {
  const { searchQuery, setSearchQuery } = useListParams();
  const ref = useRef<HTMLDivElement>(null);

  // Not a controlled input: the URL updates too late to keep up with fast typing.
  // So only take over changes from elsewhere, like the back button.
  useEffect(() => {
    const input = ref.current?.querySelector("input");
    if (input && input !== document.activeElement) input.value = searchQuery;
  }, [searchQuery]);

  return (
    <div ref={ref} className={className}>
      <Input
        type="search"
        onChange={({ target }) => setSearchQuery(target.value)}
        defaultValue={searchQuery}
        placeholder={label}
        aria-label={label}
      />
    </div>
  );
};
