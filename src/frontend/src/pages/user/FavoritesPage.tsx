import { DashboardCardGridSkeleton } from "@/components/Skeleton";
import ListingCard from "@/components/listings/ListingCard";
import EmptyState from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { adaptBackendListing } from "@/hooks/useBackendListings";
import { queryKeys } from "@/lib/queryKeys";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, BellRing, Heart, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function FavoritesPage() {
  const navigate = useNavigate();
  // C2: Use plain {} instead of localStorage initialization
  const [priceAlerts, setPriceAlerts] = useState<Record<string, boolean>>({});
  const { principal, isAuthenticated } = useAuth();
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();

  const [alertsLoading, setAlertsLoading] = useState(true);

  // Load price alerts from backend on mount (backend is single source of truth)
  useEffect(() => {
    if (!actor || !isAuthenticated) {
      setAlertsLoading(false);
      return;
    }
    setAlertsLoading(true);
    actor
      .getPriceAlerts()
      .then((alerts) => {
        const map: Record<string, boolean> = {};
        for (const [id, enabled] of alerts) {
          map[id] = enabled;
        }
        setPriceAlerts(map);
      })
      .catch(() => {})
      .finally(() => setAlertsLoading(false));
  }, [actor, isAuthenticated]);

  const { data: favoriteIds = [], isLoading: loadingIds } = useQuery<bigint[]>({
    queryKey: queryKeys.favorites(principal?.toString()),
    queryFn: async () => {
      if (!actor || !principal) return [];
      try {
        return await actor.getUserFavorites(principal);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && isAuthenticated && !!principal,
  });

  // B4: Remove mockListings fallbacks
  const { data: allListings = [], isLoading: loadingListings } = useQuery({
    queryKey: queryKeys.listings.all(),
    queryFn: async () => {
      if (!actor) return [];
      try {
        const bl = await actor.getAllPropertyListings();
        return bl.map(adaptBackendListing);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 2,
  });

  const isLoading = loadingIds || loadingListings;

  // Do NOT show mock listings to unauthenticated users
  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Saved Homes
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            0 properties saved
          </p>
        </div>
        <EmptyState
          icon={Heart}
          title="Sign in to view your saved homes"
          description="Create an account to save homes and get notified of price changes."
          actionLabel="Sign In"
          actionHref="/sign-in"
          data-ocid="favorites.empty_state"
        />
      </div>
    );
  }

  const favorites = allListings.filter((l) =>
    favoriteIds.some((id) => id.toString() === l.id),
  );

  async function togglePriceAlert(id: string, address: string) {
    const current = priceAlerts[id] ?? false;
    const next = !current;
    const previous = { ...priceAlerts };
    // Optimistic update
    setPriceAlerts({ ...priceAlerts, [id]: next });
    if (actor) {
      try {
        await actor.setPriceAlert(id, next);
        if (next) {
          toast.success(`Price drop alerts enabled for ${address}`);
        } else {
          toast.info("Price drop alerts disabled");
        }
      } catch {
        // Rollback on failure
        setPriceAlerts(previous);
        toast.error("Failed to update price alert. Please try again.");
      }
    }
  }

  async function removeFavorite(id: string) {
    try {
      if (actor) {
        await actor.removeFavorite(BigInt(id));
        queryClient.invalidateQueries({
          queryKey: queryKeys.favorites(principal?.toString()),
        });
      }
      toast.success("Removed from saved homes");
    } catch {
      toast.error("Failed to remove favorite");
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 w-40 mb-2 rounded-md bg-muted animate-pulse" />
          <div className="h-4 w-32 rounded-md bg-muted animate-pulse" />
        </div>
        <DashboardCardGridSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Saved Homes
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {favorites.length}{" "}
          {favorites.length === 1 ? "property" : "properties"} saved
        </p>
      </div>

      {favorites.length > 0 && (
        <div
          className="rounded-xl border border-border/50 bg-muted/30 px-4 py-3 flex items-start gap-3"
          data-ocid="favorites.price_alerts_hint"
        >
          <div className="mt-0.5 text-muted-foreground">
            <Bell className="w-4 h-4" />
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">
              Get notified when prices drop
            </span>
            {
              " — click the bell icon on any saved home to enable price drop alerts."
            }
          </p>
        </div>
      )}

      {favorites.length > 0 ? (
        <div className="card-grid-3">
          {favorites.map((listing, i) => (
            <div key={listing.id} className="relative">
              <ListingCard listing={listing} index={i + 1} />
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 left-2 h-7 w-7 p-0 bg-foreground/50 hover:bg-foreground/70 text-background rounded-full z-10"
                onClick={() => removeFavorite(listing.id)}
                data-ocid={`favorites.delete_button.${i + 1}`}
                aria-label="Remove from saved homes"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={alertsLoading}
                className={`absolute top-2 right-10 h-7 w-7 p-0 rounded-full z-10 ${alertsLoading ? "opacity-50 cursor-not-allowed" : ""} ${
                  priceAlerts[listing.id]
                    ? "bg-warning/90 hover:bg-warning text-warning-foreground"
                    : "bg-foreground/50 hover:bg-foreground/70 text-background"
                }`}
                onClick={() =>
                  togglePriceAlert(
                    listing.id,
                    `${listing.address}, ${listing.city}`,
                  )
                }
                data-ocid={`favorites.toggle.${i + 1}`}
                aria-label={
                  priceAlerts[listing.id]
                    ? "Disable price alerts"
                    : "Enable price drop alert"
                }
                title={
                  priceAlerts[listing.id]
                    ? "Price alert on"
                    : "Enable price drop alert"
                }
              >
                {priceAlerts[listing.id] ? (
                  <BellRing className="w-3.5 h-3.5" />
                ) : (
                  <Bell className="w-3.5 h-3.5" />
                )}
              </Button>
              {priceAlerts[listing.id] && (
                <div className="mt-2">
                  <Badge variant="priceDrop">Price alert on</Badge>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="No saved homes yet"
          description="Browse listings and click the heart icon to save properties you love."
          actionLabel="Browse Listings"
          onAction={() => navigate({ to: "/listings", search: {} })}
        />
      )}
    </div>
  );
}
