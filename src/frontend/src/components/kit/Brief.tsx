import {
  SmartActionChips,
  type SmartChip,
} from "@/components/kit/SmartActionChips";
import { cn } from "@/lib/utils";
import { CheckCircle2, TrendingUp, TriangleAlert } from "lucide-react";

/**
 * Brief — the advisory verdict band that opens a home (canon §3A).
 *
 * Leads with the number, states the facts, flags what needs attention.
 * Analytical and confident — NOT a chatbot, NOT first-person cheerleading,
 * NOT editorial serif (sans only). Money in gold, key figures at weight 500.
 * e.g. "£3,240 overdue across 3 accounts — chase to get paid."
 *
 * SHAPE = the locked mockup's slim horizontal verdict bar (owner 2026-07-13:
 * "these cards are massive"). A tone-tile icon · a text column (headline 15–16px
 * + a 13px sub) · the action(s) on the RIGHT — one compact row, ~18px padding,
 * NOT a tall vertical stack. Collapses to stacked on mobile. White card + a
 * coloured left edge (red at-risk / green healthy / slate neutral).
 */
const TONE_ICON = {
  urgent: TriangleAlert,
  warning: TriangleAlert,
  healthy: CheckCircle2,
  neutral: TrendingUp,
} as const;

export function Brief({
  lead,
  attention,
  chips,
  tone = "neutral",
  className,
}: {
  lead: React.ReactNode;
  attention?: React.ReactNode;
  chips?: SmartChip[];
  tone?: "urgent" | "warning" | "healthy" | "neutral";
  className?: string;
}) {
  const Icon = TONE_ICON[tone];
  return (
    <section
      aria-label="Brief"
      className={cn(
        // Edge is an inset bar (below), NOT border-l-4 — a thick left border
        // curls around the rounded corner and smears over the shadow.
        "relative flex flex-col gap-3 overflow-hidden rounded-card border border-border bg-card px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:gap-4",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-2.5 left-0 w-[3px] rounded-full",
          tone === "urgent" && "bg-destructive-deep",
          tone === "warning" && "bg-warning",
          tone === "healthy" && "bg-success",
          tone === "neutral" && "bg-primary/60",
        )}
      />
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          tone === "urgent" && "bg-destructive-deep/10 text-destructive-deep",
          tone === "warning" && "bg-warning/10 text-warning",
          tone === "healthy" && "bg-success/10 text-success",
          tone === "neutral" && "bg-primary/10 text-primary",
        )}
        aria-hidden
      >
        <Icon className="size-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-body text-[15px] font-medium leading-snug text-foreground sm:text-base">
          {lead}
        </p>
        {attention && (
          <p className="mt-0.5 font-body text-[13px] leading-snug text-muted-foreground">
            <span className="font-medium text-accent-deep">
              Needs attention
            </span>
            {" — "}
            {attention}
          </p>
        )}
      </div>
      {chips && chips.length > 0 && (
        <SmartActionChips chips={chips} className="shrink-0" />
      )}
    </section>
  );
}
