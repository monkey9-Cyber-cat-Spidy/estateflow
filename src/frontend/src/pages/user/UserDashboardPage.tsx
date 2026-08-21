import {
  DashboardCardGridSkeleton,
  RowSkeletonList,
} from "@/components/Skeleton";
import ListingCard from "@/components/listings/ListingCard";
import EmptyState from "@/components/ui/EmptyState";
import StatCard from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { adaptBackendListing } from "@/hooks/useBackendListings";
import { useNotifications } from "@/hooks/useNotifications";
import { queryKeys } from "@/lib/queryKeys";
import { formatTourDate } from "@/utils/formatters";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bath,
  BedDouble,
  Calendar,
  Eye,
  Heart,
  MapPin,
  Search,
  Sparkles,
  Trash2,
  TrendingDown,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function UserDashboardPage() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  const queryClient = useQueryClient();

  // Unauthenticated fallback: read from localStorage
  const [localRecentlyViewed, setLocalRecentlyViewed] = useState<string[]>(
    () => {
      try {
        const stored = localStorage.getItem("estateflow_recently_viewed");
        return stored ? JSON.parse(stored) : [];
      } catch {
        return [];
      }
    },
  );

  function clearRecentlyViewed() {
    // Clear localStorage and query cache immediately for snappy UX
    localStorage.removeItem("estateflow_recently_viewed");
    setLocalRecentlyViewed([]);
    queryClient.setQueryData(queryKeys.recentlyViewed(), []);
    toast.success("Viewing history cleared");
    // Fire-and-forget backend sync — no blocking UI
    if (actor) {
      actor.clearRecentlyViewed().catch(() => {
        // Silently ignore — local clear already applied
      });
    }
  }

  // Authenticated: fetch from backend
  const { data: recentlyViewedIds = [], isLoading: recentlyViewedLoading } =
    useQuery<bigint[]>({
      queryKey: queryKeys.recentlyViewed(),
      queryFn: async () => {
        if (!actor) return [];
        try {
          return await actor.getRecentlyViewed();
        } catch {
          return [];
        }
      },
      enabled: !!actor && !isFetching && !!principal,
    });

  const { data: favoriteIds = [], isLoading: favIdsLoading } = useQuery<
    bigint[]
  >({
    queryKey: queryKeys.favorites(principal?.toString()),
    queryFn: async () => {
      if (!actor || !principal) return [];
      return actor.getUserFavorites(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const { data: allListings = [], isLoading: listingsLoading } = useQuery({
    queryKey: queryKeys.listings.all(),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPropertyListings();
    },
    enabled: !!actor && !isFetching,
  });

  // Resolve backend IDs to listing objects (reuse allListings already fetched)
  const recentlyViewedFromBackend = recentlyViewedIds
    .map((bigId) => allListings.find((l) => l.id === bigId))
    .filter((l): l is NonNullable<typeof l> => l != null)
    .slice(0, 3);

  // For unauthenticated users resolve from localStorage IDs
  const recentlyViewedFromStorage = localRecentlyViewed
    .slice(0, 3)
    .map((strId) => allListings.find((l) => l.id.toString() === strId))
    .filter((l): l is NonNullable<typeof l> => l != null);

  const recentlyViewedItems = (
    principal ? recentlyViewedFromBackend : recentlyViewedFromStorage
  ).map(adaptBackendListing);

  const isRecentlyViewedLoading =
    !!principal && (recentlyViewedLoading || listingsLoading);

  const recentlyViewedCount = principal
    ? recentlyViewedIds.length
    : localRecentlyViewed.length;

  const { data: savedSearches = [], isLoading: searchesLoading } = useQuery({
    queryKey: queryKeys.savedSearches(principal?.toString()),
    queryFn: async () => {
      if (!actor || !principal) return [];
      try {
        return await actor.getSavedSearches(principal);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const { data: offers = [] } = useQuery({
    queryKey: queryKeys.offers.byBuyer(),
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getOffersByBuyer();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const { data: tourRequests = [], isLoading: toursLoading } = useQuery({
    queryKey: queryKeys.tourRequests(principal?.toString()),
    queryFn: async () => {
      if (!actor || !principal) return [];
      try {
        return await actor.getTourRequestsByBuyer();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const isLoading = favIdsLoading || listingsLoading || searchesLoading;

  const { notifications: allNotifications } = useNotifications(
    principal?.toString(),
  );
  const priceAlertNotifications = allNotifications.filter(
    (n) => n.type === "priceAlert",
  );
  const hasPriceAlerts = priceAlertNotifications.length > 0;
  const savedListings = allListings
    .filter((l) => favoriteIds.includes(l.id))
    .slice(0, 3)
    .map(adaptBackendListing);

  const displayHomes = savedListings;

  const cancelTourMutation = useMutation({
    mutationFn: async (tourId: bigint) => {
      if (!actor) throw new Error("No actor");
      await actor.cancelTourRequest(tourId);
    },
    onSuccess: () => {
      toast.success("Tour cancellation requested");
      queryClient.invalidateQueries({
        queryKey: queryKeys.tourRequests(principal?.toString()),
      });
    },
    onError: () => toast.error("Failed to cancel tour"),
  });

  function cancelTour(tourId?: string) {
    if (tourId && actor) cancelTourMutation.mutate(BigInt(tourId));
    else toast.info("Tour cancellation requested. Your agent will confirm.");
  }

  const activityFromOffers =
    offers.length > 0
      ? offers.slice(0, 2).map((o) => ({
          text: `You submitted an offer of $${Number(o.offerPrice).toLocaleString()}`,
          time: new Date(Number(o.timestamp) / 1_000_000).toLocaleDateString(
            "en-US",
            { month: "short", day: "numeric" },
          ),
        }))
      : [];

  const activityItems: Array<{ text: string; time: string }> = [
    ...favoriteIds.slice(0, 2).map((id) => ({
      text: `You saved listing #${id.toString()} to favorites`,
      time: "Recently",
    })),
    ...activityFromOffers,
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="pb-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Welcome back
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Here's your activity overview
        </p>
      </div>

      {/* Smart brief + action chips — advisory lead (make-apps-smart / dashboard = action queue) */}
      {(() => {
        const saved = favoriteIds.length;
        const searches = savedSearches.length;
        const tours = tourRequests.length;
        const alerts = priceAlertNotifications.length;
        const active = saved + searches + tours > 0;
        const n = (v: number) => (
          <span className="font-semibold text-foreground">{v}</span>
        );
        const chip =
          "inline-flex items-center gap-1.5 rounded-lg bg-sidebar-accent px-3 py-1.5 text-xs font-medium text-sidebar-accent-foreground transition hover:brightness-95";
        return (
          <div className="rounded-xl border border-border/60 bg-card p-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {active ? (
                  <>
                    You have {n(saved)} saved {saved === 1 ? "home" : "homes"}
                    {alerts > 0 && <> — {n(alerts)} with a recent price drop</>}
                    .{" "}
                    {tours > 0 && (
                      <>
                        {n(tours)} {tours === 1 ? "tour is" : "tours are"}{" "}
                        pending.{" "}
                      </>
                    )}
                    {searches > 0 ? (
                      <>
                        {n(searches)} saved{" "}
                        {searches === 1 ? "search is" : "searches are"} watching
                        for new matches.
                      </>
                    ) : (
                      <>Save a search to get alerted when new homes match.</>
                    )}
                  </>
                ) : (
                  <>
                    You're just getting started. Save homes and searches to get
                    price-drop alerts and personalized matches as they hit the
                    market.
                  </>
                )}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 pl-11">
              {alerts > 0 && (
                <Link to="/favorites" className={chip}>
                  <TrendingDown className="h-3.5 w-3.5" /> Review {alerts} price{" "}
                  {alerts === 1 ? "alert" : "alerts"}
                </Link>
              )}
              {searches > 0 && (
                <Link to="/saved-searches" className={chip}>
                  <Search className="h-3.5 w-3.5" /> See new matches
                </Link>
              )}
              {saved > 0 && alerts === 0 && (
                <Link to="/favorites" className={chip}>
                  <TrendingDown className="h-3.5 w-3.5" /> Turn on price alerts
                </Link>
              )}
              <Link to="/listings" className={chip}>
                Browse listings <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        );
      })()}

      {/* Stats row — 4 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Heart}
          label="Saved Homes"
          value={favoriteIds.length || (isLoading ? "…" : favoriteIds.length)}
          change={
            favoriteIds.length > 0
              ? `${favoriteIds.length} saved`
              : "Start exploring"
          }
          changeType={favoriteIds.length > 0 ? "positive" : "neutral"}
        />
        <StatCard
          icon={Search}
          label="Saved Searches"
          value={searchesLoading ? "…" : savedSearches.length}
          change={
            savedSearches.length > 0
              ? `${savedSearches.length} active`
              : "None saved yet"
          }
          changeType="neutral"
        />
        <StatCard
          icon={Calendar}
          label="Tour Requests"
          value={toursLoading ? "…" : tourRequests.length}
          change={tourRequests.length > 0 ? "Upcoming" : "None scheduled"}
          changeType="neutral"
        />
        <StatCard
          icon={Eye}
          label="Recently Viewed"
          value={isRecentlyViewedLoading ? "…" : recentlyViewedCount}
          change="This session"
          changeType="neutral"
        />
      </div>

      {/* Price Alerts */}
      {!hasPriceAlerts && (
        <div className="bg-card rounded-xl border border-border/50 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-success" />
              Price Alerts
            </h2>
          </div>
          <EmptyState
            icon={TrendingDown}
            title="No price alerts yet"
            description="Enable price alerts on your saved homes to get notified when prices drop."
            actionLabel="Go to Saved Homes"
            actionHref="/favorites"
            data-ocid="dashboard.price_alerts.empty_state"
          />
        </div>
      )}
      {hasPriceAlerts && (
        <div className="bg-card rounded-xl border border-border/50 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-success" />
              Price Alerts
            </h2>
          </div>
          <div className="space-y-2">
            {priceAlertNotifications.slice(0, 5).map((notif, i) => {
              const inner = (
                <div key={notif.id} className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{notif.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(notif.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              );
              const sharedClass =
                "flex items-start gap-3 py-2.5 hover:bg-muted/40 rounded-lg px-2 transition-colors border-l-2 border-success";
              return notif.propertyId ? (
                <Link
                  key={notif.id}
                  to="/listings/$id"
                  params={{ id: notif.propertyId }}
                  className={sharedClass}
                  data-ocid={`dashboard.price_alerts.item.${i + 1}`}
                >
                  {inner}
                </Link>
              ) : (
                <div
                  key={notif.id}
                  className={sharedClass}
                  data-ocid={`dashboard.price_alerts.item.${i + 1}`}
                >
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Saved Homes */}
      <div className="bg-card rounded-xl border border-border/50 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">Saved Homes</h2>
          <Link
            to="/favorites"
            className="text-sm text-primary hover:underline"
            data-ocid="dashboard.favorites.link"
          >
            View All
          </Link>
        </div>
        {isLoading ? (
          <div data-ocid="dashboard.favorites.loading_state">
            <DashboardCardGridSkeleton count={3} />
          </div>
        ) : displayHomes.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved homes yet"
            description="Browse listings and tap the heart to save properties you love."
            actionLabel="Browse Listings"
            actionHref="/explore"
            data-ocid="dashboard.favorites.empty_state"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {displayHomes.map((listing, i) => (
              <ListingCard
                key={listing.id.toString()}
                listing={listing}
                index={i + 1}
              />
            ))}
          </div>
        )}
      </div>

      {/* Saved Searches + Tour Requests — two-col on lg */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Saved Searches */}
        <div className="bg-card rounded-xl border border-border/50 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">
              Saved Searches
            </h2>
            <Link
              to="/saved-searches"
              className="text-sm text-primary hover:underline"
              data-ocid="dashboard.saved_searches.link"
            >
              View All
            </Link>
          </div>
          {searchesLoading ? (
            <RowSkeletonList count={2} />
          ) : savedSearches.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No saved searches"
              description="Save your search filters so you can quickly return to listings that match what you're looking for."
              actionLabel="Start Searching"
              actionHref="/explore"
              data-ocid="dashboard.saved_searches.empty_state"
            />
          ) : (
            <div className="space-y-2">
              {savedSearches.map((search, i) => (
                <div
                  key={search.id.toString()}
                  className="flex items-center justify-between gap-3 py-2.5 px-1 border-b border-border/40 last:border-0 hover:bg-muted/40 rounded-lg px-2 transition-colors"
                  data-ocid={`dashboard.saved_searches.item.${i + 1}`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {search.searchName}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {search.criteria.locations?.slice(0, 2).map((loc) => (
                        <span
                          key={loc}
                          className="text-xs text-muted-foreground"
                        >
                          {loc}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    to="/listings"
                    search={{}}
                    className="text-xs font-medium text-primary hover:underline shrink-0"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Tours */}
        <div className="bg-card rounded-xl border border-border/50 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">
              Upcoming Tours
            </h2>
          </div>
          {toursLoading ? (
            <RowSkeletonList count={2} />
          ) : tourRequests.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No tours scheduled"
              description="Request a showing on any listing page to schedule a tour with the listing agent."
              actionLabel="Explore Listings"
              actionHref="/explore"
              data-ocid="dashboard.tours.empty_state"
            />
          ) : (
            <div className="space-y-2">
              {tourRequests.map((tour, idx) => {
                const statusVal =
                  typeof tour.status === "string"
                    ? tour.status
                    : (Object.keys(tour.status as object)[0] ?? "pending");
                const isPending = statusVal === "pending";
                return (
                  <div
                    key={tour.id.toString()}
                    className="flex items-center justify-between gap-3 py-2.5 hover:bg-muted/40 rounded-lg px-2 transition-colors"
                    data-ocid={`dashboard.tours.item.${idx + 1}`}
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        to="/listings/$id"
                        params={{ id: tour.propertyId.toString() }}
                        className="text-sm font-medium text-foreground hover:text-primary transition-colors truncate block"
                      >
                        Property #{tour.propertyId.toString()}
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatTourDate(tour.requestedDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={
                          statusVal === "confirmed"
                            ? "active"
                            : statusVal === "declined"
                              ? "expired"
                              : "pending"
                        }
                        className="text-xs"
                      >
                        {statusVal.charAt(0).toUpperCase() + statusVal.slice(1)}
                      </Badge>
                      {isPending && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-destructive hover:text-destructive h-7 px-2"
                          onClick={() => cancelTour(tour.id.toString())}
                          disabled={cancelTourMutation.isPending}
                          data-ocid={`dashboard.tours.cancel_button.${idx + 1}`}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recently Viewed */}
      <div className="bg-card rounded-xl border border-border/50 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Recently Viewed
          </h2>
          {recentlyViewedCount > 0 && (
            <button
              type="button"
              onClick={clearRecentlyViewed}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
              data-ocid="dashboard.recentlyviewed.delete_button"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
        {isRecentlyViewedLoading ? (
          <div data-ocid="dashboard.recentlyviewed.loading_state">
            <DashboardCardGridSkeleton count={3} />
          </div>
        ) : recentlyViewedItems.length === 0 ? (
          <EmptyState
            icon={Eye}
            title="No properties viewed yet"
            description="Properties you view will appear here so you can easily find them again."
            data-ocid="dashboard.recentlyviewed.empty_state"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {recentlyViewedItems.map((item, i) => (
              <Link
                key={item.id.toString()}
                to="/listings/$id"
                params={{ id: item.id.toString() }}
                className="group rounded-xl overflow-hidden border border-border/40 hover:border-primary/30 transition-colors"
                data-ocid={`dashboard.recentlyviewed.item.${i + 1}`}
              >
                <div className="relative h-32 bg-muted overflow-hidden">
                  {item.photos?.[0] ? (
                    <img
                      src={item.photos[0]}
                      alt={item.address}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-foreground">
                    ${Number(item.price).toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {item.address}, {item.city}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BedDouble className="w-3 h-3" />
                      {Number(item.bedrooms)} bd
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="w-3 h-3" />
                      {Number(item.bathrooms)} ba
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-card rounded-xl border border-border/50 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Recent Activity
          </h2>
        </div>
        {activityItems.length === 0 ? (
          <EmptyState
            icon={Eye}
            title="No activity yet"
            description="Your saved homes, tour requests, and price alerts will appear here once you start exploring."
            data-ocid="dashboard.activity.empty_state"
          />
        ) : (
          <div className="space-y-1">
            {activityItems.map((item, _idx) => (
              <div
                key={item.text}
                className="flex items-start gap-3 py-2.5 hover:bg-muted/40 rounded-lg px-2 transition-colors border-l-2 border-primary"
                data-ocid={`dashboard.activity.item.${_idx + 1}`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{item.text}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
