import { cn } from "@/lib/utils";

/**
 * Donut — a compact ring chart with a centre figure + swatch legend (mockup
 * rail viz: customer-mix, order-status split). Each segment carries a `text-*`
 * token class; the ring stroke and the legend swatch both read it via
 * currentColor, so one colour drives both. Pure SVG, no deps.
 */
export function Donut({
  segments,
  centerValue,
  centerLabel,
  className,
}: {
  segments: { label: string; value: number; className: string }[];
  centerValue?: string;
  centerLabel?: string;
  className?: string;
}) {
  const total = Math.max(
    1,
    segments.reduce((s, x) => s + x.value, 0),
  );
  // Circumference normalised to 100 (r = 100 / 2π) so a segment's percentage IS
  // its dash length. Start at 12 o'clock (the -rotate-90 puts offset 0 there).
  const R = 15.915;
  let cursor = 0;
  return (
    <div className={cn("flex items-center gap-5", className)}>
      <div className="relative size-[120px] shrink-0">
        <svg viewBox="0 0 42 42" className="size-full -rotate-90">
          <title>Breakdown</title>
          <circle
            cx="21"
            cy="21"
            r={R}
            fill="none"
            stroke="currentColor"
            className="text-muted"
            strokeWidth="4.5"
          />
          {segments
            .filter((s) => s.value > 0)
            .map((s) => {
              const pct = (s.value / total) * 100;
              const el = (
                <circle
                  key={s.label}
                  cx="21"
                  cy="21"
                  r={R}
                  fill="none"
                  stroke="currentColor"
                  className={s.className}
                  strokeWidth="4.5"
                  strokeDasharray={`${pct} ${100 - pct}`}
                  strokeDashoffset={-cursor}
                  strokeLinecap="butt"
                />
              );
              cursor += pct;
              return el;
            })}
        </svg>
        {(centerValue || centerLabel) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {centerValue && (
              <span className="font-display font-semibold text-foreground text-lg tabular-nums">
                {centerValue}
              </span>
            )}
            {centerLabel && (
              <span className="text-[10px] text-muted-foreground">
                {centerLabel}
              </span>
            )}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center gap-2 text-sm">
            <span
              className={cn("size-2.5 rounded-full bg-current", s.className)}
            />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">
              {s.label}
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {s.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
