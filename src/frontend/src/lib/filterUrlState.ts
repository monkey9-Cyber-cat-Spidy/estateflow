import type { FilterState } from "@/components/listings/FilterBar";

/**
 * Serializes a FilterState into URLSearchParams.
 * Only writes params that differ from their default / empty state.
 * Amenities and propertyTypes are comma-separated multi-value strings.
 */
export function serializeFilters(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.listingType !== "all") {
    params.set("type", filters.listingType);
  }
  if (filters.priceMin !== "") params.set("minPrice", filters.priceMin);
  if (filters.priceMax !== "") params.set("maxPrice", filters.priceMax);
  if (filters.bedrooms !== "Any") params.set("beds", filters.bedrooms);
  if (filters.bathrooms !== "Any") params.set("baths", filters.bathrooms);
  if (filters.propertyTypes.length > 0) {
    params.set("propertyType", filters.propertyTypes.join(","));
  }
  if (filters.sqftMin !== "") params.set("sqftMin", filters.sqftMin);
  if (filters.sqftMax !== "") params.set("sqftMax", filters.sqftMax);
  if (filters.yearBuiltMin !== "")
    params.set("yearBuiltMin", filters.yearBuiltMin);
  if (filters.yearBuiltMax !== "")
    params.set("yearBuiltMax", filters.yearBuiltMax);
  if (filters.parking !== "Any") params.set("parking", filters.parking);
  if (filters.amenities.length > 0) {
    params.set("amenities", filters.amenities.join(","));
  }
  if (filters.hasHOA !== null) {
    params.set("HOA", filters.hasHOA ? "true" : "false");
  }
  if (filters.priceReduced) params.set("priceReduced", "true");
  if (filters.daysOnMarket !== "any") {
    params.set("daysOnMarket", filters.daysOnMarket);
  }
  if (filters.keywords !== "") params.set("keywords", filters.keywords);
  if (filters.schoolDistrict !== "") {
    params.set("schoolDistrict", filters.schoolDistrict);
  }
  if (filters.openHouseOnly) params.set("openHouseOnly", "true");

  return params;
}

/**
 * Deserializes URLSearchParams back into a partial FilterState.
 * Returns only the keys that are present in the URL — merge with defaults
 * in the caller.
 */
export function deserializeFilters(
  params: URLSearchParams,
): Partial<FilterState> {
  const result: Partial<FilterState> = {};

  const type = params.get("type");
  if (type === "sale" || type === "rent" || type === "all") {
    result.listingType = type;
  }

  const minPrice = params.get("minPrice");
  if (minPrice !== null) result.priceMin = minPrice;

  const maxPrice = params.get("maxPrice");
  if (maxPrice !== null) result.priceMax = maxPrice;

  const beds = params.get("beds");
  if (beds !== null) result.bedrooms = beds;

  const baths = params.get("baths");
  if (baths !== null) result.bathrooms = baths;

  const propertyType = params.get("propertyType");
  if (propertyType !== null) {
    result.propertyTypes = propertyType
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const sqftMin = params.get("sqftMin");
  if (sqftMin !== null) result.sqftMin = sqftMin;

  const sqftMax = params.get("sqftMax");
  if (sqftMax !== null) result.sqftMax = sqftMax;

  const yearBuiltMin = params.get("yearBuiltMin");
  if (yearBuiltMin !== null) {
    result.yearBuiltMin = String(Number.parseInt(yearBuiltMin, 10) || "");
  }

  const yearBuiltMax = params.get("yearBuiltMax");
  if (yearBuiltMax !== null) {
    result.yearBuiltMax = String(Number.parseInt(yearBuiltMax, 10) || "");
  }

  const parking = params.get("parking");
  if (parking !== null) result.parking = parking;

  const amenities = params.get("amenities");
  if (amenities !== null) {
    result.amenities = amenities
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const hoa = params.get("HOA");
  if (hoa === "true") result.hasHOA = true;
  else if (hoa === "false") result.hasHOA = false;

  const priceReduced = params.get("priceReduced");
  if (priceReduced === "true") result.priceReduced = true;

  const daysOnMarket = params.get("daysOnMarket");
  if (daysOnMarket !== null) {
    result.daysOnMarket = daysOnMarket;
  }

  const keywords = params.get("keywords");
  if (keywords !== null) result.keywords = keywords;

  const schoolDistrict = params.get("schoolDistrict");
  if (schoolDistrict !== null) result.schoolDistrict = schoolDistrict;

  const openHouseOnly = params.get("openHouseOnly");
  if (openHouseOnly === "true") result.openHouseOnly = true;

  return result;
}
