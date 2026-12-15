import { Position } from "@components/Position";
import { LazyScroller } from "@components/LazyScroller";
import { ROW_HEIGHT } from "@components/TrackRow";
import { useYears } from "@components/YearsContext";

export const YearList = () => {
  const { positions, isLoading } = useYears();

  return (
    <LazyScroller
      height={ROW_HEIGHT}
      items={positions}
      isLoading={isLoading}
      renderItem={(position, index) => (
        <Position key={`${position.id}-${index}`} {...position} />
      )}
    />
  );
};
