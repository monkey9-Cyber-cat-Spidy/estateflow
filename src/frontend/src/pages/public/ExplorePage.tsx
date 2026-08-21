import FilterBar from "@/components/listings/FilterBar";
import type { FilterState } from "@/components/listings/FilterBar";
import ListingCard from "@/components/listings/ListingCard";
import SearchBar from "@/components/listings/SearchBar";
import ListingsMap from "@/components/map/ListingsMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

import { useCompare } from "@/context/CompareContext";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { useBackendListings } from "@/hooks/useBackendListings";
import { useDebounce } from "@/hooks/useDebounce";
import { deserializeFilters, serializeFilters } from "@/lib/filterUrlState";
import { cn } from "@/lib/utils";
import { isFiltersActive } from "@/utils/filterUtils";
import { Link, useSearch } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart2,
  Bookmark,
  BookmarkCheck,
  LayoutGrid,
  MapIcon,
  MapPin,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

const PAGE_SIZE = 9;

const defaultFilters: FilterState = {
  listingType: "all",
  propertyTypes: [],
  priceMin: "",
  priceMax: "",
  bedrooms: "Any",
  bathrooms: "Any",
  sqftMin: "",
  sqftMax: "",
  yearBuiltMin: "",
  yearBuiltMax: "",
  parking: "Any",
  keywords: "",
  amenities: [],
  hasHOA: null,
  priceReduced: false,
  daysOnMarket: "any",
  schoolDistrict: "",
  openHouseOnly: false,
};

/** Returns a human-readable list of the currently-active filter labels */
function activeFilterLabels(filters: FilterState): string[] {
  const labels: string[] = [];
  if (filters.listingType !== "all")
    labels.push(filters.listingType === "sale" ? "For Sale" : "For Rent");
  if (filters.propertyTypes.length > 0)
    labels.push(filters.propertyTypes.join(", "));
  if (filters.priceMin !== "" && filters.priceMax !== "")
    labels.push(
      `Price ${Number(filters.priceMin).toLocaleString()}–${Number(filters.priceMax).toLocaleString()}`,
    );
  else if (filters.priceMin !== "")
    labels.push(`Price from ${Number(filters.priceMin).toLocaleString()}`);
  else if (filters.priceMax !== "")
    labels.push(`Price up to ${Number(filters.priceMax).toLocaleString()}`);
  if (filters.bedrooms !== "Any") labels.push(`Beds ${filters.bedrooms}`);
  if (filters.bathrooms !== "Any") labels.push(`Baths ${filters.bathrooms}`);
  if (filters.sqftMin !== "" || filters.sqftMax !== "") labels.push("Size");
  if (filters.yearBuiltMin !== "" || filters.yearBuiltMax !== "")
    labels.push("Year built");
  if (filters.parking !== "Any") labels.push(`Parking ${filters.parking}`);
  if (filters.keywords !== "") labels.push(`"${filters.keywords}"`);
  if (filters.amenities.length > 0) labels.push(...filters.amenities);
  if (filters.hasHOA === true) labels.push("HOA");
  if (filters.hasHOA === false) labels.push("No HOA");
  if (filters.priceReduced) labels.push("Price reduced");
  if (filters.daysOnMarket !== "any")
    labels.push(`Listed within ${filters.daysOnMarket} days`);
  if (filters.schoolDistrict !== "") labels.push(filters.schoolDistrict);
  if (filters.openHouseOnly) labels.push("Open House");
  return labels;
}

/** Returns true when prefers-reduced-motion is active */
function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function ListingSkeletons() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {["a", "b", "c", "d", "e", "f", "g", "h", "i"].map((k) => (
        <div
          key={k}
          className="rounded-xl overflow-hidden border border-border/40 bg-card shadow-sm"
        >
          <Skeleton className="aspect-[3/2] w-full rounded-none" />
          <div className="p-4 space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-3 pt-1">
              <Skeleton className="h-4 w-10" />
              <Skeleton className="h-4 w-10" />
              <Skeleton className="h-4 w-14" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ExplorePage() {
  const search = useSearch({ strict: false }) as { type?: string };

  const { data: listings = [], isLoading } = useBackendListings();
  const { actor } = useActor();
  const { principal, isAuthenticated } = useAuth();

  // Initialize filter state from URL on first render
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...defaultFilters,
    ...deserializeFilters(new URLSearchParams(window.location.search)),
  }));

  const [sort, setSort] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [showRecentlySold, setShowRecentlySold] = useState(false);
  const [listingIdsWithOpenHouses, setListingIdsWithOpenHouses] = useState<
    Set<string>
  >(new Set());
  const [polygonFilterIds, setPolygonFilterIds] = useState<string[] | null>(
    null,
  );
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [saveSearchName, setSaveSearchName] = useState("");

  // ---------------------------------------------------------------------------
  // Debounced values for text/range inputs (300ms)
  // ---------------------------------------------------------------------------
  const debouncedKeywords = useDebounce(filters.keywords, 300);
  const debouncedSchoolDistrict = useDebounce(filters.schoolDistrict, 300);
  const debouncedPriceMin = useDebounce(filters.priceMin, 300);
  const debouncedPriceMax = useDebounce(filters.priceMax, 300);
  const debouncedSqftMin = useDebounce(filters.sqftMin, 300);
  const debouncedSqftMax = useDebounce(filters.sqftMax, 300);
  const debouncedYearBuiltMin = useDebounce(filters.yearBuiltMin, 300);
  const debouncedYearBuiltMax = useDebounce(filters.yearBuiltMax, 300);

  // True while any text/range raw value hasn't settled yet
  const isTransitioning =
    filters.keywords !== debouncedKeywords ||
    filters.schoolDistrict !== debouncedSchoolDistrict ||
    filters.priceMin !== debouncedPriceMin ||
    filters.priceMax !== debouncedPriceMax ||
    filters.sqftMin !== debouncedSqftMin ||
    filters.sqftMax !== debouncedSqftMax ||
    filters.yearBuiltMin !== debouncedYearBuiltMin ||
    filters.yearBuiltMax !== debouncedYearBuiltMax;

  // Effective filters: toggle fields are live; text/range fields use debounced values
  const effectiveFilters = useMemo<FilterState>(
    () => ({
      ...filters,
      keywords: debouncedKeywords,
      schoolDistrict: debouncedSchoolDistrict,
      priceMin: debouncedPriceMin,
      priceMax: debouncedPriceMax,
      sqftMin: debouncedSqftMin,
      sqftMax: debouncedSqftMax,
      yearBuiltMin: debouncedYearBuiltMin,
      yearBuiltMax: debouncedYearBuiltMax,
    }),
    [
      filters,
      debouncedKeywords,
      debouncedSchoolDistrict,
      debouncedPriceMin,
      debouncedPriceMax,
      debouncedSqftMin,
      debouncedSqftMax,
      debouncedYearBuiltMin,
      debouncedYearBuiltMax,
    ],
  );

  // ---------------------------------------------------------------------------
  // URL sync — replace history entry whenever effective filters change
  // Skip the very first run (filters were just *read* from the URL)
  // ---------------------------------------------------------------------------
  const isMounted = useRef(false);
  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    const params = serializeFilters(effectiveFilters);
    const qs = params.toString();
    const newUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    window.history.replaceState(null, "", newUrl);
  }, [effectiveFilters]);

  // Respond when ?type param changes externally (e.g. nav link)
  const prevUrlType = useRef(search.type);
  useEffect(() => {
    if (search.type === prevUrlType.current) return;
    prevUrlType.current = search.type;
    const listingType =
      search.type === "sale" || search.type === "rent" ? search.type : "all";
    setFilters((prev) => ({ ...prev, listingType }));
    setPage(1);
  }, [search.type]);

  useEffect(() => {
    if (!filters.openHouseOnly || !actor) return;
    const listingsToCheck = listings.slice(0, 100);
    Promise.allSettled(
      listingsToCheck.map(async (l) => {
        const events = await actor.getOpenHouseEventsForProperty(BigInt(l.id));
        return {
          id: l.id,
          hasOpenHouse: Array.isArray(events) && events.length > 0,
        };
      }),
    ).then((results) => {
      const ids = new Set<string>();
      for (const r of results) {
        if (r.status === "fulfilled" && r.value.hasOpenHouse) {
          ids.add(r.value.id);
        }
      }
      setListingIdsWithOpenHouses(ids);
    });
  }, [filters.openHouseOnly, actor, listings]);

  const handleSetFilters = (f: FilterState) => {
    setFilters(f);
    setPage(1);
    setShowSaveInput(false);
    setSaveSearchName("");
  };

  const handleClearAllFilters = () => {
    setFilters(defaultFilters);
    setPage(1);
    setShowSaveInput(false);
    setSaveSearchName("");
    // Clear URL immediately without waiting for debounce
    window.history.replaceState(null, "", window.location.pathname);
  };
  const handleSetSort = (s: string) => {
    setSort(s);
    setPage(1);
  };
  const handleSearch = (q: string) => {
    setSearchQuery(q);
    setPage(1);
  };

  const handlePolygonFilter = (ids: string[] | null) => {
    setPolygonFilterIds(ids);
    setPage(1);
  };

  const handleSaveSearch = async () => {
    if (!saveSearchName.trim()) return;
    if (!isAuthenticated || !principal) {
      toast.info("Sign in to save searches");
      setShowSaveInput(false);
      setSaveSearchName("");
      return;
    }
    try {
      if (actor) {
        const savedSearch = await actor.saveSearch({
          id: 0n,
          userId: principal,
          searchName: saveSearchName.trim(),
          emailAlertsEnabled: false,
          createdAt: BigInt(Date.now()) * 1_000_000n,
          criteria: {
            listingType:
              filters.listingType !== "all"
                ? (filters.listingType as any)
                : undefined,
            bedrooms:
              filters.bedrooms !== "Any"
                ? BigInt(Number.parseInt(filters.bedrooms, 10))
                : undefined,
            bathrooms:
              filters.bathrooms !== "Any"
                ? BigInt(Number.parseInt(filters.bathrooms, 10))
                : undefined,
            propertyType:
              filters.propertyTypes.length === 1
                ? (filters.propertyTypes[0] as any)
                : undefined,
            locations: searchQuery.trim() ? [searchQuery.trim()] : undefined,
            priceRange:
              filters.priceMin || filters.priceMax
                ? [
                    BigInt(Number(filters.priceMin) || 0),
                    BigInt(Number(filters.priceMax) || 99_999_999),
                  ]
                : undefined,
          },
        });
        // Save advanced criteria if any are set
        try {
          const adv: Record<string, unknown> = {};
          if (filters.openHouseOnly) adv.openHouseOnly = true;
          if (filters.yearBuiltMin)
            adv.minYearBuilt = BigInt(filters.yearBuiltMin);
          if (filters.yearBuiltMax)
            adv.maxYearBuilt = BigInt(filters.yearBuiltMax);
          if (filters.parking && filters.parking !== "Any")
            adv.minParkingSpaces = BigInt(Number.parseInt(filters.parking, 10));
          if (filters.amenities && filters.amenities.length > 0)
            adv.amenities = filters.amenities;
          if (filters.hasHOA) adv.maxHoaFee = 0n;
          if (filters.schoolDistrict)
            adv.schoolDistrict = filters.schoolDistrict;
          if (filters.daysOnMarket && filters.daysOnMarket !== "any")
            adv.maxDaysOnMarket = BigInt(
              Number.parseInt(filters.daysOnMarket, 10),
            );
          if (filters.priceReduced) adv.priceReduced = true;
          if (Object.keys(adv).length > 0 && savedSearch != null) {
            const searchId =
              typeof savedSearch === "bigint"
                ? savedSearch
                : BigInt(savedSearch as number);
            await actor.saveAdvancedCriteria(searchId, adv as any);
          }
        } catch {
          // Advanced criteria save is best-effort; basic save already succeeded
        }
      }
      toast.success("Search saved to your dashboard", {
        description: `"${saveSearchName.trim()}" added to Saved Searches.`,
      });
    } catch {
      toast.error("Failed to save search. Please try again.");
    }
    setShowSaveInput(false);
    setSaveSearchName("");
  };

  const filteredResults = useMemo(() => {
    let results = [...listings];
    const f = effectiveFilters;

    if (f.listingType !== "all") {
      results = results.filter((l) => l.listingType === f.listingType);
    }
    if (f.propertyTypes.length > 0) {
      results = results.filter((l) => f.propertyTypes.includes(l.propertyType));
    }
    if (f.priceMin !== "") {
      const min = Number(f.priceMin);
      if (!Number.isNaN(min)) results = results.filter((l) => l.price >= min);
    }
    if (f.priceMax !== "") {
      const max = Number(f.priceMax);
      if (!Number.isNaN(max)) results = results.filter((l) => l.price <= max);
    }
    if (f.bedrooms !== "Any") {
      const min = Number.parseInt(f.bedrooms, 10);
      if (!Number.isNaN(min))
        results = results.filter((l) => l.bedrooms >= min);
    }
    if (f.bathrooms !== "Any") {
      const min = Number.parseInt(f.bathrooms, 10);
      if (!Number.isNaN(min))
        results = results.filter((l) => l.bathrooms >= min);
    }
    if (f.sqftMin !== "") {
      const min = Number(f.sqftMin);
      if (!Number.isNaN(min))
        results = results.filter((l) => l.squareFeet >= min);
    }
    if (f.sqftMax !== "") {
      const max = Number(f.sqftMax);
      if (!Number.isNaN(max))
        results = results.filter((l) => l.squareFeet <= max);
    }
    if (f.yearBuiltMin !== "") {
      const min = Number(f.yearBuiltMin);
      if (!Number.isNaN(min))
        results = results.filter((l) => (l.yearBuilt ?? 0) >= min);
    }
    if (f.yearBuiltMax !== "") {
      const max = Number(f.yearBuiltMax);
      if (!Number.isNaN(max))
        results = results.filter((l) => (l.yearBuilt ?? 0) <= max);
    }
    if (f.parking !== "Any") {
      const min = Number.parseInt(f.parking, 10);
      if (!Number.isNaN(min))
        results = results.filter((l) => (l.parkingSpaces ?? 0) >= min);
    }
    if (f.keywords !== "") {
      const kw = f.keywords.toLowerCase();
      results = results.filter(
        (l) =>
          l.description.toLowerCase().includes(kw) ||
          (l.features ?? []).some((feat) => feat.toLowerCase().includes(kw)) ||
          l.amenities.some((a) => a.toLowerCase().includes(kw)),
      );
    }
    if (f.amenities.length > 0) {
      results = results.filter((l) =>
        f.amenities.every((req) => {
          const reqNorm = req.replace("_", " ").toLowerCase();
          return (
            l.amenities.some((a) => a.toLowerCase().includes(reqNorm)) ||
            (l.features ?? []).some((feat) =>
              feat.toLowerCase().includes(reqNorm),
            )
          );
        }),
      );
    }
    if (f.hasHOA !== null) {
      if (f.hasHOA) {
        results = results.filter((l) => l.hoaFee !== undefined && l.hoaFee > 0);
      } else {
        results = results.filter(
          (l) => l.hoaFee === undefined || l.hoaFee === 0,
        );
      }
    }
    if (f.priceReduced) {
      results = results.filter((l) => l.hasPriceDrop);
    }
    if (f.daysOnMarket !== "any") {
      const maxDays = Number.parseInt(f.daysOnMarket, 10);
      if (!Number.isNaN(maxDays))
        results = results.filter((l) => (l.daysOnMarket ?? 0) <= maxDays);
    }
    if (f.schoolDistrict !== "") {
      const sd = f.schoolDistrict.toLowerCase();
      results = results.filter(
        (l) =>
          l.city?.toLowerCase().includes(sd) ||
          l.address?.toLowerCase().includes(sd) ||
          l.state?.toLowerCase().includes(sd),
      );
    }
    if (f.openHouseOnly && listingIdsWithOpenHouses.size > 0) {
      results = results.filter((l) => listingIdsWithOpenHouses.has(l.id));
    }
    // If openHouseOnly but size===0, still loading — show all to avoid blank results
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      results = results.filter(
        (l) =>
          l.city.toLowerCase().includes(q) ||
          l.address.toLowerCase().includes(q) ||
          l.state.toLowerCase().includes(q),
      );
    }

    // Recently sold filter
    if (showRecentlySold) {
      results = results.filter(
        (l) => l.status === "sold" || l.status === "rented",
      );
    } else {
      results = results.filter(
        (l) => l.status !== "sold" && l.status !== "rented",
      );
    }

    // Sort
    if (sort === "price-asc") results.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") results.sort((a, b) => b.price - a.price);
    else if (sort === "beds") results.sort((a, b) => b.bedrooms - a.bedrooms);
    else
      results.sort(
        (a, b) =>
          new Date(b.listedDate ?? "").getTime() -
          new Date(a.listedDate ?? "").getTime(),
      );

    // Apply polygon filter
    if (polygonFilterIds !== null) {
      return results.filter((l) => polygonFilterIds.includes(l.id));
    }
    return results;
  }, [
    listings,
    effectiveFilters,
    searchQuery,
    showRecentlySold,
    sort,
    polygonFilterIds,
    listingIdsWithOpenHouses,
  ]);

  const filtersActive = isFiltersActive(effectiveFilters);
  const { compareIds } = useCompare();

  // Pagination
  const totalResults = filteredResults.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const safePages = Math.min(page, totalPages);
  const startIdx = (safePages - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, totalResults);
  const pageResults = filteredResults.slice(startIdx, endIdx);
  const displayListings = pageResults;

  // Clamp page numbers shown in pagination
  const getPageNumbers = () => {
    const delta = 2;
    const range: number[] = [];
    for (
      let i = Math.max(1, safePages - delta);
      i <= Math.min(totalPages, safePages + delta);
      i++
    ) {
      range.push(i);
    }
    return range;
  };

  return (
    <div className="bg-background min-h-screen">
      {/* Page header */}
      <div className="bg-card border-b border-border">
        <div className="container-page pt-8 pb-4 space-y-1">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Explore Listings
          </h1>
          <p className="text-sm text-muted-foreground">
            Find your next home across the country's top markets
          </p>
        </div>
        {/* Filter/search strip */}
        <div className="container-page pb-3 space-y-3">
          <SearchBar onSearch={handleSearch} className="max-w-2xl" />
          <div className="border-b border-border pb-3">
            <FilterBar
              filters={filters}
              onChange={handleSetFilters}
              onReset={() => handleSetFilters(defaultFilters)}
            />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="container-page py-6 pb-8">
        {/* Save Search Prompt Bar — opacity fade, no layout shift */}
        <div
          className={`mb-5 overflow-hidden transition-opacity duration-200 ${
            filtersActive
              ? "opacity-100"
              : "opacity-0 pointer-events-none h-0 mb-0"
          }`}
        >
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-primary/5 border border-primary/20">
            {showSaveInput ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-primary shrink-0" />
                <Input
                  value={saveSearchName}
                  onChange={(e) => setSaveSearchName(e.target.value)}
                  placeholder="Name this search…"
                  className="h-8 text-sm flex-1 max-w-xs bg-card"
                  onKeyDown={(e) => e.key === "Enter" && handleSaveSearch()}
                  autoFocus
                  data-ocid="explore.save_search.input"
                />
                <Button
                  size="sm"
                  className="h-8 text-xs px-3 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={handleSaveSearch}
                  disabled={!saveSearchName.trim()}
                  data-ocid="explore.save_search.submit_button"
                >
                  Save
                </Button>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowSaveInput(false)}
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4 text-primary shrink-0" />
                <p className="text-sm text-foreground/70 flex-1">
                  You have active filters &mdash;{" "}
                  <span className="text-muted-foreground">
                    save this search to revisit it later
                  </span>
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs px-3 border-primary/30 hover:border-primary hover:bg-primary/5 text-primary"
                  onClick={() => setShowSaveInput(true)}
                  data-ocid="explore.save_search.button"
                >
                  Save Search
                </Button>
                <Link
                  to="/sign-in"
                  className="text-xs text-muted-foreground hover:text-primary underline underline-offset-2 transition-colors hidden sm:block"
                >
                  Sign in to save
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Compare selection banner — shown when 1+ listings are selected */}
        <div
          className={cn(
            "mb-5 overflow-hidden transition-opacity duration-200",
            compareIds.length > 0
              ? "opacity-100"
              : "opacity-0 pointer-events-none h-0 mb-0",
          )}
          aria-live="polite"
        >
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary text-primary-foreground shadow-md"
            data-ocid="explore.compare_hint.panel"
          >
            <BarChart2 className="w-4 h-4 shrink-0 opacity-80" />
            <p className="text-sm font-medium flex-1">
              <span className="font-bold">
                {compareIds.length}{" "}
                {compareIds.length === 1 ? "listing" : "listings"} selected
              </span>
              <span className="opacity-80 ml-1 hidden sm:inline">
                — ready to compare side by side
              </span>
            </p>
            <Link to="/compare" data-ocid="explore.compare_hint.link">
              <Button
                size="sm"
                variant="secondary"
                className="h-8 px-4 text-xs font-semibold bg-primary-foreground text-primary hover:bg-primary-foreground/90 shrink-0"
                data-ocid="explore.compare_hint.primary_button"
              >
                Compare Now
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Results Header Bar */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            {isLoading ? (
              <Skeleton className="h-5 w-40" />
            ) : (
              <>
                <span className="text-sm font-medium text-foreground">
                  {totalResults.toLocaleString()}{" "}
                  {totalResults === 1 ? "home" : "homes"}
                </span>
                {polygonFilterIds !== null && (
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary border-primary/20 font-medium"
                  >
                    in drawn area
                  </Badge>
                )}
                {totalResults > 0 && filtersActive && (
                  <span className="text-xs text-muted-foreground">
                    &middot; {startIdx + 1}–{endIdx}
                  </span>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Recently Sold toggle */}
            <button
              type="button"
              onClick={() => {
                setShowRecentlySold((v) => !v);
                setPage(1);
              }}
              className={`h-8 px-3 text-sm font-medium rounded-md border transition-colors ${
                showRecentlySold
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
              data-ocid="explore.recently_sold.toggle"
            >
              Recently Sold
            </button>

            {/* View toggle */}
            <fieldset
              className="flex items-center bg-muted rounded-lg p-0.5 gap-0.5"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-150",
                  viewMode === "list"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
                data-ocid="explore.list_toggle.button"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                aria-pressed={viewMode === "map"}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-150",
                  viewMode === "map"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
                data-ocid="explore.map_toggle.button"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </fieldset>

            <Select value={sort} onValueChange={handleSetSort}>
              <SelectTrigger className="w-44 h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="beds">Most Bedrooms</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Content: Map or List — stable height container prevents layout shift */}
        {viewMode === "map" ? (
          isLoading ? (
            <div className="h-map rounded-xl overflow-hidden border border-border bg-muted/30 flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-full bg-card border border-border shadow-sm flex items-center justify-center animate-pulse">
                <MapPin className="w-5 h-5 text-primary/60" />
              </div>
              <p className="text-sm text-muted-foreground">
                Loading listings&hellip;
              </p>
            </div>
          ) : (
            <ListingsMap
              listings={filteredResults}
              onPolygonFilter={handlePolygonFilter}
            />
          )
        ) : isLoading ? (
          <ListingSkeletons />
        ) : (
          <>
            {/* Skeleton overlay while debounce is pending — prevents layout shift */}
            {isTransitioning && !prefersReducedMotion() ? (
              <div className="opacity-50 pointer-events-none">
                <ListingSkeletons />
              </div>
            ) : (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
                aria-busy={isTransitioning}
              >
                {displayListings.map((listing, i) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    index={startIdx + i + 1}
                    animationDelay={Math.min(i * 40, 200)}
                  />
                ))}
              </div>
            )}

            {/* Pagination — only show when backend has real results */}
            {pageResults.length > 0 && totalPages > 1 && (
              <div className="mt-12 flex flex-col items-center gap-2">
                <Pagination>
                  <PaginationContent className="gap-1">
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        aria-disabled={safePages <= 1}
                        className={
                          safePages <= 1
                            ? "pointer-events-none opacity-40"
                            : "cursor-pointer"
                        }
                        data-ocid="listings.pagination_prev"
                      />
                    </PaginationItem>

                    {safePages > 3 && (
                      <>
                        <PaginationItem>
                          <button
                            type="button"
                            onClick={() => setPage(1)}
                            className="h-9 w-9 rounded-md text-sm font-medium transition-colors hover:bg-muted/50 text-foreground"
                          >
                            1
                          </button>
                        </PaginationItem>
                        {safePages > 4 && (
                          <PaginationItem>
                            <span className="h-9 w-9 flex items-center justify-center text-muted-foreground text-sm">
                              …
                            </span>
                          </PaginationItem>
                        )}
                      </>
                    )}

                    {getPageNumbers().map((n) => (
                      <PaginationItem key={`page-${n}`}>
                        <button
                          type="button"
                          onClick={() => setPage(n)}
                          className={`h-9 w-9 rounded-md text-sm font-medium transition-colors ${
                            safePages === n
                              ? "bg-primary text-primary-foreground shadow-sm"
                              : "hover:bg-muted/50 text-foreground"
                          }`}
                        >
                          {n}
                        </button>
                      </PaginationItem>
                    ))}

                    {safePages < totalPages - 2 && (
                      <>
                        {safePages < totalPages - 3 && (
                          <PaginationItem>
                            <span className="h-9 w-9 flex items-center justify-center text-muted-foreground text-sm">
                              …
                            </span>
                          </PaginationItem>
                        )}
                        <PaginationItem>
                          <button
                            type="button"
                            onClick={() => setPage(totalPages)}
                            className="h-9 w-9 rounded-md text-sm font-medium transition-colors hover:bg-muted/50 text-foreground"
                          >
                            {totalPages}
                          </button>
                        </PaginationItem>
                      </>
                    )}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() =>
                          setPage((p) => Math.min(totalPages, p + 1))
                        }
                        aria-disabled={safePages >= totalPages}
                        className={
                          safePages >= totalPages
                            ? "pointer-events-none opacity-40"
                            : "cursor-pointer"
                        }
                        data-ocid="listings.pagination_next"
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
                <p className="text-xs text-muted-foreground">
                  Page {safePages} of {totalPages}
                </p>
              </div>
            )}

            {/* Contextual empty state — only when filters produced no results */}
            {pageResults.length === 0 &&
              filteredResults.length === 0 &&
              listings.length > 0 &&
              (() => {
                const activeLabels = activeFilterLabels(effectiveFilters);
                return (
                  <div
                    className="flex flex-col items-center justify-center gap-8 text-center py-20"
                    data-ocid="listings.empty_state"
                  >
                    <div className="w-16 h-16 rounded-full bg-primary/8 flex items-center justify-center">
                      <MapPin className="w-8 h-8 text-primary/50" />
                    </div>
                    <div className="space-y-3 max-w-md">
                      <h3 className="text-xl font-semibold text-foreground">
                        No listings match your filters
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Try adjusting or removing one of the filters below.
                      </p>
                    </div>
                    {activeLabels.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                        {activeLabels.map((label) => (
                          <span
                            key={label}
                            className="inline-flex items-center h-7 px-3 rounded-full text-xs font-medium bg-primary/8 text-primary border border-primary/20"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    )}
                    <Button
                      onClick={handleClearAllFilters}
                      className="rounded-full px-7 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                      data-ocid="listings.clear_filters.button"
                    >
                      Clear All Filters
                    </Button>
                  </div>
                );
              })()}
          </>
        )}
      </div>
    </div>
  );
}
