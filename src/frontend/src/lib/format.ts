/**
 * Ventra money + figure formatting.
 *
 * Canon: money is gold, figures are JetBrains Mono, key figures sit at weight
 * 500. Backends store cents (bigint); UI works in major units. Keep the unit
 * boundary explicit — pass `fromCents` when handing a raw backend value.
 */

export type FormattedMoney = { display: string; negative: boolean };

// The shop's Setup-chosen currency. Set ONCE at app boot from the canister's
// trade config (setAppCurrency); every Money/formatMoney call then renders in
// it without threading a prop through 7 pages. Falls back to GBP pre-setup.
let DEFAULT_CURRENCY = "GBP";
const DEFAULT_LOCALE = "en-GB";

/** Set the app-wide display currency (ISO-4217, e.g. "EUR"). */
export function setAppCurrency(code: string | undefined | null): void {
  if (code && /^[A-Z]{3}$/i.test(code)) DEFAULT_CURRENCY = code.toUpperCase();
}

/** The app-wide display currency (for pickers/labels). */
export function getAppCurrency(): string {
  return DEFAULT_CURRENCY;
}

function toMajor(amount: bigint | number, fromCents: boolean): number {
  const n = typeof amount === "bigint" ? Number(amount) : amount;
  return fromCents ? n / 100 : n;
}

/** Format an amount as a currency string (e.g. "£4,820.00"). */
export function formatMoney(
  amount: bigint | number,
  opts: {
    currency?: string;
    locale?: string;
    fromCents?: boolean;
    maximumFractionDigits?: number;
  } = {},
): FormattedMoney {
  const {
    currency = DEFAULT_CURRENCY,
    locale = DEFAULT_LOCALE,
    fromCents = false,
    maximumFractionDigits = 2,
  } = opts;
  const major = toMajor(amount, fromCents);
  const safe = /^[A-Z]{3}$/i.test(currency)
    ? currency.toUpperCase()
    : DEFAULT_CURRENCY;
  let display: string;
  try {
    display = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: safe,
      minimumFractionDigits: maximumFractionDigits === 0 ? 0 : 2,
      maximumFractionDigits,
    }).format(major);
  } catch {
    display = `${safe} ${major.toFixed(2)}`;
  }
  return { display, negative: major < 0 };
}

/** Format a percentage delta (e.g. "+18%", "−4%") for briefs. */
export function formatDelta(pct: number): string {
  const rounded = Math.round(pct);
  if (rounded === 0) return "flat";
  const sign = rounded > 0 ? "+" : "−";
  return `${sign}${Math.abs(rounded)}%`;
}

const DAY_MS = 86_400_000;
/** Normalise a timestamp to ms, tolerating ns (canister, ~1e18) or ms (local, ~1e12). */
export function toMs(ts: number): number {
  return ts > 1e15 ? ts / 1e6 : ts;
}
/** Whole days since `ts` (0 if unset). Use for "Quiet Nd" — one source of truth so the
 *  ns/ms conversion can't drift per call site. */
export function daysSince(ts: number): number {
  if (!ts) return 0;
  return Math.max(0, Math.floor((Date.now() - toMs(ts)) / DAY_MS));
}
/** Relative label: "—" (unset) · "today" · "Nd ago". */
export function daysAgoLabel(ts: number): string {
  if (!ts) return "—";
  const d = daysSince(ts);
  return d === 0 ? "today" : `${d}d ago`;
}

/** Compact relative age for table date columns: "—" (unset) · "now" · "4m" ·
 *  "1h" · "3d" · "2w". One home for the ns/ms guard (L2 spec, app-orders-l2). */
export function formatAge(ts: number): string {
  if (!ts) return "—";
  const mins = Math.floor((Date.now() - toMs(ts)) / 60_000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 14) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
}
