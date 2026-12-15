export function sortBy<T>(items: T[], key: keyof T, ascending: boolean) {
  // The biggest change comes first
  const sign = ascending === (key !== "change") ? 1 : -1;

  return [...items].sort((a, b) => {
    const left = a[key] as string | number;
    const right = b[key] as string | number;

    if (left > right) return sign;
    if (left < right) return -sign;
    return 0;
  });
}
