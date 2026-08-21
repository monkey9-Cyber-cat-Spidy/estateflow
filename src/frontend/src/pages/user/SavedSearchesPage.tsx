import type { AdvancedSearchCriteria } from "@/backend";
import EmptyState from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { queryKeys } from "@/lib/queryKeys";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, BellOff, ChevronRight, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type DisplaySearch = {
  id: number;
  name: string;
  criteria: string[];
  savedDate: string;
  newMatches: number;
  emailAlertsEnabled: boolean;
};

export default function SavedSearchesPage() {
  const navigate = useNavigate();
  const { actor, isFetching } = useActor();
  const { principal, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: backendSearches, isLoading } = useQuery({
    queryKey: queryKeys.savedSearches(principal?.toString()),
    queryFn: async () => {
      if (!actor || !principal) return null;
      try {
        return await actor.getSavedSearches(principal);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && isAuthenticated && !!principal,
  });

  const displaySearches: DisplaySearch[] = backendSearches
    ? backendSearches.map((s) => ({
        id: Number(s.id),
        name: s.searchName,
        criteria: [
          ...(s.criteria.locations ?? []),
          s.criteria.propertyType
            ? (() => {
                const pt = s.criteria.propertyType as any;
                const label =
                  typeof pt === "string"
                    ? pt
                    : (pt.__kind__ ?? Object.keys(pt)[0] ?? "");
                return label.charAt(0).toUpperCase() + label.slice(1);
              })()
            : "",
          s.criteria.listingType ? `For ${s.criteria.listingType}` : "",
          s.criteria.bedrooms ? `${s.criteria.bedrooms}+ beds` : "",
        ].filter(Boolean),
        savedDate: new Date(Number(s.createdAt) / 1_000_000).toLocaleDateString(
          "en-US",
          {
            month: "short",
            day: "numeric",
            year: "numeric",
          },
        ),
        newMatches: 0,
        emailAlertsEnabled: s.emailAlertsEnabled ?? false,
      }))
    : [];

  const { data: advancedCriteriaEntries } = useQuery({
    queryKey: queryKeys.savedSearchesAdvanced(principal?.toString()),
    queryFn: async () => {
      if (!actor || !principal) return [];
      try {
        return await actor.getAdvancedCriteriaForUser(principal);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && isAuthenticated && !!principal,
  });

  const advancedCriteriaMap: Record<string, AdvancedSearchCriteria> = {};
  if (advancedCriteriaEntries) {
    for (const [id, crit] of advancedCriteriaEntries) {
      advancedCriteriaMap[id.toString()] = crit;
    }
  }

  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());
  const [togglingIds, setTogglingIds] = useState<Set<number>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<number>>(new Set());

  const visibleSearches = displaySearches.filter((s) => !deletedIds.has(s.id));

  async function handleDeleteSearch(id: number) {
    // Optimistic local hide
    setDeletedIds((prev) => new Set([...prev, id]));
    setDeletingIds((prev) => new Set([...prev, id]));
    try {
      if (actor) {
        await actor.deleteSavedSearch(BigInt(id));
        await queryClient.invalidateQueries({
          queryKey: queryKeys.savedSearches(principal?.toString()),
        });
      }
      toast.success("Search deleted");
    } catch {
      // Revert optimistic hide on error
      setDeletedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      toast.error("Failed to delete search");
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  async function toggleEmailAlert(id: number, currentEnabled: boolean) {
    if (togglingIds.has(id)) return;
    setTogglingIds((prev) => new Set([...prev, id]));
    const newEnabled = !currentEnabled;
    try {
      if (actor) {
        await actor.updateEmailAlertEnabled(BigInt(id), newEnabled);
        await queryClient.invalidateQueries({
          queryKey: queryKeys.savedSearches(principal?.toString()),
        });
      }
      toast.success(
        newEnabled
          ? "Email alerts enabled for this search"
          : "Email alerts disabled for this search",
      );
    } catch {
      toast.error("Failed to update alert preference");
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Saved Searches
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Get notified when new listings match your criteria
          </p>
        </div>
        <div
          className="bg-card border border-border rounded-xl p-12 text-center card-shadow"
          data-ocid="saved_searches.empty_state"
        >
          <Search className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="font-semibold text-foreground mb-1">
            Sign in to view your saved searches
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Create an account to save searches and get notified of new matches.
          </p>
          <Button asChild>
            <Link to="/sign-in" data-ocid="saved_searches.primary_button">
              Sign In
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-40 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="space-y-3">
          {["a", "b", "c"].map((k) => (
            <Skeleton key={k} className="h-28 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Saved Searches
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Get notified when new listings match your criteria
        </p>
      </div>

      {visibleSearches.length > 0 ? (
        <div className="space-y-3">
          {visibleSearches.map((search, idx) => (
            <div
              key={search.id}
              className="bg-card border border-border rounded-lg p-5 card-shadow"
              data-ocid={`saved_searches.item.${idx + 1}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-foreground">
                      {search.name}
                    </h3>
                    {search.newMatches > 0 && (
                      <Badge variant="default">{search.newMatches} new</Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {search.criteria.map((c) => (
                      <Badge key={c} variant="secondary">
                        {c}
                      </Badge>
                    ))}
                    {(() => {
                      const adv = advancedCriteriaMap[search.id.toString()];
                      if (!adv) return null;
                      const chips: string[] = [];
                      if (adv.openHouseOnly) chips.push("Open House");
                      if (adv.minYearBuilt)
                        chips.push(`Built after ${adv.minYearBuilt}`);
                      if (adv.minParkingSpaces)
                        chips.push(`${adv.minParkingSpaces}+ Parking`);
                      if (adv.amenities)
                        for (const a of adv.amenities) chips.push(a);
                      if (adv.schoolDistrict)
                        chips.push(`District: ${adv.schoolDistrict}`);
                      if (adv.maxDaysOnMarket)
                        chips.push(`Under ${adv.maxDaysOnMarket} days`);
                      if (adv.priceReduced) chips.push("Price Reduced");
                      return chips.map((c) => (
                        <Badge key={c} variant="default">
                          {c}
                        </Badge>
                      ));
                    })()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Saved {search.savedDate}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {/* Bell toggle for email alerts */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`h-8 w-8 p-0 transition-colors ${
                      search.emailAlertsEnabled
                        ? "text-primary hover:text-primary hover:bg-primary/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    }`}
                    onClick={() =>
                      toggleEmailAlert(search.id, search.emailAlertsEnabled)
                    }
                    disabled={togglingIds.has(search.id)}
                    title={
                      search.emailAlertsEnabled
                        ? "Disable email alerts"
                        : "Enable email alerts"
                    }
                    data-ocid={`saved_searches.toggle.${idx + 1}`}
                  >
                    {search.emailAlertsEnabled ? (
                      <Bell className="w-3.5 h-3.5" />
                    ) : (
                      <BellOff className="w-3.5 h-3.5" />
                    )}
                  </Button>

                  {/* Delete button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                    onClick={() => handleDeleteSearch(search.id)}
                    disabled={deletingIds.has(search.id)}
                    data-ocid={`saved_searches.delete_button.${idx + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="ml-1 h-8 text-xs font-semibold"
                    onClick={() => {
                      const raw = backendSearches?.find(
                        (s) => Number(s.id) === search.id,
                      );
                      if (!raw) {
                        navigate({ to: "/listings", search: {} });
                        return;
                      }
                      const params: Record<string, string> = {};
                      const c = raw.criteria;
                      if (c.locations && c.locations.length > 0)
                        params.location = c.locations.join(",");
                      if (c.listingType) {
                        const lt = c.listingType as any;
                        params.type = (lt.__kind__ ?? lt) as string;
                      }
                      if (c.propertyType) {
                        const pt = c.propertyType as any;
                        params.propertyType = (pt.__kind__ ??
                          Object.keys(pt)[0] ??
                          "") as string;
                      }
                      if (c.bedrooms)
                        params.minBeds = String(Number(c.bedrooms));
                      if (c.bathrooms)
                        params.minBaths = String(Number(c.bathrooms));
                      if (c.priceRange) {
                        const [min, max] = c.priceRange as [bigint, bigint];
                        params.minPrice = String(Number(min));
                        params.maxPrice = String(Number(max));
                      }
                      const adv = advancedCriteriaMap[search.id.toString()];
                      if (adv?.priceReduced) params.priceReduced = "true";
                      if (adv?.openHouseOnly) params.openHouseOnly = "true";
                      const qs = new URLSearchParams(params).toString();
                      navigate({
                        to: `/listings${qs ? `?${qs}` : ""}` as any,
                        search: {} as any,
                      });
                    }}
                    data-ocid={`saved_searches.link.${idx + 1}`}
                  >
                    Run Search
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No saved searches yet"
          description="Save a search to get notified when new homes match your criteria."
          actionLabel="Browse Listings"
          onAction={() => navigate({ to: "/listings", search: {} })}
        />
      )}
    </div>
  );
}
