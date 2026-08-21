/**
 * Console money primitives.
 *
 * The board renders property prices as whole gold units ("$685,000") — never
 * with decimals. `Price` is the one component every console surface uses for
 * that, so no page has to remember to pass `maximumFractionDigits`.
 *
 * Wave 1 carried a local copy of this inside AgentListingsPage; it lives here
 * now so Waves 2-7 share it rather than each cloning the workaround.
 */
import { Money } from "@/components/kit/Money";
import { getAppCurrency } from "@/lib/format";

/** Board price style: gold mono figure, no decimals ("$685,000"). */
export function Price({
  amount,
  tone = "gold",
  className,
}: {
  amount: bigint | number;
  /** `plain` for figures that are not a live asking price (sold/withdrawn). */
  tone?: "gold" | "plain";
  className?: string;
}) {
  return (
    <Money
      amount={amount}
      maximumFractionDigits={0}
      tone={tone}
      weight="semibold"
      className={className}
    />
  );
}

/**
 * Compact money for header crumbs and column totals ("$11.4m", "$685k").
 *
 * Currency-aware via the app currency rather than a hardcoded "$", so this
 * stays correct if the agency currency is ever configured away from USD.
 */
export function compactMoney(n: number): string {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: getAppCurrency(),
      notation: "compact",
      maximumFractionDigits: n >= 1_000_000 ? 1 : 0,
    }).format(n);
  } catch {
    return `${Math.round(n)}`;
  }
}
