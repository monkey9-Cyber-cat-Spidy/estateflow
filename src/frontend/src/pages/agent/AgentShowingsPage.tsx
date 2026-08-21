import { TourRequestStatus } from "@/backend";
import type { PropertyListing, TourRequest } from "@/backend";
import EmptyState from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { useSetTourSlot, useTourSlots } from "@/hooks/useConsoleData";
import { TOUR_STATUS_CONFIG, type TourStatusKey } from "@/utils/statusConfig";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  CheckCircle,
  Clock,
  ExternalLink,
  MessageSquare,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { queryKeys } from "../../lib/queryKeys";

interface ShowingItem {
  tourRequest: TourRequest;
  listing: PropertyListing;
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

// NOTE: there is deliberately no formatTime(requestedDate) here any more.
// requestedDate is a DATE ("2026-07-20"); rendering it through Date gave every
// tour a fabricated "12:00 AM" clock time. The real time lives in tourSlots,
// entered by the agent who knows it — no slot, no time shown.

function groupByDate(items: ShowingItem[]): Map<string, ShowingItem[]> {
  const map = new Map<string, ShowingItem[]>();
  for (const item of items) {
    const label = formatDate(item.tourRequest.requestedDate);
    if (!map.has(label)) map.set(label, []);
    map.get(label)!.push(item);
  }
  return map;
}

export default function AgentShowingsPage() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  const queryClient = useQueryClient();
  const principalStr = principal?.toString();

  // Optimistic tour status — keyed by tour id, mirrors AgentDashboardPage pattern
  const [optimisticTourStatus, setOptimisticTourStatus] = useState<
    Record<string, string>
  >({});

  // Confirmed viewing times (backend tourSlots side map) + per-row time drafts.
  const { data: tourSlots } = useTourSlots();
  const setTourSlot = useSetTourSlot();
  const [slotDrafts, setSlotDrafts] = useState<Record<string, string>>({});

  const { data: showings = [], isLoading } = useQuery<ShowingItem[]>({
    queryKey: queryKeys.agent.showings(principal?.toString()),
    queryFn: async () => {
      if (!actor || !principal) return [];
      const [tourRequests, allListings] = await Promise.all([
        actor.getTourRequestsByAgent(),
        actor.getAllPropertyListings(),
      ]);
      const listingMap = new Map(allListings.map((l) => [l.id.toString(), l]));
      const flat: ShowingItem[] = tourRequests
        .map((r) => ({
          tourRequest: r,
          listing: listingMap.get(r.propertyId.toString()),
        }))
        .filter((item): item is ShowingItem => item.listing != null);
      flat.sort(
        (a, b) =>
          new Date(a.tourRequest.requestedDate).getTime() -
          new Date(b.tourRequest.requestedDate).getTime(),
      );
      return flat;
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const updateTourStatusMutation = useMutation({
    mutationFn: async ({
      tourId,
      status,
    }: {
      tourId: string;
      status: "confirmed" | "declined";
    }) => {
      if (!actor) return;
      await actor.updateTourRequestStatus(
        BigInt(tourId),
        TourRequestStatus[status],
      );
    },
    onSuccess: (_data, { tourId, status }) => {
      setOptimisticTourStatus((prev) => ({ ...prev, [tourId]: status }));
      queryClient.invalidateQueries({
        queryKey: queryKeys.agent.showings(principalStr),
      });
      toast.success(
        status === "confirmed" ? "Tour confirmed." : "Tour declined.",
      );
    },
    onError: () => {
      toast.error("Failed to update tour status. Please try again.");
    },
  });

  function handleTourAction(tourId: string, action: "confirmed" | "declined") {
    // Optimistically update immediately for snappy UI
    setOptimisticTourStatus((prev) => ({ ...prev, [tourId]: action }));
    updateTourStatusMutation.mutate({ tourId, status: action });
  }

  const groupedShowings = groupByDate(showings);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Showing Schedule</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage tour requests across all your listings
        </p>
      </div>

      {/* Stats summary */}
      {!isLoading && showings.length > 0 && (
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
            <CalendarDays className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {showings.length}
            </span>
            <span className="text-sm text-muted-foreground">
              total requests
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
            <Clock className="w-4 h-4 text-warning-foreground" />
            <span className="text-sm font-semibold text-foreground">
              {
                showings.filter((s) => {
                  const id = s.tourRequest.id.toString();
                  return (
                    (optimisticTourStatus[id] ?? s.tourRequest.status) ===
                    "pending"
                  );
                }).length
              }
            </span>
            <span className="text-sm text-muted-foreground">pending</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
            <CheckCircle className="w-4 h-4 text-success-foreground" />
            <span className="text-sm font-semibold text-foreground">
              {
                showings.filter((s) => {
                  const id = s.tourRequest.id.toString();
                  return (
                    (optimisticTourStatus[id] ?? s.tourRequest.status) ===
                    "confirmed"
                  );
                }).length
              }
            </span>
            <span className="text-sm text-muted-foreground">confirmed</span>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="space-y-4" data-ocid="showings.loading_state">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-28 w-full rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && showings.length === 0 && (
        <EmptyState
          data-ocid="showings.empty_state"
          icon={CalendarDays}
          title="No showings scheduled"
          description="Tour requests for your listings will appear here once buyers submit them."
        />
      )}

      {/* Timeline grouped by date */}
      {!isLoading && showings.length > 0 && (
        <div className="space-y-8">
          {Array.from(groupedShowings.entries()).map(([dateLabel, items]) => (
            <div key={dateLabel}>
              {/* Date header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold text-foreground">{dateLabel}</h2>
                </div>
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">
                  {items.length} showing{items.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Showing cards */}
              <div className="space-y-3">
                {items.map((item, idx) => {
                  const tourId = item.tourRequest.id.toString();
                  const status: TourStatusKey = (optimisticTourStatus[tourId] ??
                    item.tourRequest.status) as TourStatusKey;
                  const isPending = status === "pending";
                  const isConfirming =
                    updateTourStatusMutation.isPending &&
                    updateTourStatusMutation.variables?.tourId === tourId &&
                    updateTourStatusMutation.variables?.status === "confirmed";
                  const isDeclining =
                    updateTourStatusMutation.isPending &&
                    updateTourStatusMutation.variables?.tourId === tourId &&
                    updateTourStatusMutation.variables?.status === "declined";

                  return (
                    <div
                      key={tourId}
                      className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 hover:border-primary/30 transition-colors"
                      data-ocid={`showings.item.${idx + 1}`}
                    >
                      {/* Left: listing info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2 flex-wrap mb-2">
                          <span
                            className={`badge text-xs ${TOUR_STATUS_CONFIG[status]?.badgeClass ?? TOUR_STATUS_CONFIG.pending.badgeClass}`}
                          >
                            {TOUR_STATUS_CONFIG[status]?.label ?? status}
                          </span>
                          {tourSlots?.get(tourId) ? (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {tourSlots.get(tourId)}
                            </span>
                          ) : status === "confirmed" ? (
                            <span className="flex items-center gap-1.5">
                              <input
                                type="time"
                                aria-label="Viewing time"
                                value={slotDrafts[tourId] ?? ""}
                                onChange={(e) =>
                                  setSlotDrafts((p) => ({
                                    ...p,
                                    [tourId]: e.target.value,
                                  }))
                                }
                                className="h-6 rounded border border-border bg-background px-1 text-xs"
                              />
                              <button
                                type="button"
                                disabled={
                                  !slotDrafts[tourId] || setTourSlot.isPending
                                }
                                onClick={() =>
                                  setTourSlot.mutate(
                                    {
                                      tourId: BigInt(tourId),
                                      slot: slotDrafts[tourId],
                                    },
                                    {
                                      onError: () =>
                                        toast.error(
                                          "Couldn't save the viewing time.",
                                        ),
                                    },
                                  )
                                }
                                className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
                              >
                                Set time
                              </button>
                            </span>
                          ) : null}
                        </div>
                        <Link
                          to="/listings/$id"
                          params={{ id: item.listing.id.toString() }}
                          className="font-semibold text-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5 text-sm"
                        >
                          {item.listing.title}
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </Link>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.listing.address.street},{" "}
                          {item.listing.address.city},{" "}
                          {item.listing.address.state}
                        </p>
                        {item.tourRequest.message && (
                          <div className="mt-2 flex gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                              {item.tourRequest.message}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right: actions */}
                      {isPending && (
                        <div className="flex sm:flex-col gap-2 shrink-0 justify-end sm:justify-start">
                          <Button
                            size="sm"
                            className="h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
                            onClick={() =>
                              handleTourAction(tourId, "confirmed")
                            }
                            disabled={updateTourStatusMutation.isPending}
                            data-ocid={`showings.confirm_button.${idx + 1}`}
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            {isConfirming ? "Confirming..." : "Confirm"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs text-destructive border-destructive/30 hover:bg-destructive/5 gap-1.5"
                            onClick={() => handleTourAction(tourId, "declined")}
                            disabled={updateTourStatusMutation.isPending}
                            data-ocid={`showings.cancel_button.${idx + 1}`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            {isDeclining ? "Declining..." : "Decline"}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
