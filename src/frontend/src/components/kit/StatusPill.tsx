import { cn } from "@/lib/utils";

/**
 * StatusPill — the suite-wide status grammar (canon §3A).
 *   green / amber / red = status (Paid/Pending/Overdue · On track/At risk/Stalled).
 *   The "new / info / neutral-active" pill takes the APP ACCENT.
 *
 * Pass a semantic `tone`; the label is free text so each app names its own states.
 */
export type StatusTone =
  | "positive"
  | "pending"
  | "negative"
  | "accent"
  | "neutral";

const TONE: Record<StatusTone, string> = {
  positive: "bg-success/12 text-success-deep border-success/25",
  pending: "bg-warning/15 text-warning-foreground border-warning/35",
  negative: "bg-destructive/12 text-destructive-deep border-destructive/25",
  accent: "bg-accent-tint text-accent-deep border-primary/20",
  neutral: "bg-muted text-muted-foreground border-border",
};

export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-medium leading-none",
        TONE[tone],
        className,
      )}
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-current opacity-70"
        aria-hidden
      />
      {children}
    </span>
  );
}
