import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { useWidth } from "@utils/useWidth";
import { YEARS } from "@utils/years";
import styles from "./PositionChart.module.scss";

type PositionChartProps = {
  positions: Record<string, number>;
  bestYear: string;
};

const HEIGHT = 240;
const MARGIN = { top: 24, right: 16, bottom: 24, left: 40 };
const LAST_POSITIONS = [10, 20, 50, 100, 200, 500, 1000, 2000];
const CHART_YEARS = [...YEARS].reverse();

/** Splits the years into stretches without a gap */
const getRuns = (positions: Record<string, number>) => {
  const runs: number[][] = [];

  CHART_YEARS.forEach((year, index) => {
    if (positions[year] === undefined) return;

    if (positions[CHART_YEARS[index - 1]] === undefined) runs.push([]);
    runs[runs.length - 1].push(index);
  });

  return runs;
};

export const PositionChart = ({ positions, bestYear }: PositionChartProps) => {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);

  // Number 1 is always at the top, so the height shows how far a song is from it
  const worst = Math.max(...Object.values(positions));
  const last = LAST_POSITIONS.find((position) => position >= worst) ?? worst;
  const ticks = [1, last / 2, last];

  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const step = plotWidth / (CHART_YEARS.length - 1);
  const x = (index: number) => MARGIN.left + index * step;
  const y = (position: number) =>
    MARGIN.top + ((position - 1) / (last - 1)) * plotHeight;
  const yOf = (index: number) => y(positions[CHART_YEARS[index]]);

  const runs = getRuns(positions);
  const best = CHART_YEARS.indexOf(bestYear);
  const activeYear = active === null ? undefined : CHART_YEARS[active];
  const activePosition = activeYear && positions[activeYear];

  const select = (index: number) =>
    setActive(Math.min(CHART_YEARS.length - 1, Math.max(0, index)));

  const handlePointer = (event: PointerEvent<SVGSVGElement>) => {
    const { left } = event.currentTarget.getBoundingClientRect();
    select(Math.round((event.clientX - left - MARGIN.left) / step));
  };

  const handleKey = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    select((active ?? best) + (event.key === "ArrowLeft" ? -1 : 1));
  };

  return (
    <figure className={styles.chart}>
      <figcaption>Position per year</figcaption>

      <div className={styles.plot} ref={ref}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label="Line chart of the position per year. Use the arrow keys to read each year."
            tabIndex={0}
            onPointerMove={handlePointer}
            onPointerDown={handlePointer}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive((current) => current ?? best)}
            onBlur={() => setActive(null)}
            onKeyDown={handleKey}
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  className={styles.grid}
                  x1={MARGIN.left}
                  x2={width - MARGIN.right}
                  y1={y(tick)}
                  y2={y(tick)}
                />
                <text x={MARGIN.left - 8} y={y(tick)} dy="0.35em" textAnchor="end">
                  {tick}
                </text>
              </g>
            ))}

            {CHART_YEARS.map(
              (year, index) =>
                Number(year) % 5 === 0 && (
                  <text key={year} x={x(index)} y={HEIGHT - 4} textAnchor="middle">
                    {year}
                  </text>
                )
            )}

            {active !== null && (
              <line
                className={styles.crosshair}
                x1={x(active)}
                x2={x(active)}
                y1={MARGIN.top}
                y2={HEIGHT - MARGIN.bottom}
              />
            )}

            {runs.map((run) =>
              run.length > 1 ? (
                <polyline
                  key={run[0]}
                  className={styles.line}
                  points={run.map((i) => `${x(i)},${yOf(i)}`).join(" ")}
                />
              ) : (
                <circle
                  key={run[0]}
                  className={styles.dot}
                  cx={x(run[0])}
                  cy={yOf(run[0])}
                  r={4}
                />
              )
            )}

            <circle className={styles.dot} cx={x(best)} cy={yOf(best)} r={5} />
            <text
              className={styles.best}
              x={x(best)}
              y={yOf(best) - 11}
              textAnchor="middle"
            >
              {positions[bestYear]}
            </text>

            {active !== null && activePosition && (
              <circle
                className={styles.dot}
                cx={x(active)}
                cy={yOf(active)}
                r={5}
              />
            )}
          </svg>
        )}

        {active !== null && (
          <output
            className={styles.tooltip}
            style={{
              left: Math.min(Math.max(x(active), 52), width - 52),
              top: activePosition ? yOf(active) + 14 : MARGIN.top + plotHeight / 2,
            }}
          >
            <strong>{activePosition ?? "Not in the list"}</strong> {activeYear}
          </output>
        )}
      </div>

      <details className={styles.table}>
        <summary>Show all positions</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Position</th>
            </tr>
          </thead>
          <tbody>
            {YEARS.map((year) => (
              <tr key={year}>
                <th scope="row">{year}</th>
                <td>{positions[year] ?? "Not in the list"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
};
