import type { Offer, OfferStatus, PropertyListing } from "@/backend";
import EmptyState from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { OFFER_STATUS_CONFIG, type OfferStatusKey } from "@/utils/statusConfig";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  FileText,
  HandCoins,
  Loader2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { queryKeys } from "../../lib/queryKeys";

function formatPrice(n: bigint | number) {
  return `$${Number(n).toLocaleString()}`;
}

function truncatePrincipal(p: { toString(): string }) {
  const s = p.toString();
  return `${s.slice(0, 8)}...${s.slice(-4)}`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AgentOffersPage() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  const queryClient = useQueryClient();

  // Load agent's listings
  const { data: allListings = [], isLoading: listingsLoading } = useQuery<
    PropertyListing[]
  >({
    queryKey: queryKeys.listings.byAgent(principal?.toString()),
    queryFn: async () => {
      if (!actor) return [];
      const all = await actor.getAllPropertyListings();
      return all.filter(
        (l) =>
          l.listedBy !== undefined &&
          l.listedBy !== null &&
          l.listedBy.toString() === principal?.toString(),
      );
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  // Load offers for all agent listings
  const { data: offers = [], isLoading: offersLoading } = useQuery<Offer[]>({
    queryKey: queryKeys.agent.allOffers(principal?.toString()),
    queryFn: async () => {
      if (!actor || allListings.length === 0) return [];
      const results = await Promise.all(
        allListings.map((l) => actor.getOffersForProperty(l.id)),
      );
      return results.flat();
    },
    enabled: !!actor && allListings.length > 0,
  });

  const listingMap = new Map(allListings.map((l) => [l.id.toString(), l]));

  const updateOfferMutation = useMutation({
    mutationFn: async ({
      offerId,
      status,
    }: { offerId: bigint; status: OfferStatus }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateOfferStatus(offerId, status);
    },
    onSuccess: (_, variables) => {
      // FIX A1: invalidate the correct query key
      queryClient.invalidateQueries({
        queryKey: queryKeys.listings.byAgent(principal?.toString()),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.agent.allOffers(principal?.toString()),
      });
      const label =
        (variables.status as any) === "accepted" ||
        (variables.status as any).__kind__ === "accepted"
          ? "accepted"
          : "rejected";
      toast.success(`Offer ${label}`, {
        description: `The offer has been ${label} and the buyer has been notified.`,
      });
    },
    onError: () => {
      toast.error("Failed to update offer status");
    },
  });

  function handleAccept(offerId: bigint) {
    updateOfferMutation.mutate({
      offerId,
      status: "accepted" as any,
    });
  }

  function handleReject(offerId: bigint) {
    updateOfferMutation.mutate({
      offerId,
      status: "rejected" as any,
    });
  }

  const isLoading = listingsLoading || offersLoading || isFetching;

  return (
    <div className="space-y-8" data-ocid="agent.offers.page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Offers Received
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isLoading
              ? "Loading..."
              : `${offers.length} offer${offers.length !== 1 ? "s" : ""} across ${allListings.length} listing${allListings.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="agent.offers.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <EmptyState
          data-ocid="agent.offers.empty_state"
          icon={FileText}
          title="No offers yet"
          description="When buyers submit offers on your listings, they will appear here for review."
        />
      ) : (
        <div
          className="bg-card border border-border rounded-xl card-shadow overflow-hidden"
          data-ocid="agent.offers.table"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Offer Price</TableHead>
                <TableHead className="hidden md:table-cell">
                  Financing
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                  Closing Date
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                  Contingencies
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offers.map((offer, i) => {
                const listing = listingMap.get(offer.propertyId.toString());
                const statusKey = (
                  typeof offer.status === "string"
                    ? offer.status
                    : ((offer.status as any).__kind__ ?? "pending")
                ) as OfferStatusKey;
                const statusCfg =
                  OFFER_STATUS_CONFIG[statusKey] ?? OFFER_STATUS_CONFIG.pending;
                const isPending = statusKey === "pending";
                const isUpdating =
                  updateOfferMutation.isPending &&
                  updateOfferMutation.variables?.offerId === offer.id;

                return (
                  <TableRow
                    key={offer.id.toString()}
                    data-ocid={`agent.offers.item.${i + 1}`}
                  >
                    <TableCell className="font-medium max-w-[180px]">
                      <p className="truncate text-sm">
                        {listing?.title ?? `Property #${offer.propertyId}`}
                      </p>
                      {listing && (
                        <p className="text-xs text-muted-foreground truncate">
                          {listing.address?.city}, {listing.address?.state}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs text-muted-foreground">
                        {truncatePrincipal(offer.buyerId)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-foreground">
                        {formatPrice(offer.offerPrice)}
                      </span>
                      {listing && (
                        <span
                          className={`block text-xs ${
                            offer.offerPrice > listing.price
                              ? "text-success"
                              : offer.offerPrice < listing.price
                                ? "text-destructive"
                                : "text-muted-foreground"
                          }`}
                        >
                          {offer.offerPrice === listing.price
                            ? "at list"
                            : offer.offerPrice > listing.price
                              ? `+${formatPrice(offer.offerPrice - listing.price)}`
                              : `-${formatPrice(listing.price - offer.offerPrice)}`}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell capitalize text-sm">
                      {offer.financingType || "—"}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">
                      {offer.closingDate || "—"}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {offer.contingencies.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {offer.contingencies.map((c) => (
                            <Badge
                              key={c}
                              variant="outline"
                              className="text-xs capitalize"
                            >
                              {c.replace("_", " ")}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">
                          None
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className={`badge text-xs ${statusCfg.badgeClass}`}>
                        {statusCfg.label}
                      </span>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                      {formatDate(offer.timestamp)}
                    </TableCell>
                    <TableCell className="text-right">
                      {isPending && (
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs text-success border-success/30 hover:bg-success/10 hover:border-success/50"
                            onClick={() => handleAccept(offer.id)}
                            disabled={isUpdating}
                            data-ocid="agent.offers.accept.button"
                          >
                            {isUpdating ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                            )}
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs text-destructive border-destructive/20 hover:bg-destructive/10"
                            onClick={() => handleReject(offer.id)}
                            disabled={isUpdating}
                            data-ocid="agent.offers.reject.button"
                          >
                            {isUpdating ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <XCircle className="w-3 h-3 mr-1" />
                            )}
                            Reject
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
