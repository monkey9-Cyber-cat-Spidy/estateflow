import type { ListingStats, PropertyListing } from "@/backend";
import { Price, compactMoney } from "@/components/console/Price";
import { listingFlag } from "@/components/console/tone";
import { EmptyState } from "@/components/kit/EmptyState";
import { type FilterTab, FilterTabs } from "@/components/kit/FilterTabs";
import { PageHeader } from "@/components/kit/PageHeader";
import { StatusPill } from "@/components/kit/StatusPill";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { adaptBackendListing } from "@/hooks/useBackendListings";
import { useAgentStats, useMyListings } from "@/hooks/useConsoleData";
import { cn } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bath,
  BedDouble,
  ExternalLink,
  Home,
  MoreHorizontal,
  Pencil,
  Plus,
  Ruler,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { queryKeys } from "../../lib/queryKeys";

type ListingStatusKey = "active" | "pending" | "sold" | "rented" | "expired";

const NEW_WINDOW_DAYS = 7;

/** Board flag pill (top-left of the photo), mapped from real listing state. */
function flagFor(listing: PropertyListing, isNew: boolean) {
  return listingFlag(
    listing.status as string,
    isNew,
    (listing.listingType as string) === "rent",
  );
}

const STATUS_ACTIONS: Array<{ status: ListingStatusKey; label: string }> = [
  { status: "active", label: "Mark active" },
  { status: "pending", label: "Mark under offer" },
  { status: "sold", label: "Mark sold" },
  { status: "rented", label: "Mark let" },
];

export default function AgentListingsPage() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<bigint | null>(null);
  const [tab, setTab] = useState("all");

  const { data: myListings = [], isLoading: listingsLoading } = useMyListings();
  const { data: statsArray = [] } = useAgentStats();
  const statsMap = new Map(statsArray.map((s) => [s.propertyId.toString(), s]));

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: { id: bigint; status: ListingStatusKey }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateListingStatus(id, status as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.listings.byAgent(principal?.toString()),
      });
      toast.success("Listing status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: bigint) => {
      // No direct delete endpoint; update to expired as workaround
      if (!actor) throw new Error("Not connected");
      await actor.updateListingStatus(id, "expired" as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.listings.byAgent(principal?.toString()),
      });
      setPendingDelete(null);
      toast.success("Listing removed");
    },
    onError: () => {
      toast.error("Failed to delete listing");
      setPendingDelete(null);
    },
  });

  const isLoading = listingsLoading || isFetching;

  // Header crumb + tabs are derived from the real set (no fabricated figures).
  const counts = {
    all: myListings.length,
    active: 0,
    pending: 0,
    sold: 0,
    rented: 0,
    expired: 0,
  };
  let liveValue = 0;
  for (const l of myListings) {
    const s = l.status as string as ListingStatusKey;
    counts[s] += 1;
    if (s === "active" || s === "pending") liveValue += Number(l.price);
  }

  const tabs: FilterTab[] = [
    { value: "all", label: "All", count: counts.all },
    { value: "active", label: "Active", count: counts.active },
    { value: "pending", label: "Under offer", count: counts.pending },
    { value: "sold", label: "Sold", count: counts.sold },
    { value: "rented", label: "Let", count: counts.rented },
    { value: "expired", label: "Off market", count: counts.expired },
  ];

  const visible =
    tab === "all"
      ? myListings
      : myListings.filter((l) => (l.status as string) === tab);

  const crumb = isLoading
    ? "Loading…"
    : counts.all === 0
      ? "No listings yet"
      : `${counts.active} live · ${counts.pending} under offer · ${compactMoney(liveValue)} total value`;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Listings"
        crumb={crumb}
        actions={
          <Button asChild className="gap-1.5" data-ocid="agent.primary_button">
            <Link to="/agent/listings/create">
              <Plus className="h-4 w-4" /> New listing
            </Link>
          </Button>
        }
      />

      {counts.all > 0 && (
        <FilterTabs
          variant="toolbar"
          tabs={tabs}
          value={tab}
          onChange={setTab}
          aria-label="Filter listings"
        />
      )}

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <AlertDialogContent data-ocid="agent.listings.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove listing?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the listing as expired and hide it from public
              search results.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="agent.listings.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                pendingDelete !== null && deleteMutation.mutate(pendingDelete)
              }
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="agent.listings.delete.confirm_button"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-72 w-full rounded-card" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-card border border-border bg-card p-10">
          <EmptyState
            icon={<Home />}
            title={
              counts.all === 0 ? "No listings yet" : "Nothing in this view"
            }
            description={
              counts.all === 0
                ? "Create your first listing to get started"
                : "No listings match this filter"
            }
            action={
              counts.all === 0
                ? {
                    label: "Create listing",
                    variant: "primary",
                    onClick: () => navigate({ to: "/agent/listings/create" }),
                  }
                : undefined
            }
          />
        </div>
      ) : (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          data-ocid="agent.listings.catalog"
        >
          {visible.map((listing, i) => {
            const stats = statsMap.get(listing.id.toString());
            const adapted = adaptBackendListing(listing);
            const daysOnMarket = adapted.daysOnMarket ?? 0;
            const photo = adapted.images?.[0];
            const flag = flagFor(listing, daysOnMarket <= NEW_WINDOW_DAYS);
            const stale = daysOnMarket > 60;
            return (
              <div
                key={listing.id.toString()}
                className="group flex flex-col overflow-hidden rounded-card border border-border bg-card shadow-sm transition-shadow hover:shadow-medium"
                data-ocid={`agent.listings.card.${i + 1}`}
              >
                {/* Photo — the catalog's signature (board: ~58% of the card) */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  {photo && (
                    <img
                      src={photo}
                      alt={listing.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute left-2.5 top-2.5">
                    <StatusPill tone={flag.tone}>{flag.label}</StatusPill>
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label="Listing actions"
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-card/90 text-primary shadow-sm hover:bg-card focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        data-ocid={`agent.listings.actions.${i + 1}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem asChild>
                        <Link
                          to="/agent/listings/edit/$id"
                          params={{ id: listing.id.toString() }}
                        >
                          <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          to="/listings/$id"
                          params={{ id: listing.id.toString() }}
                        >
                          <ExternalLink className="mr-2 h-3.5 w-3.5" /> View
                          public page
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {STATUS_ACTIONS.filter(
                        (a) => a.status !== (listing.status as string),
                      ).map((a) => (
                        <DropdownMenuItem
                          key={a.status}
                          onSelect={() =>
                            updateStatusMutation.mutate({
                              id: listing.id,
                              status: a.status,
                            })
                          }
                        >
                          {a.label}
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onSelect={() => setPendingDelete(listing.id)}
                      >
                        <Trash2 className="mr-2 h-3.5 w-3.5" /> Remove
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Meta */}
                <Link
                  to="/agent/listings/edit/$id"
                  params={{ id: listing.id.toString() }}
                  className="flex flex-1 flex-col gap-0.5 px-3.5 pb-3 pt-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <Price amount={listing.price} className="text-base" />
                  <p className="truncate text-[12.5px] font-semibold text-foreground">
                    {listing.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {listing.address?.street}, {listing.address?.city}
                  </p>
                  <div className="mt-1 flex items-center gap-2.5 text-[11.5px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BedDouble className="h-3 w-3" />
                      {Number(listing.bedrooms)} bed
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="h-3 w-3" />
                      {Number(listing.bathrooms)} bath
                    </span>
                    <span className="flex items-center gap-1">
                      <Ruler className="h-3 w-3" />
                      {Number(listing.squareFeet).toLocaleString()} sqft
                    </span>
                  </div>
                  {/* Hairline status line — real figures only */}
                  <p className="mt-2 border-t border-border pt-2 text-[11px] text-muted-foreground">
                    {adapted.propertyType && (
                      <span className="capitalize">{adapted.propertyType}</span>
                    )}
                    {" · "}
                    <b
                      className={cn(
                        "font-semibold",
                        stale ? "text-warning-foreground" : "text-foreground",
                      )}
                    >
                      {daysOnMarket}d on market
                    </b>
                    {stats && (
                      <>
                        {" · "}
                        <b className="font-semibold text-foreground">
                          {Number(stats.offerCount)}{" "}
                          {Number(stats.offerCount) === 1 ? "offer" : "offers"}
                        </b>
                        {" · "}
                        {Number(stats.inquiryCount)}{" "}
                        {Number(stats.inquiryCount) === 1
                          ? "enquiry"
                          : "enquiries"}
                      </>
                    )}
                  </p>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
