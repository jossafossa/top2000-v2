/** Height of a row, in px */
export const ROW_HEIGHT = 52;
export const HEADING_HEIGHT = 40;

export type ListGroup<T> = {
  /** Undefined when the list has no headings */
  group?: number;
  items: T[];
  /** Index of its first item in the whole list */
  firstIndex: number;
  top: number;
  height: number;
};

export type ListLayout<T> = {
  groups: ListGroup<T>[];
  /** Where every item is */
  tops: number[];
  height: number;
  /** A heading sticks to the top, so it covers this much of the list */
  covered: number;
};

/** Starts a group with a heading where the group of the items changes */
export const getListLayout = <T>(
  items: T[],
  getGroup?: (item: T) => number | undefined
): ListLayout<T> => {
  const groups: ListGroup<T>[] = [];
  const tops: number[] = [];
  let height = 0;

  items.forEach((item, index) => {
    const group = getGroup?.(item);
    let current = groups[groups.length - 1];
    if (!current || current.group !== group) {
      const headingHeight = group === undefined ? 0 : HEADING_HEIGHT;
      current = {
        group,
        items: [],
        firstIndex: index,
        top: height,
        height: headingHeight,
      };
      groups.push(current);
      height += headingHeight;
    }

    current.items.push(item);
    current.height += ROW_HEIGHT;
    tops.push(height);
    height += ROW_HEIGHT;
  });

  return { groups, tops, height, covered: getGroup ? HEADING_HEIGHT : 0 };
};
