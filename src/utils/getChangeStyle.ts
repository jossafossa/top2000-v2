import type { LabelStyle } from "@components/Label";

export const getChangeStyle = (change: number): LabelStyle => {
  if (change > 0) return "positive";
  if (change < 0) return "negative";
  return "neutral";
};
