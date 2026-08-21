import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Money — a currency figure rendered to canon: JetBrains Mono, tabular,
 * gold (`text-money`, the legible dark-gold) when it represents money/attention.
 * Use `tone="plain"` for incidental amounts that shouldn't pull the eye.
 */
export function Money({
  amount,
  currency,
  fromCents,
  maximumFractionDigits,
  tone = "gold",
  weight = "medium",
  className,
}: {
  amount: bigint | number;
  currency?: string;
  fromCents?: boolean;
  /** Pass 0 for whole-unit figures (property prices). formatMoney supports this;
   *  this component used to drop it, which forced a local re-implementation. */
  maximumFractionDigits?: number;
  tone?: "gold" | "plain";
  weight?: "normal" | "medium" | "semibold";
  className?: string;
}) {
  const { display } = formatMoney(amount, {
    currency,
    fromCents,
    maximumFractionDigits,
  });
  return (
    <span
      className={cn(
        "font-mono tabular-nums tracking-tight",
        tone === "gold" ? "text-money" : "text-foreground",
        weight === "medium" && "font-medium",
        weight === "semibold" && "font-semibold",
        className,
      )}
    >
      {display}
    </span>
  );
}
