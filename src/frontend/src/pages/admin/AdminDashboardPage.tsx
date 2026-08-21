import type { AgentApplication, ListingStatus } from "@/backend";
import {
  ListingRowSkeleton,
  RowSkeletonList,
  UserRowSkeleton,
} from "@/components/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import StatCard from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useActor } from "@/hooks/useActor";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { queryKeys } from "../../lib/queryKeys";

const chartConfig = {
  listings: { label: "New Listings", color: "var(--primary)" },
  users: { label: "New Users", color: "var(--muted-foreground)" },
};

// ---- Pending Applications list with per-card inline reject confirm ----
type RejectMutation = {
  mutate: (args: { id: bigint; reason: string | null }) => void;
  isPending: boolean;
};

type ApproveMutation = {
  mutate: (id: bigint) => void;
  isPending: boolean;
};

function ApplicationCard({
  app,
  index,
  approveAppMutation,
  rejectAppMutation,
}: {
  app: AgentApplication;
  index: number;
  approveAppMutation: ApproveMutation;
  rejectAppMutation: RejectMutation;
}) {
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  function handleRejectConfirm() {
    rejectAppMutation.mutate({
      id: app.id,
      reason: rejectReason.trim() || null,
    });
  }

  function handleCancel() {
    setRejectMode(false);
    setRejectReason("");
  }

  const brokerage = app.brokerage || undefined;
  const licenseNumber = app.licenseNumber || undefined;
  const message = app.message || undefined;

  return (
    <div
      className="flex items-start gap-4 p-5"
      data-ocid={`admin.agent_applications.item.${index + 1}`}
    >
      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
        <UserCheck className="w-4 h-4 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground">
              {app.name || "Unnamed Applicant"}
            </p>
            {app.email && (
              <p className="text-xs text-muted-foreground">{app.email}</p>
            )}
            {brokerage && (
              <p className="text-xs text-muted-foreground">{brokerage}</p>
            )}
            {licenseNumber && (
              <p className="text-xs text-muted-foreground font-mono">
                License: {licenseNumber}
              </p>
            )}
            {message && (
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                {message}
              </p>
            )}
          </div>
          {!rejectMode && (
            <div className="flex gap-2 shrink-0">
              <Button
                size="sm"
                className="h-8 gap-1.5 bg-success/15 text-success-foreground hover:bg-success/25 border border-success/30"
                variant="outline"
                onClick={() => approveAppMutation.mutate(app.id)}
                disabled={
                  approveAppMutation.isPending || rejectAppMutation.isPending
                }
                data-ocid={`admin.agent_applications.confirm_button.${index + 1}`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 text-destructive hover:bg-destructive/10 border-destructive/30"
                onClick={() => setRejectMode(true)}
                disabled={
                  approveAppMutation.isPending || rejectAppMutation.isPending
                }
                data-ocid={`admin.agent_applications.delete_button.${index + 1}`}
              >
                <XCircle className="w-3.5 h-3.5" />
                Reject
              </Button>
            </div>
          )}
        </div>

        {/* Inline reject confirm — no modal */}
        {rejectMode && (
          <div
            className="mt-3 space-y-2"
            data-ocid={`admin.agent_applications.reject_panel.${index + 1}`}
          >
            <input
              type="text"
              placeholder="Optional rejection reason…"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full text-sm border border-border rounded-md px-3 py-2 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              data-ocid={`admin.agent_applications.reject_reason.${index + 1}`}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="destructive"
                className="h-8 text-xs"
                onClick={handleRejectConfirm}
                disabled={rejectAppMutation.isPending}
                data-ocid={`admin.agent_applications.reject_confirm_button.${index + 1}`}
              >
                {rejectAppMutation.isPending ? "Rejecting…" : "Confirm Reject"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={handleCancel}
                disabled={rejectAppMutation.isPending}
                data-ocid={`admin.agent_applications.cancel_button.${index + 1}`}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PendingApplicationsList({
  applications,
  isLoading,
  approveAppMutation,
  rejectAppMutation,
}: {
  applications: AgentApplication[];
  isLoading: boolean;
  approveAppMutation: ApproveMutation;
  rejectAppMutation: RejectMutation;
}) {
  if (isLoading) {
    return (
      <div
        className="bg-card border border-border rounded-xl card-shadow p-4"
        data-ocid="admin.agent_applications.loading_state"
      >
        <RowSkeletonList count={2} height="h-16" />
      </div>
    );
  }
  if (applications.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl card-shadow overflow-hidden">
        <EmptyState
          icon={UserCheck}
          title="No pending applications"
          description="Agent applications submitted by users will appear here for your review."
        />
      </div>
    );
  }
  return (
    <div
      className="bg-card border border-border rounded-xl card-shadow overflow-hidden"
      data-ocid="admin.agent_applications.list"
    >
      <div className="divide-y divide-border">
        {applications.map((app, i) => (
          <ApplicationCard
            key={app.id.toString()}
            app={app}
            index={i}
            approveAppMutation={approveAppMutation}
            rejectAppMutation={rejectAppMutation}
          />
        ))}
      </div>
    </div>
  );
}

function getStatusKey(status: ListingStatus | Record<string, null>): string {
  if (typeof status === "string") return status;
  return Object.keys(status as Record<string, null>)[0] ?? "active";
}

export default function AdminDashboardPage() {
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();

  const { data: allListings = [], isLoading: listingsLoading } = useQuery({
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

  const { data: pendingApplications = [], isLoading: appsLoading } = useQuery({
    queryKey: queryKeys.admin.pendingApps(),
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getPendingAgentApplications();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });

  const approveAppMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.approveAgentApplication(id);
    },
    onSuccess: () => {
      toast.success("Agent application approved — user role updated to Agent");
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.pendingApps(),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.users() });
    },
    onError: () => toast.error("Failed to approve application"),
  });

  const rejectAppMutation = useMutation({
    mutationFn: async ({
      id,
      reason,
    }: { id: bigint; reason: string | null }) => {
      if (!actor) throw new Error("Not connected");
      await actor.rejectAgentApplication(id, reason);
    },
    onSuccess: () => {
      toast.success("Agent application rejected");
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.pendingApps(),
      });
    },
    onError: () => toast.error("Failed to reject application"),
  });

  const pendingListings = allListings.filter(
    (l) =>
      getStatusKey(l.status as ListingStatus | Record<string, null>) ===
      "pending",
  );

  const isChartEmpty = useMemo(
    () => allListings.length === 0 && allUsers.length === 0,
    [allListings, allUsers],
  );

  const approveMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateListingStatus(id, "active" as ListingStatus);
    },
    onSuccess: () => {
      toast.success("Listing approved");
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.listings() });
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all() });
    },
    onError: () => toast.error("Failed to approve listing"),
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
    onError: () => toast.error("Failed to reject listing"),
  });

  const derivedChartData = useMemo(() => {
    if (isChartEmpty) return [];
    const now = Date.now();
    const months: { month: string; listings: number; users: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now - i * 30 * 24 * 60 * 60 * 1000);
      const label = d.toLocaleString("en-US", { month: "short" });
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const listingCount = allListings.filter((l) => {
        const created = new Date(Number(l.createdAt) / 1_000_000);
        return (
          `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}` ===
          monthStr
        );
      }).length;
      const userCount = allUsers.filter(([, profile]) => {
        const created = new Date(
          Number((profile as { createdAt?: bigint }).createdAt ?? 0n) /
            1_000_000,
        );
        return (
          `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}` ===
          monthStr
        );
      }).length;
      months.push({ month: label, listings: listingCount, users: userCount });
    }
    return months;
  }, [allListings, allUsers, isChartEmpty]);

  const isMutating = approveMutation.isPending || rejectMutation.isPending;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Platform Overview
        </h1>
        <p className="text-muted-foreground mt-1">
          Monitor and manage the platform
        </p>
      </div>

      {/* Stats — 6 cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          icon={Users}
          label="Total Users"
          value={usersLoading ? "…" : allUsers.length}
          change="All time"
          changeType="positive"
        />
        <StatCard
          icon={Building2}
          label="Active Listings"
          value={
            listingsLoading
              ? "…"
              : allListings.filter(
                  (l) =>
                    getStatusKey(
                      l.status as ListingStatus | Record<string, null>,
                    ) === "active",
                ).length
          }
          change="Platform total"
          changeType="positive"
        />
        <StatCard
          icon={AlertTriangle}
          label="Pending Applications"
          value={appsLoading ? "…" : pendingApplications.length}
          change="Needs review"
          changeType={pendingApplications.length > 0 ? "negative" : "neutral"}
        />
        <StatCard
          icon={ShieldCheck}
          label="Listings This Month"
          value={(() => {
            if (listingsLoading) return "…";
            const now = Date.now();
            const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
            return allListings.filter((l) => {
              const created = Number(l.createdAt) / 1_000_000;
              return created >= thirtyDaysAgo;
            }).length;
          })()}
          change="Last 30 days"
          changeType="positive"
        />
        <StatCard
          icon={UserCheck}
          label="New Users This Week"
          value={(() => {
            if (usersLoading) return "…";
            const now = Date.now();
            const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
            return allUsers.filter(([, profile]) => {
              const created =
                Number((profile as { createdAt?: bigint }).createdAt ?? 0n) /
                1_000_000;
              return created >= sevenDaysAgo;
            }).length;
          })()}
          change="Last 7 days"
          changeType="positive"
        />
        <StatCard
          icon={CheckCircle2}
          label="Pending Reviews"
          value={listingsLoading ? "…" : pendingListings.length}
          change={pendingListings.length > 0 ? "Needs attention" : "All clear"}
          changeType={pendingListings.length > 0 ? "negative" : "positive"}
        />
      </div>

      {/* Pending Applications — always visible section */}
      <div
        className="bg-card rounded-xl border border-border/50 shadow-sm p-5"
        data-ocid="admin.agent_applications.panel"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-semibold text-foreground">
              Agent Applications
            </h2>
            {!appsLoading && pendingApplications.length > 0 && (
              <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                {pendingApplications.length}
              </span>
            )}
          </div>
        </div>
        <PendingApplicationsList
          applications={pendingApplications}
          isLoading={appsLoading}
          approveAppMutation={approveAppMutation}
          rejectAppMutation={rejectAppMutation}
        />
      </div>

      {/* Recent Users */}
      <div
        className="bg-card rounded-xl border border-border/50 shadow-sm p-5"
        data-ocid="admin.users.panel"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Recent Users
          </h2>
          <Link
            to="/admin/users"
            className="text-sm text-primary hover:underline"
            data-ocid="admin.users.link"
          >
            View all
          </Link>
        </div>
        {usersLoading ? (
          <div className="space-y-3" data-ocid="admin.users.loading_state">
            <UserRowSkeleton />
            <UserRowSkeleton />
            <UserRowSkeleton />
          </div>
        ) : allUsers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users yet"
            description="Users who sign up for EstateFlow will appear here."
            data-ocid="admin.users.empty_state"
          />
        ) : (
          <div className="space-y-1" data-ocid="admin.users.list">
            {allUsers.slice(0, 8).map(([principalId, profile], i) => {
              const name =
                (profile as { name?: string }).name ?? "Unknown User";
              const email = (profile as { email?: string }).email ?? "";
              const rawRole = (profile as { role?: unknown }).role;
              const role =
                typeof rawRole === "string"
                  ? rawRole
                  : (Object.keys(rawRole as Record<string, null>)[0] ?? "user");
              const createdAtBig = (profile as { createdAt?: bigint })
                .createdAt;
              const joined = createdAtBig
                ? new Date(Number(createdAtBig) / 1_000_000).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric", year: "numeric" },
                  )
                : "—";
              return (
                <div
                  key={principalId.toString()}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-muted/40 transition-colors"
                  data-ocid={`admin.users.item.${i + 1}`}
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-semibold text-primary">
                      {name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {email || `${principalId.toString().slice(0, 16)}...`}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs shrink-0 capitalize"
                  >
                    {role}
                  </Badge>
                  <span className="text-xs text-muted-foreground shrink-0 hidden sm:block">
                    {joined}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Listings */}
      <div
        className="bg-card rounded-xl border border-border/50 shadow-sm p-5"
        data-ocid="admin.listings.recent.panel"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Recent Listings
          </h2>
          <Link
            to="/admin/listings"
            className="text-sm text-primary hover:underline"
            data-ocid="admin.listings.recent.link"
          >
            View all
          </Link>
        </div>
        {listingsLoading ? (
          <div
            className="space-y-3"
            data-ocid="admin.listings.recent.loading_state"
          >
            <ListingRowSkeleton />
            <ListingRowSkeleton />
            <ListingRowSkeleton />
          </div>
        ) : allListings.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No listings yet"
            description="Properties listed on the platform will appear here."
            data-ocid="admin.listings.recent.empty_state"
          />
        ) : (
          <div className="space-y-1" data-ocid="admin.listings.recent.list">
            {[...allListings]
              .sort((a, b) => Number(b.id) - Number(a.id))
              .slice(0, 8)
              .map((listing, i) => {
                const isEven = i % 2 === 0;
                const statusKey = getStatusKey(
                  listing.status as ListingStatus | Record<string, null>,
                );
                const agentPrincipal = listing.listedBy?.toString() ?? "";
                const agentUser = allUsers.find(
                  ([p]) => p.toString() === agentPrincipal,
                );
                const resolvedAgentName = agentUser
                  ? ((agentUser[1] as { name?: string }).name ??
                    `${agentPrincipal.slice(0, 8)}...`)
                  : agentPrincipal
                    ? `${agentPrincipal.slice(0, 10)}...`
                    : "—";
                const photo =
                  listing.photos && listing.photos.length > 0
                    ? listing.photos[0].getDirectURL()
                    : null;
                return (
                  <div
                    key={listing.id.toString()}
                    className={`flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-muted/40 transition-colors ${!isEven ? "bg-muted/30" : ""}`}
                    data-ocid={`admin.listings.recent.item.${i + 1}`}
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt={listing.title}
                        className="w-10 h-10 rounded-md object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {listing.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        by {resolvedAgentName}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-primary shrink-0">
                      ${Number(listing.price).toLocaleString()}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-xs shrink-0 capitalize"
                    >
                      {statusKey}
                    </Badge>
                    <span className="text-xs text-muted-foreground shrink-0 hidden sm:block">
                      {new Date(
                        Number(listing.createdAt) / 1_000_000,
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Listings Pending Review */}
      <div
        className="bg-card rounded-xl border border-border/50 shadow-sm p-5"
        data-ocid="admin.listings.pending.panel"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Listings Pending Review
          </h2>
        </div>
        <div className="divide-y divide-border">
          {listingsLoading ? (
            <div
              className="space-y-3 py-2"
              data-ocid="admin.listings.loading_state"
            >
              <RowSkeletonList count={3} />
            </div>
          ) : pendingListings.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No listings pending review"
              description="New listings that need approval before going live will appear here."
              actionLabel="View All Listings"
              actionHref="/admin/listings"
              data-ocid="admin.listings.pending.empty_state"
            />
          ) : (
            pendingListings.map((listing, i) => (
              <div
                key={listing.id.toString()}
                className="flex items-center justify-between gap-4 py-3"
                data-ocid={`admin.listings.item.${i + 1}`}
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {listing.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {listing.address?.city}, {listing.address?.state} · $
                    {Number(listing.price).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-8 border-success/30 text-success hover:bg-success/10"
                    disabled={isMutating}
                    onClick={() => approveMutation.mutate(listing.id)}
                    data-ocid={`admin.listings.confirm_button.${i + 1}`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="text-xs h-8 gap-1"
                    disabled={isMutating}
                    onClick={() => rejectMutation.mutate(listing.id)}
                    data-ocid={`admin.listings.delete_button.${i + 1}`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Platform Growth Chart */}
      <div className="bg-card rounded-xl border border-border/50 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-foreground">
            Platform Growth
          </h2>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" />
              Listings
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-muted-foreground inline-block" />
              Users
            </span>
          </div>
        </div>
        <ChartContainer config={chartConfig} className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={derivedChartData}
              margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip
                content={<ChartTooltipContent />}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  color: "var(--foreground)",
                  borderRadius: "var(--radius)",
                  fontSize: "0.8125rem",
                }}
              />
              <Bar
                dataKey="listings"
                fill="var(--primary)"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="users"
                fill="var(--muted-foreground)"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  );
}
