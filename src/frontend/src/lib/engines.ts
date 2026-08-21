/**
 * Engine mirror + flag presentation (VENTRA.md §5b).
 *
 * The judging happens in the canister (getWatchdogFlags — deterministic query,
 * structured facts). This module holds:
 *  1. a 1:1 TS mirror of the WATCH thresholds so vitest can LOCK the contract
 *     (change a threshold in main.mo without changing it here and the tests
 *     shout), and
 *  2. the pure presenter that turns a flag into a queue row — composition is
 *     a template; no numeral originates here, every figure comes off the flag.
 */

import { variantKey } from "./agency";

// ── Structured facts, as the canister returns them ──────────────────────────

export interface ListingStaleFacts {
  propertyId: bigint;
  title: string;
  daysOnMarket: bigint;
  segmentMedianDays: bigint;
  segmentSize: bigint;
  city: string;
  listingType: unknown; // candid variant
}

export interface ViewingsNoOfferFacts {
  propertyId: bigint;
  title: string;
  confirmedViewings: bigint;
  daysOnMarket: bigint;
  price: bigint;
}

export type EstateFlag =
  | { kind: "listingStale"; facts: ListingStaleFacts }
  | { kind: "viewingsNoOffer"; facts: ViewingsNoOfferFacts };

export interface WatchdogResult {
  flags: EstateFlag[];
  listingsEvaluated: number;
  listingsAbstained: number;
}

/** Candid flag variant ({ listingStale: {...} }) → tagged union. */
export function normalizeFlag(raw: unknown): EstateFlag | null {
  if (!raw || typeof raw !== "object") return null;
  const kind = variantKey(raw);
  const facts = (raw as Record<string, unknown>)[kind];
  if (kind === "listingStale")
    return { kind, facts: facts as ListingStaleFacts };
  if (kind === "viewingsNoOffer")
    return { kind, facts: facts as ViewingsNoOfferFacts };
  return null;
}

export function normalizeWatchdogResult(raw: {
  flags: unknown[];
  listingsEvaluated: bigint;
  listingsAbstained: bigint;
}): WatchdogResult {
  return {
    flags: raw.flags
      .map(normalizeFlag)
      .filter((f): f is EstateFlag => f !== null),
    listingsEvaluated: Number(raw.listingsEvaluated),
    listingsAbstained: Number(raw.listingsAbstained),
  };
}

// ── Threshold mirror (MUST match main.mo getWatchdogFlags exactly) ──────────

/** THRESHOLD-RATIONALE mirror: below 3 comparables a median is an anecdote. */
export const SEGMENT_FLOOR = 3;
/** THRESHOLD-RATIONALE mirror: 14-day floor keeps fresh listings quiet. */
export const DOM_FLOOR_DAYS = 14;
/** THRESHOLD-RATIONALE mirror: 2x the segment's own median marks an outlier. */
export const STALE_MEDIAN_MULTIPLE = 2;
/** THRESHOLD-RATIONALE mirror: 3 confirmed viewings + 0 offers = pricing question. */
export const VIEWINGS_FLOOR = 3;

export interface MirrorListing {
  id: number;
  title: string;
  city: string;
  listingType: "sale" | "rent";
  status: string; // "active" | ...
  daysOnMarket: number;
  price: number;
  confirmedViewings: number;
  offerCount: number;
}

export function medianOf(xs: number[]): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m] : Math.floor((s[m - 1] + s[m]) / 2);
}

export interface MirrorFlag {
  kind: "listingStale" | "viewingsNoOffer";
  propertyId: number;
}

/** 1:1 mirror of the canister engine over plain fixtures (tests only). */
export function computeWatchdogFlags(listings: MirrorListing[]): {
  flags: MirrorFlag[];
  listingsEvaluated: number;
  listingsAbstained: number;
} {
  const flags: MirrorFlag[] = [];
  let evaluated = 0;
  let abstained = 0;
  for (const l of listings) {
    if (l.status !== "active") continue;
    evaluated += 1;
    const segment = listings.filter(
      (o) =>
        o.id !== l.id &&
        o.status === "active" &&
        o.city === l.city &&
        o.listingType === l.listingType,
    );
    if (segment.length < SEGMENT_FLOOR) {
      abstained += 1;
    } else {
      const median = medianOf(segment.map((o) => o.daysOnMarket));
      if (
        l.daysOnMarket >= DOM_FLOOR_DAYS &&
        l.daysOnMarket > median * STALE_MEDIAN_MULTIPLE
      ) {
        flags.push({ kind: "listingStale", propertyId: l.id });
      }
    }
    if (
      l.confirmedViewings >= VIEWINGS_FLOOR &&
      l.offerCount === 0 &&
      l.daysOnMarket >= DOM_FLOOR_DAYS
    ) {
      flags.push({ kind: "viewingsNoOffer", propertyId: l.id });
    }
  }
  return { flags, listingsEvaluated: evaluated, listingsAbstained: abstained };
}

// ── Presentation (pure template — verb-first, facts only) ───────────────────

/** Attention budget: at most 3 flags render per surface. */
export const FLAG_SURFACE_CAP = 3;

export interface FlagRow {
  /** Stable identity for durable dismissal. */
  key: string;
  verb: string;
  title: string;
  detail: string;
  propertyId: number;
}

export function flagToRow(flag: EstateFlag): FlagRow {
  if (flag.kind === "listingStale") {
    const f = flag.facts;
    return {
      key: `listingStale:${f.propertyId}`,
      verb: "Refresh",
      title: f.title,
      // Show the working: the numbers that fired the flag, beside each other.
      detail: `${f.daysOnMarket} days on market vs ${f.segmentMedianDays} median across ${f.segmentSize} comparable ${f.city} listings`,
      propertyId: Number(f.propertyId),
    };
  }
  const f = flag.facts;
  return {
    key: `viewingsNoOffer:${f.propertyId}`,
    verb: "Review pricing",
    title: f.title,
    // A question, never a verdict.
    detail: `${f.confirmedViewings} confirmed viewings, no offer in ${f.daysOnMarket} days — is the price right?`,
    propertyId: Number(f.propertyId),
  };
}
