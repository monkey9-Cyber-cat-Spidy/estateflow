import { cn } from "@/lib/utils";

/**
 * StackedBar — a single horizontal proportion bar + a swatch legend (mockup
 * rail viz: stock-health, invoice-aging, customer-mix as a bar). Each segment
 * carries a token colour class (e.g. "bg-success"); zero-value segments drop
 * from the bar but stay in the legend so the categories are always listed.
 */
export function StackedBar({
  segments,
  className,
}: {
  segments: {
    label: string;
    value: number;
    /** Optional formatted label (e.g. "£980") — sizing still uses `value`. */
    display?: string;
    className: string;
  }[];
  className?: string;
}) {
  const total = Math.max(
    1,
    segments.reduce((s, x) => s + x.value, 0),
  );
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex h-2.5 overflow-hidden rounded-pill bg-muted">
        {segments
          .filter((s) => s.value > 0)
          .map((s) => (
            <span
              key={s.label}
              className={cn("h-full", s.className)}
              style={{ width: `${(s.value / total) * 100}%` }}
            />
          ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {segments.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <span className={cn("size-2 rounded-full", s.className)} />
            {s.label}
            <span className="font-medium text-foreground tabular-nums">
              {s.display ?? s.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
