import { cn } from "@/lib/utils";

/**
 * SparkLine — a compact area+line trend chart for the rail (mockup viz).
 *
 * Pure SVG, no deps. `values` are raw figures (e.g. daily collected revenue);
 * the line scales to the series max and the area fades to transparent. Colour
 * comes from the parent's `currentColor` — wrap in `text-money` for the gold
 * revenue line (canon), or any token colour for other series.
 */
export function SparkLine({
  values,
  className,
  strokeWidth = 2,
  title = "Trend",
}: {
  values: number[];
  className?: string;
  strokeWidth?: number;
  /** Accessible label for the chart (a11y). */
  title?: string;
}) {
  const W = 300;
  const H = 56;
  const PAD = 6;
  const max = Math.max(1, ...values);
  const n = values.length;
  const pts = values.map((v, i) => {
    const x = n > 1 ? (i / (n - 1)) * W : 0;
    const y = H - PAD - (v / max) * (H - PAD * 2);
    return [x, y] as const;
  });
  const line = pts
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const area = pts.length ? `${line} L${W} ${H} L0 ${H} Z` : "";
  // Unique per-instance so multiple sparklines don't share one gradient id.
  const gid = `spark-${n}-${Math.round(max)}`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("h-14 w-full text-money", className)}
      preserveAspectRatio="none"
      role="img"
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {area && <path d={area} fill={`url(#${gid})`} />}
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
