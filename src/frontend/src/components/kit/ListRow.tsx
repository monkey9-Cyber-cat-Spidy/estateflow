import { cn } from "@/lib/utils";

/**
 * ListRow — the canonical ROW primitive. A bare <Card> used as a row collapses
 * to a centered column (shadcn Card is flex-col); use ListRow for rows instead.
 * `leading` pins left (avatar/thumb); left content grows; `trailing` is pinned
 * right (figures, pills, actions).
 */
export function ListRow({
  children,
  leading,
  trailing,
  onClick,
  interactive,
  className,
}: {
  children: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  interactive?: boolean;
  className?: string;
}) {
  const clickable = interactive ?? Boolean(onClick);
  return (
    <div
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={cn(
        "flex items-center gap-3 rounded-control border border-border bg-card px-3.5 py-3 text-left",
        clickable &&
          "cursor-pointer transition-colors duration-fast hover:border-primary/30 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {leading != null && <div className="shrink-0">{leading}</div>}
      <div className="min-w-0 flex-1">{children}</div>
      {trailing != null && (
        <div className="flex shrink-0 items-center gap-3">{trailing}</div>
      )}
    </div>
  );
}
