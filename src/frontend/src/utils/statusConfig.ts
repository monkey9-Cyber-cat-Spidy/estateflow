/**
 * Centralized status configuration for offer, tour request, and listing statuses.
 */

export type OfferStatusKey = "pending" | "accepted" | "rejected" | "withdrawn";
export type TourStatusKey = "pending" | "confirmed" | "declined";

export const OFFER_STATUS_CONFIG: Record<
  OfferStatusKey,
  { label: string; badgeClass: string }
> = {
  pending: { label: "Pending", badgeClass: "badge-pending" },
  accepted: { label: "Accepted", badgeClass: "badge-success" },
  rejected: { label: "Rejected", badgeClass: "badge-error" },
  withdrawn: { label: "Withdrawn", badgeClass: "badge-warning" },
};

export const TOUR_STATUS_CONFIG: Record<
  TourStatusKey,
  { label: string; badgeClass: string }
> = {
  pending: { label: "Pending", badgeClass: "badge-pending" },
  confirmed: { label: "Confirmed", badgeClass: "badge-success" },
  declined: { label: "Declined", badgeClass: "badge-error" },
};

export type ListingStatusKey =
  | "active"
  | "pending"
  | "sold"
  | "rented"
  | "off_market";

export const LISTING_STATUS_CONFIG: Record<
  ListingStatusKey,
  { label: string; saleClass: string; rentClass: string }
> = {
  active: {
    label: "For Sale",
    saleClass: "badge-overlay-active",
    rentClass: "badge-overlay-rent",
  },
  pending: {
    label: "Under Contract",
    saleClass: "badge-overlay-pending",
    rentClass: "badge-overlay-pending",
  },
  sold: {
    label: "Sold",
    saleClass: "badge-overlay-sold",
    rentClass: "badge-overlay-sold",
  },
  rented: {
    label: "Rented",
    saleClass: "badge-overlay-rented",
    rentClass: "badge-overlay-rented",
  },
  off_market: {
    label: "Off Market",
    saleClass: "badge-overlay-muted",
    rentClass: "badge-overlay-muted",
  },
};
