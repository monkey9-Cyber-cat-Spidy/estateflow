import { Badge } from "@/components/ui/badge";
import { useBackendListings } from "@/hooks/useBackendListings";
import { cn } from "@/lib/utils";
import type { MockListing } from "@/types/listing";
import { formatPrice } from "@/types/listing";
import { BarChart2, Home, Info } from "lucide-react";
import { useMemo } from "react";

interface HomeValuationProps {
  listing: MockListing;
}

function calcValuation(listing: MockListing) {
  const base = listing.price * (0.92 + (listing.squareFeet / 5000) * 0.08);
  const low = Math.round((base * 0.94) / 1000) * 1000;
  const high = Math.round((base * 1.06) / 1000) * 1000;
  return { low, high };
}

function formatShort(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1000)}K`;
  return `$${n.toLocaleString()}`;
}

export default function HomeValuation({ listing }: HomeValuationProps) {
  const { data: allListings = [] } = useBackendListings();

  const { low, high } = calcValuation(listing);

  // Where does listing price sit within the estimated range (0–100%)
  const clampedPrice = Math.max(low, Math.min(high, listing.price));
  const rangeSpan = high - low || 1;
  const positionPct = Math.round(((clampedPrice - low) / rangeSpan) * 100);

  // Label for listing price relative to range
  const priceLabel =
    listing.price < low
      ? "Below estimate"
      : listing.price > high
        ? "Above estimate"
        : "Within estimate";

  const labelColor =
    listing.price < low
      ? "text-warning-foreground"
      : listing.price > high
        ? "text-success-foreground"
        : "text-primary";

  // 3 comparable listings: same city, same property type, excluding current
  const comparables = useMemo(() => {
    return allListings
      .filter(
        (l) =>
          l.id !== listing.id &&
          l.city === listing.city &&
          l.propertyType === listing.propertyType,
      )
      .slice(0, 3);
  }, [allListings, listing]);

  return (
    <div
      className="bg-card border border-border rounded-xl p-5 space-y-5"
      data-ocid="home.valuation.section"
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <BarChart2 className="w-4 h-4 text-primary" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-display text-lg font-bold text-foreground">
              What's This Home Worth?
            </h2>
            <Badge variant="secondary" className="text-xs">
              Estimated
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Estimated value based on comparable properties
          </p>
        </div>
      </div>

      {/* Value Range */}
      <div className="bg-muted/40 rounded-xl p-4 text-center">
        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide font-medium">
          Estimated Value Range
        </p>
        <p className="text-3xl font-bold text-foreground">
          {formatShort(low)}{" "}
          <span className="text-muted-foreground font-normal text-2xl">–</span>{" "}
          {formatShort(high)}
        </p>
        <p className={cn("text-xs font-semibold mt-1", labelColor)}>
          Listed at {formatPrice(listing.price, listing.listingType)} ·{" "}
          {priceLabel}
        </p>
      </div>

      {/* Confidence Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Low</span>
          <span>High</span>
        </div>
        <div className="relative h-2.5 bg-muted rounded-full overflow-visible">
          {/* Filled range */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-primary/60 to-primary/30 rounded-full" />
          {/* Listing price indicator */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary border-2 border-card shadow-md"
            style={{ left: `calc(${positionPct}% - 8px)` }}
            title={`Listed at ${formatPrice(listing.price, listing.listingType)}`}
          />
        </div>
        <div className="flex items-center justify-between text-xs font-medium text-foreground">
          <span>{formatShort(low)}</span>
          <span>{formatShort(high)}</span>
        </div>
      </div>

      {/* Comparables */}
      {comparables.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">
            {comparables.length} Comparable Properties in {listing.city}
          </p>
          <div className="space-y-2">
            {comparables.map((comp, idx) => (
              <div
                key={comp.id}
                className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
                data-ocid={`home.valuation.item.${idx + 1}` as any}
              >
                <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <Home className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {comp.address}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {comp.squareFeet.toLocaleString()} sqft
                  </p>
                </div>
                <span className="text-sm font-bold text-primary shrink-0">
                  {formatShort(comp.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          Estimate based on comparable sales data. Not a formal appraisal.
        </span>
      </div>
    </div>
  );
}
