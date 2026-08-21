import type { FilterState } from "@/components/listings/FilterBar";

/**
 * Returns true when any filter deviates from the default "show everything" state.
 */
export function isFiltersActive(filters: FilterState): boolean {
  return (
    filters.listingType !== "all" ||
    filters.propertyTypes.length > 0 ||
    filters.priceMin !== "" ||
    filters.priceMax !== "" ||
    filters.bedrooms !== "Any" ||
    filters.bathrooms !== "Any" ||
    filters.sqftMin !== "" ||
    filters.sqftMax !== "" ||
    filters.yearBuiltMin !== "" ||
    filters.yearBuiltMax !== "" ||
    filters.parking !== "Any" ||
    filters.keywords !== "" ||
    filters.amenities.length > 0 ||
    filters.hasHOA !== null ||
    filters.priceReduced ||
    filters.daysOnMarket !== "any" ||
    filters.schoolDistrict !== "" ||
    filters.openHouseOnly
  );
}
