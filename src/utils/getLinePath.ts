import { getDepth } from "./getDepth";
import { CHART_YEARS } from "./years";

type Size = {
  /** Width of one year */
  step: number;
  top: number;
  bottom: number;
};

/** The position per year as an SVG path, with a gap for years out of the list */
export const getLinePath = (
  positions: Record<string, number>,
  { step, top, bottom }: Size
) =>
  CHART_YEARS.map((year, index) => {
    const position = positions[year];
    if (!position) return "";

    const x = (index + 0.5) * step;
    const y = (top + getDepth(position) * (bottom - top)).toFixed(1);
    const isConnected = positions[CHART_YEARS[index - 1]] !== undefined;

    // The tiny line makes a single year visible, as a dot
    return isConnected ? `L${x} ${y}` : `M${x} ${y}h.01`;
  }).join("");
