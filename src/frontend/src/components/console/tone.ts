/**
 * Console status-tone grammar — one source of truth for what a colour MEANS.
 *
 * THE RULE (derived from the locked wayfinding board, not from the kit doc):
 *
 *   negative (red)  — a deadline or a decline. Nothing else.
 *   pending (amber) — in flight, or waiting on the agent.
 *   positive (green)— settled, agreed, done.
 *   accent (navy) — a steady category label, no urgency.
 *   neutral (grey)  — inert / archived.
 *
 * Why this is written down: the kit's own doc reads red as "bad/overdue", while
 * the board uses red for "act now" (it flags *New* listings red). Both are
 * defensible, but Waves 2-4 introduce genuinely urgent reds (an ageing offer,
 * an alert strip) and if each page picks its own reading, red inflates and the
 * board's hierarchy flattens. So: red is scarce, and it always means act.
 *
 * The one carried-over exception is the "New" listing flag, which the board
 * draws red. It survives because no other red competes on that frame — see
 * `listingFlag` below.
 */
import type { StatusTone } from "@/components/kit/StatusPill";

/** Red is reserved. Import this rather than writing "negative" inline, so the
 *  grep for urgent affordances finds every site. */
export const URGENT: StatusTone = "negative";

export type ToneLabel = { tone: StatusTone; label: string };

type ListingStatusKey = "active" | "pending" | "sold" | "rented" | "expired";

/**
 * Board flag pill (top-left of a listing photo), mapped from real listing state.
 *
 * NOTE the deliberate exception: `New` is red per the board. It reads as
 * "freshness worth acting on", not as an error, and it is the only red on the
 * Listings frame.
 */
export function listingFlag(
  status: string,
  isNew: boolean,
  isRent: boolean,
): ToneLabel {
  const s = status as ListingStatusKey;
  if (s === "active" && isNew) return { tone: URGENT, label: "New" };
  if (s === "active" && isRent) return { tone: "neutral", label: "To let" };
  if (s === "active") return { tone: "accent", label: "For sale" };
  if (s === "pending") return { tone: "pending", label: "Under offer" };
  if (s === "sold") return { tone: "positive", label: "Sold" };
  if (s === "rented") return { tone: "positive", label: "Let" };
  return { tone: "neutral", label: "Off market" };
}

/**
 * Offer state. `ageing` is true when the offer has sat unanswered past the
 * agency's own response target — a real elapsed-time fact, not an invented
 * expiry countdown (the backend has no offer expiry field).
 */
export function offerTone(status: string, ageing = false): ToneLabel {
  if (status === "pending" && ageing)
    return { tone: URGENT, label: "Needs a response" };
  if (status === "pending") return { tone: "pending", label: "Offer in" };
  if (status === "accepted") return { tone: "positive", label: "Accepted" };
  if (status === "rejected") return { tone: "neutral", label: "Declined" };
  if (status === "withdrawn") return { tone: "neutral", label: "Withdrawn" };
  return { tone: "neutral", label: status };
}

/** Viewing (tour request) state. Amber = the agent still owes a confirmation. */
export function viewingTone(status: string): ToneLabel {
  if (status === "confirmed") return { tone: "positive", label: "Confirmed" };
  if (status === "pending") return { tone: "pending", label: "To confirm" };
  if (status === "declined") return { tone: "neutral", label: "Declined" };
  return { tone: "neutral", label: status };
}
