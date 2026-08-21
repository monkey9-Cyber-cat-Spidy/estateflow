import FavoriteButton from "@/components/listings/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCompare, useCompareListings } from "@/context/CompareContext";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { type DisplayListing, formatPrice } from "@/types/listing";
import { Link } from "@tanstack/react-router";
import { BarChart2, Check, Home, X } from "lucide-react";

function HighlightValue({
  value,
  isBest,
  isWorst,
  className,
}: {
  value: React.ReactNode;
  isBest?: boolean;
  isWorst?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-medium",
        isBest && "text-primary font-semibold",
        isWorst && "text-muted-foreground",
        className,
      )}
    >
      {isBest && <Check className="w-3.5 h-3.5 inline mr-1 text-primary" />}
      {value}
    </span>
  );
}

type CellValue = string | number | React.ReactNode;

type CompareRowProps = {
  label: string;
  values: { id: string; value: CellValue }[];
  bestIndex?: number;
  worstIndex?: number;
  altRow?: boolean;
};

function CompareRow({
  label,
  values,
  bestIndex,
  worstIndex,
  altRow,
}: CompareRowProps) {
  return (
    <tr className={cn(altRow ? "bg-muted/30" : "bg-transparent")}>
      <td className="py-3 px-4 text-sm font-medium text-muted-foreground whitespace-nowrap border-r border-border sticky left-0 bg-card z-10">
        {label}
      </td>
      {values.map(({ id, value }, i) => (
        <td
          key={id}
          className="py-3 px-4 text-sm text-center border-r border-border last:border-r-0"
        >
          {typeof value === "string" || typeof value === "number" ? (
            <HighlightValue
              value={value}
              isBest={bestIndex === i}
              isWorst={worstIndex === i}
            />
          ) : (
            value
          )}
        </td>
      ))}
    </tr>
  );
}

function findBest(
  listings: DisplayListing[],
  getter: (l: DisplayListing) => number,
  direction: "min" | "max",
): number {
  if (listings.length <= 1) return -1;
  const values = listings.map(getter);
  const target =
    direction === "max" ? Math.max(...values) : Math.min(...values);
  return values.indexOf(target);
}

export default function ComparePage() {
  const { clearCompare } = useCompare();
  const listings = useCompareListings();
  const { isAuthenticated } = useAuth();

  if (listings.length === 0) {
    return (
      <main className="min-h-compare-empty flex items-center justify-center px-4">
        <div className="text-center max-w-sm" data-ocid="compare.empty_state">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <BarChart2 className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-display font-semibold text-foreground mb-2">
            No properties selected
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Browse listings and tap the compare icon to start comparing
            properties side by side. You can compare up to 3 properties.
          </p>
          <Link to="/listings">
            <Button data-ocid="compare.browse_button">
              <Home className="w-4 h-4 mr-2" />
              Browse Listings
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  if (listings.length === 1) {
    return (
      <main className="min-h-compare-empty flex items-center justify-center px-4">
        <div
          className="text-center max-w-sm"
          data-ocid="compare.one_listing_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <BarChart2 className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-display font-semibold text-foreground mb-2">
            Add one more property
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            <span className="font-semibold text-foreground">
              {listings[0].title}
            </span>{" "}
            is selected. Add at least one more property to start comparing side
            by side.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/listings">
              <Button data-ocid="compare.browse_more_button">
                <Home className="w-4 h-4 mr-2" />
                Browse More Properties
              </Button>
            </Link>
            <Link to="/listings">
              <Button variant="outline" data-ocid="compare.explore_button">
                Explore Listings
              </Button>
            </Link>
            <button
              type="button"
              onClick={clearCompare}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="compare.clear_button"
            >
              Clear selection
            </button>
          </div>
        </div>
      </main>
    );
  }

  const bestPriceIdx = findBest(listings, (l) => l.price, "min");
  const worstPriceIdx =
    listings.length > 1
      ? listings
          .map((l) => l.price)
          .indexOf(Math.max(...listings.map((l) => l.price)))
      : -1;
  const bestSqftIdx = findBest(listings, (l) => l.squareFeet, "max");
  const bestBedsIdx = findBest(listings, (l) => l.bedrooms, "max");
  const bestBathsIdx = findBest(listings, (l) => l.bathrooms, "max");
  const bestYearIdx = findBest(listings, (l) => l.yearBuilt ?? 0, "max");
  const bestParkingIdx = findBest(listings, (l) => l.parkingSpaces ?? 0, "max");

  function cells(fn: (l: DisplayListing) => CellValue) {
    return listings.map((l) => ({ id: l.id, value: fn(l) }));
  }

  return (
    <main className="min-h-screen pb-20">
      {/* Header bar */}
      <div className="border-b border-border bg-card sticky top-16 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart2 className="w-5 h-5 text-primary" />
            <h1 className="font-display text-lg font-semibold text-foreground">
              Compare Properties
            </h1>
            <Badge variant="secondary" className="text-xs">
              {listings.length} of 3 selected
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={clearCompare}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
              data-ocid="compare.clear_button"
            >
              <X className="w-4 h-4" />
              Clear all
            </button>
            {listings.length < 3 && (
              <Link to="/listings">
                <Button
                  variant="outline"
                  size="sm"
                  data-ocid="compare.browse_button"
                >
                  + Add more
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Comparison table */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 overflow-x-auto">
        <table
          className="w-full border-collapse"
          style={{ minWidth: `${listings.length * 260 + 180}px` }}
        >
          {/* Column headers */}
          <thead>
            <tr>
              <th className="w-44 border-b border-r border-border bg-card sticky left-0 z-10 py-4 px-4" />
              {listings.map((listing, i) => (
                <th
                  key={listing.id}
                  className="border-b border-r border-border last:border-r-0 bg-card p-4"
                  data-ocid={`compare.card.item.${i + 1}`}
                >
                  <div className="flex flex-col items-center gap-3">
                    {/* Photo */}
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                      <img
                        src={listing.imageUrl}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    {/* Price */}
                    <p
                      className={cn(
                        "text-lg font-display font-bold",
                        bestPriceIdx === i ? "text-primary" : "text-foreground",
                      )}
                    >
                      {formatPrice(listing.price, listing.listingType)}
                    </p>
                    {/* Address */}
                    <p className="text-xs text-muted-foreground text-center leading-snug">
                      {listing.address}, {listing.city}, {listing.state}
                    </p>
                    {/* Status */}
                    <Badge
                      variant={
                        listing.status === "active" ? "default" : "secondary"
                      }
                      className="capitalize"
                    >
                      {listing.status}
                    </Badge>
                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-1">
                      {isAuthenticated && (
                        <FavoriteButton listingId={listing.id} index={i + 1} />
                      )}
                      <Link to="/listings/$id" params={{ id: listing.id }}>
                        <Button
                          variant="outline"
                          size="sm"
                          data-ocid={`compare.listing.link.${i + 1}`}
                        >
                          View Listing
                        </Button>
                      </Link>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* Comparison rows */}
          <tbody>
            <CompareRow
              label="Listing Type"
              values={cells((l) =>
                l.listingType === "rent" ? "For Rent" : "For Sale",
              )}
              altRow={false}
            />
            <CompareRow
              label="Property Type"
              values={cells((l) => (
                <span key={l.id} className="capitalize">
                  {l.propertyType}
                </span>
              ))}
              altRow
            />
            <CompareRow
              label="Price"
              values={cells((l) => formatPrice(l.price, l.listingType))}
              bestIndex={bestPriceIdx}
              worstIndex={worstPriceIdx}
              altRow={false}
            />
            <CompareRow
              label="Bedrooms"
              values={cells((l) => `${l.bedrooms} bd`)}
              bestIndex={bestBedsIdx}
              altRow
            />
            <CompareRow
              label="Bathrooms"
              values={cells((l) => `${l.bathrooms} ba`)}
              bestIndex={bestBathsIdx}
              altRow={false}
            />
            <CompareRow
              label="Square Feet"
              values={cells((l) => `${l.squareFeet.toLocaleString()} ft²`)}
              bestIndex={bestSqftIdx}
              altRow
            />
            <CompareRow
              label="Year Built"
              values={cells((l) => l.yearBuilt ?? "N/A")}
              bestIndex={bestYearIdx}
              altRow={false}
            />
            <CompareRow
              label="Parking"
              values={cells((l) =>
                l.parkingSpaces != null
                  ? `${l.parkingSpaces} space${l.parkingSpaces !== 1 ? "s" : ""}`
                  : "N/A",
              )}
              bestIndex={bestParkingIdx}
              altRow
            />
            <CompareRow
              label="Amenities"
              values={cells((l) => (
                <div key={l.id} className="flex flex-wrap gap-1 justify-center">
                  {(l.amenities ?? []).slice(0, 4).map((a) => (
                    <Badge key={a} variant="secondary" className="badge-xs">
                      {a}
                    </Badge>
                  ))}
                  {(l.amenities ?? []).length > 4 && (
                    <Badge variant="outline" className="badge-xs">
                      +{l.amenities.length - 4}
                    </Badge>
                  )}
                </div>
              ))}
              altRow={false}
            />
            <CompareRow
              label="Features"
              values={cells((l) => (
                <div key={l.id} className="flex flex-wrap gap-1 justify-center">
                  {(l.features ?? []).slice(0, 4).map((f) => (
                    <Badge key={f} variant="outline" className="badge-xs">
                      {f}
                    </Badge>
                  ))}
                  {(l.features ?? []).length > 4 && (
                    <Badge variant="secondary" className="badge-xs">
                      +{(l.features?.length ?? 0) - 4}
                    </Badge>
                  )}
                </div>
              ))}
              altRow
            />
            <CompareRow
              label="Description"
              values={cells((l) => (
                <p
                  key={l.id}
                  className="text-xs text-muted-foreground text-left line-clamp-4"
                >
                  {l.description?.slice(0, 150)}
                  {(l.description?.length ?? 0) > 150 ? "…" : ""}
                </p>
              ))}
              altRow={false}
            />
          </tbody>
        </table>
      </div>
    </main>
  );
}
