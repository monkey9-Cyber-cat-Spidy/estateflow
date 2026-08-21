import type { ListingStatus } from "@/backend";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { queryKeys } from "@/lib/queryKeys";
import { formatPrice } from "@/types/listing";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CheckCircle, Eye, Home, Search, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function getStatusKey(status: ListingStatus | Record<string, null>): string {
  if (typeof status === "string") return status;
  return Object.keys(status as Record<string, null>)[0] ?? "active";
}

function TableSkeleton() {
  return (
    <>
      {[1, 2, 3, 4, 5].map((i) => (
        <TableRow key={i}>
          <TableCell>
            <div className="flex items-center gap-3">
              <Skeleton className="w-10 h-8 rounded" />
              <Skeleton className="h-4 w-32" />
            </div>
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-16 rounded-full" />
          </TableCell>
          <TableCell className="hidden md:table-cell">
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell className="hidden lg:table-cell">
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-7 w-20 ml-auto" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function AdminListingsPage() {
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();

  const { data: listings = [], isLoading } = useQuery({
    queryKey: queryKeys.admin.listings(),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPropertyListings();
    },
    enabled: !!actor && !isFetching,
  });

  const { data: allUsers = [], isLoading: usersLoading } = useQuery({
    queryKey: queryKeys.admin.users(),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });

  const agentNameMap = new Map<string, string>();
  for (const entry of allUsers) {
    const principal = entry[0];
    const profile = entry[1];
    if (profile && "name" in profile && typeof profile.name === "string") {
      agentNameMap.set(principal.toString(), profile.name);
    }
  }

  const approveMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateListingStatus(id, "active" as ListingStatus);
    },
    onSuccess: () => {
      toast.success("Listing approved and set to active");
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.listings() });
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all() });
    },
    onError: () => {
      toast.error("Failed to approve listing");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateListingStatus(id, "expired" as ListingStatus);
    },
    onSuccess: () => {
      toast.success("Listing rejected");
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.listings() });
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all() });
    },
    onError: () => {
      toast.error("Failed to reject listing");
    },
  });

  const isPending = approveMutation.isPending || rejectMutation.isPending;

  // Display listings: real data if available, otherwise mock fallback
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const displayListings = listings.length > 0 ? listings : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">All Listings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {isLoading
            ? "Loading..."
            : displayListings
              ? `${displayListings.length} total listings on the platform`
              : "0 total listings on the platform"}
        </p>
      </div>

      {/* Filter row */}
      <div
        className="flex flex-col sm:flex-row gap-3"
        data-ocid="admin.listings.filters"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by address or title..."
            className="pl-9 h-9 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-ocid="admin.listings.search_input"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger
            className="w-full sm:w-40 h-9 text-sm"
            data-ocid="admin.listings.status_filter.select"
          >
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
            <SelectItem value="expired">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div
        className="bg-card border border-border rounded-xl card-shadow overflow-hidden"
        data-ocid="admin.listings.table"
      >
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Property
              </TableHead>
              <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Agent
              </TableHead>
              <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Price
              </TableHead>
              <TableHead className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Status
              </TableHead>
              <TableHead className="hidden md:table-cell text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Type
              </TableHead>
              <TableHead className="hidden lg:table-cell text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Listed
              </TableHead>
              <TableHead className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton />
            ) : !displayListings ? (
              <TableRow>
                <TableCell colSpan={7} className="p-0">
                  <EmptyState
                    icon={Home}
                    title="No listings"
                    description="Property listings will appear here once agents submit them."
                  />
                </TableCell>
              </TableRow>
            ) : (
              displayListings.map((listing, i) => {
                const statusKey = getStatusKey(
                  listing.status as ListingStatus | Record<string, null>,
                );
                const isNotActive = statusKey !== "active";
                const listedDate = new Date(
                  Number(listing.createdAt) / 1_000_000,
                );
                const statusVariant =
                  statusKey === "active"
                    ? "default"
                    : statusKey === "pending"
                      ? "secondary"
                      : "destructive";
                return (
                  <TableRow
                    key={listing.id.toString()}
                    className="hover:bg-primary/5 transition-colors"
                    data-ocid={`admin.listings.row.${i + 1}`}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-8 bg-muted rounded shrink-0 overflow-hidden">
                          {listing.photos[0] ? (
                            <img
                              src={
                                typeof listing.photos[0] === "string"
                                  ? (listing.photos[0] as string)
                                  : (
                                      listing.photos[0] as {
                                        getDirectURL?: () => string;
                                      }
                                    ).getDirectURL?.()
                              }
                              alt={listing.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted" />
                          )}
                        </div>
                        <p className="text-sm font-semibold text-foreground truncate max-w-[160px]">
                          {listing.title}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {usersLoading ? (
                        <Skeleton className="h-4 w-24" />
                      ) : listing.listedBy ? (
                        (() => {
                          const name = agentNameMap.get(
                            listing.listedBy.toString(),
                          );
                          return name?.trim() ? name : "Unknown Agent";
                        })()
                      ) : (
                        "Unknown Agent"
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-semibold">
                        {formatPrice(
                          Number(listing.price),
                          listing.listingType as "sale" | "rent",
                        )}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={statusVariant}
                        className="capitalize text-xs"
                      >
                        {statusKey}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground capitalize">
                      {listing.propertyType.__kind__}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {listedDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {isNotActive && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 px-2 text-xs border-success/30 text-success hover:bg-success/10"
                              onClick={() => approveMutation.mutate(listing.id)}
                              disabled={isPending}
                              data-ocid={`admin.listings.confirm_button.${i + 1}`}
                            >
                              <CheckCircle className="w-3.5 h-3.5 mr-1" />
                              Approve
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              className="h-7 px-2 text-xs"
                              onClick={() => rejectMutation.mutate(listing.id)}
                              disabled={isPending}
                              data-ocid={`admin.listings.delete_button.${i + 1}`}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          asChild
                          data-ocid={`listings.table.row.view_button.${i + 1}`}
                        >
                          <Link
                            to="/listings/$id"
                            params={{ id: listing.id.toString() }}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
