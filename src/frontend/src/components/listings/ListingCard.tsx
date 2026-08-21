import { useCompare } from "@/context/CompareContext";
import { cn } from "@/lib/utils";
import { type DisplayListing, formatPrice } from "@/types/listing";
import { LISTING_STATUS_CONFIG } from "@/utils/statusConfig";
import { Link } from "@tanstack/react-router";
import {
  Bath,
  Bed,
  Columns2,
  MapPin,
  ShieldCheck,
  Square,
  TrendingDown,
} from "lucide-react";
import { memo, useState } from "react";
import FavoriteButton from "./FavoriteButton";

interface ListingCardProps {
  listing: DisplayListing;
  index?: number;
  animationDelay?: number;
}

function VerifiedBadge() {
  return (
    <span className="badge-verified inline-flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded-md shrink-0">
      <ShieldCheck className="w-3 h-3" />
      Verified
    </span>
  );
}

const ListingCard = memo(function ListingCard({
  listing,
  index = 1,
  animationDelay = 0,
}: ListingCardProps) {
  const { isInCompare, addToCompare, removeFromCompare, compareIds } =
    useCompare();
  const inCompare = isInCompare(listing.id);
  const isFull = compareIds.length >= 3 && !inCompare;
  const [imgError, setImgError] = useState(false);

  function handleCompareToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) {
      removeFromCompare(listing.id);
    } else {
      addToCompare(listing.id);
    }
  }

  const isInactive =
    listing.status === "sold" ||
    listing.status === "pending" ||
    listing.status === "rented";

  const statusConfig = LISTING_STATUS_CONFIG[listing.status];
  const isRent = listing.listingType === "rent";
  const statusLabel =
    listing.status === "active"
      ? isRent
        ? "For Rent"
        : "For Sale"
      : statusConfig.label;
  const statusBadgeClass =
    listing.status === "active"
      ? isRent
        ? statusConfig.rentClass
        : statusConfig.saleClass
      : statusConfig.saleClass;

  const priceDropFormatted =
    listing.hasPriceDrop && listing.priceDropAmount
      ? listing.priceDropAmount >= 1000
        ? `${Math.round(listing.priceDropAmount / 1000)}k off`
        : `${listing.priceDropAmount.toLocaleString()} off`
      : null;

  return (
    <div
      className="group relative bg-card rounded-xl overflow-hidden transition-shadow duration-300 shadow-sm hover:shadow-md border border-border/40"
      style={
        animationDelay > 0
          ? ({
              "--animation-delay": `${animationDelay}ms`,
            } as React.CSSProperties)
          : undefined
      }
      data-ocid={`listing.card.item.${index}`}
    >
      <Link to="/listings/$id" params={{ id: listing.id }} className="block">
        {/* ── Image area: 3:2 aspect ratio ── */}
        <div className="relative overflow-hidden aspect-[3/2]">
          {imgError || !listing.imageUrl ? (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <MapPin className="w-8 h-8 text-muted-foreground/30" />
            </div>
          ) : (
            <img
              src={listing.imageUrl}
              alt={listing.title}
              className={cn(
                "w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out",
                isInactive && "brightness-75",
              )}
              loading="lazy"
              onError={() => setImgError(true)}
            />
          )}

          {/* Top-left: status badge only */}
          <div className="absolute top-2.5 left-2.5">
            <span
              className={cn(
                "inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold self-start",
                statusBadgeClass,
              )}
              data-ocid={`listing.card.status_badge.${index}`}
            >
              {statusLabel}
            </span>
          </div>

          {/* Top-right: NEW badge (when active+new) + action buttons stacked vertically */}
          <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1.5">
            {listing.status === "active" && listing.isNewListing && (
              <span
                className="badge-new inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold tracking-wide uppercase shadow-sm"
                data-ocid={`listing.card.new_badge.${index}`}
              >
                New
              </span>
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCompareToggle}
                disabled={isFull}
                aria-label={
                  inCompare ? "Remove from compare" : "Add to compare"
                }
                title={
                  inCompare
                    ? "Remove from compare"
                    : isFull
                      ? "Compare list full (max 3)"
                      : "Add to compare"
                }
                className={cn(
                  "flex items-center gap-1 px-2.5 h-7 rounded-full transition-colors duration-150 text-xs font-semibold",
                  inCompare
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : isFull
                      ? "bg-card/80 text-muted-foreground cursor-not-allowed opacity-40 backdrop-blur-sm"
                      : "bg-card/90 text-foreground backdrop-blur-sm hover:bg-primary hover:text-primary-foreground shadow-sm",
                )}
                data-ocid={`listing.card.toggle.${index}`}
              >
                {inCompare ? (
                  <>
                    <Columns2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap">Added</span>
                  </>
                ) : (
                  <>
                    <Columns2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap">Compare</span>
                  </>
                )}
              </button>
              <FavoriteButton listingId={listing.id} index={index} />
            </div>
          </div>

          {/* Bottom-left: price pill + price-drop badge stacked vertically */}
          <div className="absolute bottom-2.5 left-2.5 flex flex-col items-start gap-1">
            {listing.status === "active" && priceDropFormatted && (
              <span
                className="badge-pricedrop"
                data-ocid={`listing.card.price_drop.${index}`}
              >
                <TrendingDown className="w-3 h-3 mr-0.5" />
                {priceDropFormatted}
              </span>
            )}
            <span
              className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold tabular-nums badge-price-pill"
              data-ocid={`listing.card.price.${index}`}
            >
              {formatPrice(listing.price, listing.listingType)}
            </span>
          </div>
        </div>

        {/* ── Card Body ── */}
        <div className="p-4 bg-card">
          {/* Title + verified */}
          <div className="flex items-start justify-between gap-2 mb-0.5">
            <h3 className="font-semibold text-foreground text-base leading-snug line-clamp-2 min-h-10">
              {listing.title}
            </h3>
            {listing.isVerified && <VerifiedBadge />}
          </div>

          {/* Address */}
          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
            {listing.address}, {listing.city}, {listing.state}
          </p>

          {/* Stats row */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-3 pt-3 border-t border-border/50">
            <span className="flex items-center gap-1">
              <Bed className="w-3.5 h-3.5" />
              {listing.bedrooms} bd
            </span>
            <span className="text-border">·</span>
            <span className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5" />
              {listing.bathrooms} ba
            </span>
            <span className="text-border">·</span>
            <span className="flex items-center gap-1">
              <Square className="w-3.5 h-3.5" />
              {listing.squareFeet.toLocaleString()} ft²
            </span>
          </div>

          {/* Bottom action row — the whole card is already the link; an <a> here would nest anchors (invalid HTML) */}
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/50">
            <span
              className="flex-1 inline-flex items-center justify-center rounded-lg border border-border text-xs font-medium text-foreground group-hover:bg-muted/60 transition-colors duration-150 py-2"
              data-ocid={`listing.card.view_button.${index}`}
            >
              View Listing
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
});

export default ListingCard;
