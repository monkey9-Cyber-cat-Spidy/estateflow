import { cn } from "@/lib/utils";
import { type LucideIcon, Zap } from "lucide-react";

/**
 * SmartActionChips — the suite-wide chip row on every home (canon §3A).
 * 2–3 chips: e.g. "Fulfil 3 orders", "Revenue breakdown", "Chase overdue".
 *
 * These chips fire rule-based reads/actions wired to the computed engine
 * (overdue-by-money / low-stock / stalled-deal). `kind="action"` chips do a
 * thing; `kind="ask"` chips open the Smart Search palette (a search prefill /
 * jump), not an AI prompt.
 *
 * Handler is `onSelect` (not `onClick`) to match `SmartAsk` in the command
 * palette — one verb for "a smart action fired" across chips and the palette.
 */
export type SmartChip = {
  label: string;
  icon?: LucideIcon;
  kind?: "action" | "ask";
  onSelect: () => void;
};

export function SmartActionChips({
  chips,
  className,
}: { chips: SmartChip[]; className?: string }) {
  if (chips.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {chips.map((chip, i) => {
        const Icon = chip.icon ?? (chip.kind === "ask" ? Zap : undefined);
        const ask = chip.kind === "ask";
        return (
          <button
            key={`${chip.label}-${i}`}
            type="button"
            onClick={chip.onSelect}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-sm font-medium transition-colors duration-fast",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              ask
                ? "border-primary/25 bg-accent-tint text-accent-deep hover:bg-primary/10"
                : "border-border bg-card text-foreground hover:border-primary/30 hover:bg-accent",
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5" aria-hidden />}
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
