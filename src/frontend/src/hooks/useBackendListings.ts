import { useActor } from "@/hooks/useActor";
import type { MockListing } from "@/types/listing";
import { useQuery } from "@tanstack/react-query";
import type { PropertyListing } from "../backend";
import { queryKeys } from "../lib/queryKeys";

// Rich, diverse Unsplash photo pools by property type
const PHOTO_POOLS: Record<string, string[]> = {
  house: [
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
    "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80",
    "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&q=80",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
    "https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=800&q=80",
    "https://images.unsplash.com/photo-1558036117-15d82a90b9b1?w=800&q=80",
    "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800&q=80",
    "https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=800&q=80",
    "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
  ],
  condo: [
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
    "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
  ],
  apartment: [
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80",
  ],
  townhouse: [
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    "https://images.unsplash.com/photo-1598228723793-52759bba239c?w=800&q=80",
    "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&q=80",
    "https://images.unsplash.com/photo-1576941089067-2de3c901e126?w=800&q=80",
    "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
  ],
  land: [
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80",
  ],
  commercial: [
    "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&q=80",
  ],
};

const INTERIOR_PHOTOS = [
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
  "https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&q=80",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800&q=80",
  "https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=800&q=80",
];

function getListingPhotos(id: string, propertyType: string): string[] {
  const typeKey = propertyType.toLowerCase();
  const pool = PHOTO_POOLS[typeKey] ?? PHOTO_POOLS.house;
  const idNum = Number(id) || 0;
  const primaryIdx = idNum % pool.length;
  const secondaryIdx = (idNum + 1) % pool.length;
  const interior1 = INTERIOR_PHOTOS[idNum % INTERIOR_PHOTOS.length];
  const interior2 = INTERIOR_PHOTOS[(idNum + 2) % INTERIOR_PHOTOS.length];
  return [
    pool[primaryIdx],
    pool[secondaryIdx] !== pool[primaryIdx]
      ? pool[secondaryIdx]
      : pool[(idNum + 2) % pool.length],
    interior1,
    interior2,
  ].filter((v, i, arr) => arr.indexOf(v) === i);
}

export function adaptBackendListing(bl: PropertyListing): MockListing {
  const nowMs = Date.now();
  const createdAtMs = Number(bl.createdAt) / 1_000_000;
  const daysOnMarket = Math.max(
    0,
    Math.floor((nowMs - createdAtMs) / (1000 * 60 * 60 * 24)),
  );

  const statusMap: Record<string, MockListing["status"]> = {
    active: "active",
    pending: "pending",
    sold: "sold",
    rented: "rented",
    off_market: "off_market",
  };

  const propertyType =
    typeof bl.propertyType === "string"
      ? bl.propertyType
      : ((bl.propertyType as any).__kind__ ?? "house");

  const hasRealPhotos =
    bl.photos.length > 0 &&
    bl.photos.some((p) => {
      try {
        const url = p.getDirectURL();
        return url?.startsWith("http");
      } catch {
        return false;
      }
    });

  const fallbackPhotos = getListingPhotos(bl.id.toString(), propertyType);

  const images = hasRealPhotos
    ? bl.photos.map((p) => p.getDirectURL())
    : fallbackPhotos;

  return {
    id: bl.id.toString(),
    title: bl.title,
    slug: bl.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, ""),
    listingType: bl.listingType as "sale" | "rent",
    propertyType: propertyType as MockListing["propertyType"],
    status: statusMap[bl.status] ?? "active",
    price: Number(bl.price),
    address: bl.address.street,
    city: bl.address.city,
    state: bl.address.state,
    zipCode: bl.address.zip,
    bedrooms: Number(bl.bedrooms),
    bathrooms: Number(bl.bathrooms),
    squareFeet: Number(bl.squareFeet),
    yearBuilt: bl.yearBuilt !== undefined ? Number(bl.yearBuilt) : 2020,
    parkingSpaces:
      bl.parkingSpaces !== undefined ? Number(bl.parkingSpaces) : 1,
    lotSize:
      bl.lotSizeSqft !== undefined ? Number(bl.lotSizeSqft) / 43560 : undefined,
    lotSizeSqft:
      bl.lotSizeSqft !== undefined ? Number(bl.lotSizeSqft) : undefined,
    hoaFee:
      bl.hoaFeeMonthly !== undefined ? Number(bl.hoaFeeMonthly) : undefined,
    mlsNumber: bl.mlsNumber,
    description: bl.description,
    features: bl.features,
    amenities: bl.amenities,
    sqft: Number(bl.squareFeet),
    photos: images,
    agentName: "",
    createdAt: createdAtMs,
    updatedAt: createdAtMs,
    imageUrl: images[0],
    images,
    videoUrl: bl.videoUrl,
    floorPlan: bl.floorPlan ? (bl.floorPlan as any).getDirectURL() : undefined,
    listedDate: new Date(createdAtMs).toISOString().split("T")[0],
    agentId: "",
    brokerageName: "",
    isNewListing: daysOnMarket <= 7,
    isVerified: bl.isVerified,
    hasPriceDrop: bl.previousPrice !== undefined && bl.previousPrice > bl.price,
    daysOnMarket,
    priceDropAmount:
      bl.previousPrice !== undefined && bl.previousPrice > bl.price
        ? Number(bl.previousPrice - bl.price)
        : undefined,
    listedByPrincipal: bl.listedBy?.toString() ?? "",
    lat: bl.lat !== undefined ? Number(bl.lat) : undefined,
    lng: bl.lng !== undefined ? Number(bl.lng) : undefined,
  };
}

export function useBackendListings() {
  const { actor, isFetching } = useActor();

  return useQuery<MockListing[]>({
    queryKey: queryKeys.listings.all(),
    queryFn: async () => {
      // B2/B3: Remove mockListings fallbacks — return [] when no data
      if (!actor) return [];
      try {
        const backendListings = await actor.getAllPropertyListings();
        if (backendListings.length === 0) return [];
        return backendListings.map(adaptBackendListing);
      } catch {
        return [];
      }
    },
    enabled: !isFetching,
    staleTime: 1000 * 60 * 2,
  });
}

export function useBackendListing(id: string | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<MockListing | null>({
    queryKey: queryKeys.listings.byId(id ?? ""),
    queryFn: async () => {
      if (!id) return null;
      // B2/B3: No actor → null (not mock fallback)
      if (!actor) return null;
      try {
        const bl = await actor.getPropertyListing(BigInt(id));
        // Sync recently viewed to backend (fire-and-forget; ignore errors)
        try {
          await actor.addRecentlyViewed(bl.id);
        } catch {
          // silently ignore — recently viewed is best-effort
        }
        return adaptBackendListing(bl);
      } catch {
        // For legacy mock IDs (lst-001 etc.), allow null — caller handles it
        return null;
      }
    },
    enabled: !!id && !isFetching,
    staleTime: 1000 * 60 * 2,
  });
}
