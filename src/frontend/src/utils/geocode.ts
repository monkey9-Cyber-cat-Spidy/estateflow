import type { DisplayListing } from "@/types/listing";

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  Austin: { lat: 30.2672, lng: -97.7431 },
  Boston: { lat: 42.3601, lng: -71.0589 },
  Chicago: { lat: 41.8781, lng: -87.6298 },
  "Los Angeles": { lat: 34.0522, lng: -118.2437 },
  Miami: { lat: 25.7617, lng: -80.1918 },
  "New York": { lat: 40.7128, lng: -74.006 },
  Phoenix: { lat: 33.4484, lng: -112.074 },
  Seattle: { lat: 47.6062, lng: -122.3321 },
  Denver: { lat: 39.7392, lng: -104.9903 },
  "San Francisco": { lat: 37.7749, lng: -122.4194 },
};

const DEFAULT = { lat: 39.5, lng: -98.35 };

export function getListingCoords(listing: DisplayListing): {
  lat: number;
  lng: number;
} {
  // Coordinates are stored as Int = degrees * 1_000_000
  // They may arrive as number or bigint depending on the adapter
  const rawLat = listing.lat;
  const rawLng = listing.lng;

  if (rawLat != null && rawLng != null) {
    const lat = Number(rawLat) / 1_000_000;
    const lng = Number(rawLng) / 1_000_000;
    // Valid: truthy after conversion, non-zero, and finite
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat !== 0 &&
      lng !== 0
    ) {
      return { lat, lng };
    }
  }

  // Fall back to city-center with ID-based offset
  const base = CITY_COORDS[listing.city] ?? DEFAULT;
  const idNum = Number.parseInt(listing.id.replace(/\D/g, ""), 10) || 0;
  const latOffset = (idNum % 100) * 0.001;
  const lngOffset = ((idNum * 7) % 100) * 0.001;
  return {
    lat: base.lat + latOffset,
    lng: base.lng + lngOffset,
  };
}
