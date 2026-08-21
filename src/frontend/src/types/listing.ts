/**
 * Canonical listing types for EstateFlow.
 * DisplayListing is the single source of truth for listing data in the UI.
 */

/** Core listing status values */
export type ListingStatus =
  | "active"
  | "pending"
  | "sold"
  | "off_market"
  | "rented";

/** Core listing type */
export type ListingType = "sale" | "rent";

/** Property type */
export type PropertyType =
  | "house"
  | "condo"
  | "townhouse"
  | "apartment"
  | "land"
  | "commercial";

/**
 * The canonical listing type used throughout the UI.
 */
export interface DisplayListing {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  previousPrice?: number;
  bedrooms: number;
  bathrooms: number;
  /** Current canonical field name */
  sqft: number;
  /** @deprecated alias for sqft — kept for backward compat with existing components */
  squareFeet: number;
  lotSize?: number;
  /** @deprecated use lotSize */
  lotSizeSqft?: number;
  yearBuilt?: number;
  propertyType: PropertyType;
  listingType: ListingType;
  status: ListingStatus;
  description: string;
  /** Current canonical field: array of photo URLs */
  photos: string[];
  /** @deprecated first element of photos array */
  imageUrl?: string;
  /** @deprecated alias for photos */
  images?: string[];
  amenities: string[];
  /** Feature tags for the listing */
  features?: string[];
  agentId: string;
  agentName: string;
  brokerageName?: string;
  latitude?: number;
  longitude?: number;
  /** @deprecated use latitude */
  lat?: number;
  /** @deprecated use longitude */
  lng?: number;
  createdAt: number;
  updatedAt: number;
  priceHistory?: Array<{ price: number; date: string }>;
  openHouses?: Array<{ date: string; startTime: string; endTime: string }>;
  tags?: string[];
  hoa?: number;
  /** @deprecated use hoa */
  hoaFee?: number;
  parking?: string;
  /** Number of parking spaces */
  parkingSpaces?: number;
  garage?: number;
  mlsNumber?: string;
  videoUrl?: string;
  floorPlan?: string;
  slug?: string;
  /** Human-readable listed date */
  listedDate?: string;
  /** True if listed within last 7 days */
  isNewListing?: boolean;
  /** Days since listing was created */
  daysOnMarket?: number;
  /** Dollar amount of price drop */
  priceDropAmount?: number;
  /** True if price dropped */
  hasPriceDrop?: boolean;
  /** True if listing is verified */
  isVerified?: boolean;
  /** Principal string of the listing agent (adapter field) */
  listedByPrincipal?: string;
}

/** @deprecated Use DisplayListing instead. */
export type MockListing = DisplayListing;

/** Additional computed display fields — all are already part of DisplayListing */
export interface ListingUIExtras {
  /** First photo URL or placeholder */
  imageUrl: string;
  /** URL-safe slug derived from title and id */
  slug: string;
  /** Resolved agent display name */
  agentName: string;
  /** Resolved brokerage name */
  brokerageName: string;
  /** Human-readable listed date string */
  listedDate: string;
  /** True if listed within last 7 days */
  isNewListing: boolean;
  /** Days since listing was created */
  daysOnMarket: number;
  /** Dollar amount of price drop (0 if none) */
  priceDropAmount: number;
  /** True if price dropped since previous price */
  hasPriceDrop: boolean;
}

/** Format a price as a USD string with listing type context */
export function formatPrice(
  price: number,
  listingType: "sale" | "rent",
): string {
  if (listingType === "rent") {
    return `$${price.toLocaleString()}/mo`;
  }
  if (price >= 1_000_000)
    return `$${(price / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  return `$${price.toLocaleString()}`;
}
