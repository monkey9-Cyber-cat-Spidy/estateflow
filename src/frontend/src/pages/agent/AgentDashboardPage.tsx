import { TourRequestStatus } from "@/backend";
import { ListingRowSkeleton, RowSkeletonList } from "@/components/Skeleton";
import WatchdogStrip from "@/components/console/WatchdogStrip";
import EmptyState from "@/components/ui/EmptyState";
import StatCard from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import { adaptBackendListing } from "@/hooks/useBackendListings";
import { queryKeys } from "@/lib/queryKeys";
import { formatTourDate } from "@/utils/formatters";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart2,
  Building2,
  Calendar,
  CalendarDays,
  Clock,
  HandCoins,
  Inbox,
  MessageSquare,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type OpenHouseForm = {
  date: string;
  time: string;
  durationHours: string;
  notes: string;
};

const initialForm: OpenHouseForm = {
  date: "",
  time: "",
  durationHours: "1",
  notes: "",
};

type DisplayInquiry = {
  id: string;
  name: string;
  property: string;
  date: string;
  status: "active" | "pending";
};

// Read-state is now tracked in the backend via markInquiryRead endpoint.
// We keep a local optimistic Set to avoid a full refetch on every click.

type InlineOpenHousePanelProps = {
  listingId: string;
  listingTitle: string;
  index: number;
  form: OpenHouseForm;
  setForm: React.Dispatch<React.SetStateAction<OpenHouseForm>>;
  submitting: boolean;
  createdEvents: Array<{
    listingId: string;
    date: string;
    time: string;
    durationHours: string;
    notes: string;
  }>;
  setCreatedEvents: React.Dispatch<
    React.SetStateAction<
      Array<{
        listingId: string;
        date: string;
        time: string;
        durationHours: string;
        notes: string;
      }>
    >
  >;
  onCollapse: () => void;
  onSubmit: (e: React.FormEvent) => void;
};

function InlineOpenHousePanel({
  listingId,
  listingTitle,
  index: i,
  form,
  setForm,
  submitting,
  createdEvents,
  setCreatedEvents,
  onCollapse,
  onSubmit,
}: InlineOpenHousePanelProps) {
  const listingEvents = createdEvents.filter((e) => e.listingId === listingId);
  return (
    <div
      className="mt-1 mx-3 mb-2 p-4 rounded-xl border border-border/60 bg-muted/20 space-y-4"
      data-ocid={`agent.open_house.panel.${i + 1}`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-primary" />
          Open Houses — {listingTitle}
        </p>
        <button
          type="button"
          onClick={onCollapse}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          data-ocid={`agent.open_house.collapse_button.${i + 1}`}
        >
          Collapse
        </button>
      </div>

      {listingEvents.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Scheduled
          </p>
          {listingEvents.map((ev, evIdx) => (
            <div
              key={`${ev.date}-${ev.time}-${evIdx}`}
              className="flex items-start gap-3 p-3 bg-card rounded-lg border border-border/40"
              data-ocid={`agent.open_house.item.${evIdx + 1}`}
            >
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <CalendarDays className="w-3.5 h-3.5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {ev.date} at {ev.time}
                </p>
                <p className="text-xs text-muted-foreground">
                  Duration: {ev.durationHours}h
                </p>
                {ev.notes && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {ev.notes}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setCreatedEvents((prev) =>
                    prev.filter(
                      (e) =>
                        !(
                          e.listingId === listingId &&
                          e.date === ev.date &&
                          e.time === ev.time
                        ),
                    ),
                  )
                }
                className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                data-ocid={`agent.open_house.delete_button.${evIdx + 1}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {listingEvents.length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title="No open houses scheduled"
          description="Use the form below to schedule the first open house for this listing."
          data-ocid="agent.open_house.empty_state"
        />
      )}

      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Schedule New
        </p>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor={`oh-date-${i}`} className="text-xs">
                Date *
              </Label>
              <Input
                id={`oh-date-${i}`}
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
                min={new Date().toISOString().split("T")[0]}
                data-ocid="agent.open_house.date.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`oh-time-${i}`} className="text-xs">
                Time *
              </Label>
              <Input
                id={`oh-time-${i}`}
                type="time"
                value={form.time}
                onChange={(e) =>
                  setForm((p) => ({ ...p, time: e.target.value }))
                }
                data-ocid="agent.open_house.time.input"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`oh-duration-${i}`} className="text-xs">
              Duration (hours)
            </Label>
            <Input
              id={`oh-duration-${i}`}
              type="number"
              min={0.5}
              max={8}
              step={0.5}
              value={form.durationHours}
              onChange={(e) =>
                setForm((p) => ({ ...p, durationHours: e.target.value }))
              }
              data-ocid="agent.open_house.duration.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`oh-notes-${i}`} className="text-xs">
              Notes (optional)
            </Label>
            <Textarea
              id={`oh-notes-${i}`}
              placeholder="Light refreshments provided. Please RSVP in advance."
              rows={2}
              value={form.notes}
              onChange={(e) =>
                setForm((p) => ({ ...p, notes: e.target.value }))
              }
              data-ocid="agent.open_house.notes.textarea"
            />
          </div>
          <Button
            type="submit"
            size="sm"
            className="w-full gap-1.5"
            disabled={submitting}
            data-ocid="agent.open_house.submit_button"
          >
            <Clock className="w-3.5 h-3.5" />
            {submitting ? "Saving..." : "Create Open House"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function AgentDashboardPage() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Optimistic local set — updated immediately on click, backend call fires async
  const [optimisticRead, setOptimisticRead] = useState<Set<string>>(new Set());

  // Optimistic tour status — keyed by tour id, value is the new status string
  const [optimisticTourStatus, setOptimisticTourStatus] = useState<
    Record<string, string>
  >({});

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
        status === "confirmed" ? "Tour confirmed." : "Tour cancelled.",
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

  const markReadMutation = useMutation({
    mutationFn: async (inquiryId: string) => {
      if (!actor) return;
      await actor.markInquiryRead(BigInt(inquiryId));
    },
    onSuccess: () => {
      // Invalidate so the badge count updates
      queryClient.invalidateQueries({
        queryKey: queryKeys.agent.inquiries(principal?.toString()),
      });
    },
  });

  function handleMarkRead(id: string) {
    // Update optimistic state immediately for snappy UI
    setOptimisticRead((prev) => new Set([...prev, id]));
    // Fire backend call
    markReadMutation.mutate(id);
  }

  // ── React Query hooks for all backend data ─────────────────────────────────
  const principalStr = principal?.toString();

  const { data: callerProfile } = useQuery({
    queryKey: queryKeys.user.profile(principalStr ?? ""),
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const agentName = callerProfile?.name || "Agent";

  const { data: allListings = [], isLoading: listingsLoading } = useQuery({
    queryKey: queryKeys.listings.all(),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPropertyListings();
    },
    enabled: !!actor && !isFetching,
  });

  const { data: agentStats = [], isLoading: statsLoading } = useQuery({
    queryKey: queryKeys.agent.stats(),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getListingStatsForAgent();
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const { data: agentTours = [], isLoading: toursLoading } = useQuery({
    queryKey: queryKeys.agent.showings(principalStr),
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getTourRequestsByAgent();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  const { data: rawInquiries = [], isLoading: inquiriesLoading } = useQuery({
    queryKey: queryKeys.agent.inquiries(principal?.toString()),
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getInquiriesForAgentCaller();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  // ── Derived values ──────────────────────────────────────────────────────────
  const myListings = allListings
    .filter((bl) => bl.listedBy?.toString() === principalStr)
    .slice(0, 5)
    .map(adaptBackendListing);

  const totalViews = agentStats.reduce(
    (sum, s) => sum + Number(s.viewCount),
    0,
  );
  const totalOffers = agentStats.reduce(
    (sum, s) => sum + Number(s.offerCount),
    0,
  );

  const isStatsLoading = listingsLoading || statsLoading;

  const listingTitleMap: Record<string, string> = {};
  for (const bl of allListings.filter(
    (l) => l.listedBy?.toString() === principalStr,
  )) {
    listingTitleMap[bl.id.toString()] = bl.title;
  }

  const displayTours = agentTours.slice(0, 5).map((t) => {
    const statusVal =
      typeof t.status === "string"
        ? t.status
        : (Object.keys(t.status as object)[0] ?? "pending");
    // requestedDate is an ISO date string (e.g. "2025-01-15"), not a timestamp
    const dt = new Date(t.requestedDate);
    const dateLabel = formatTourDate(dt);
    return {
      id: t.id.toString(),
      property:
        listingTitleMap[t.propertyId.toString()] ??
        `Property #${t.propertyId.toString()}`,
      buyer: `Buyer ${t.userId?.toString().slice(0, 4) ?? "—"}`,
      datetime: dateLabel,
      status: statusVal,
    };
  });

  // Also build a name map for inquiry buyer display using user profile
  const recentInquiries: DisplayInquiry[] = rawInquiries
    .slice(0, 5)
    .map((iwr) => ({
      id: iwr.inquiry.id.toString(),
      name: `Buyer ${iwr.inquiry.userId.toString().slice(0, 4)}`,
      property:
        listingTitleMap[iwr.inquiry.propertyId.toString()] ??
        `Listing #${iwr.inquiry.propertyId}`,
      date: new Date(
        Number(iwr.inquiry.timestamp) / 1_000_000,
      ).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      status: "active" as const,
    }));

  // ── Open house state ────────────────────────────────────────────────────────
  const [openHouseExpandedId, setOpenHouseExpandedId] = useState<string | null>(
    null,
  );
  const [form, setForm] = useState<OpenHouseForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [createdEvents, setCreatedEvents] = useState<
    Array<{
      listingId: string;
      date: string;
      time: string;
      durationHours: string;
      notes: string;
    }>
  >([]);

  // Load persisted open house events from backend
  const { data: backendOpenHouses = [] } = useQuery({
    queryKey: queryKeys.agent.openHouses(principal?.toString()),
    queryFn: async () => {
      if (!actor) return [];
      try {
        const events = await actor.getOpenHouseEventsByAgent();
        return events.map((ev) => {
          const ms = Number(ev.date) / 1_000_000;
          const dt = new Date(ms);
          const dateStr = dt.toISOString().slice(0, 10);
          const hours = dt.getHours().toString().padStart(2, "0");
          const mins = dt.getMinutes().toString().padStart(2, "0");
          return {
            listingId: ev.propertyId.toString(),
            date: dateStr,
            time: `${hours}:${mins}`,
            durationHours: String(Number(ev.durationMinutes) / 60),
            notes: ev.notes ?? "",
          };
        });
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!principal,
  });

  // Merge backend events with locally created ones (deduped by date+time+listingId)
  const allOpenHouseEvents = [
    ...backendOpenHouses,
    ...createdEvents.filter(
      (ce) =>
        !backendOpenHouses.some(
          (be) =>
            be.listingId === ce.listingId &&
            be.date === ce.date &&
            be.time === ce.time,
        ),
    ),
  ];

  function toggleOpenHousePanel(listingId: string) {
    setOpenHouseExpandedId((prev) => {
      if (prev === listingId) return null;
      setForm(initialForm);
      return listingId;
    });
  }

  async function handleCreateOpenHouse(e: React.FormEvent) {
    e.preventDefault();
    if (!form.date || !form.time) {
      toast.error("Please set a date and time for the open house.");
      return;
    }
    if (!actor || !openHouseExpandedId || !principal) {
      toast.error("You need to be signed in to schedule an open house.");
      return;
    }
    let propertyId: bigint;
    try {
      propertyId = BigInt(openHouseExpandedId);
    } catch {
      toast.error("Couldn't determine which listing this open house is for.");
      return;
    }
    setSubmitting(true);
    try {
      const dateTime = new Date(`${form.date}T${form.time}`);
      const durationMins = Math.round(Number(form.durationHours) * 60);
      await actor.createOpenHouseEvent({
        id: 0n,
        propertyId,
        agent: principal as unknown as Parameters<
          typeof actor.createOpenHouseEvent
        >[0]["agent"],
        date: BigInt(dateTime.getTime()) * 1_000_000n,
        durationMinutes: BigInt(durationMins),
        notes: form.notes,
        createdAt: BigInt(Date.now()) * 1_000_000n,
      });
      // Only reflect success once the backend has actually accepted the event.
      setCreatedEvents((prev) => [
        ...prev,
        { listingId: openHouseExpandedId, ...form },
      ]);
      setForm(initialForm);
      toast.success("Open house event created!");
      queryClient.invalidateQueries({
        queryKey: queryKeys.agent.openHouses(principal?.toString()),
      });
    } catch {
      toast.error("Couldn't save the open house", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const [loadingSample, setLoadingSample] = useState(false);
  async function handleLoadSampleData() {
    if (!actor || loadingSample) return;
    setLoadingSample(true);
    try {
      const r = await actor.claimDemoListings();
      const n = (v: bigint) => Number(v);
      toast.success("Sample data loaded", {
        description: `${n(r.claimedListings)} listings, ${n(r.offers)} offers, ${n(
          r.tours,
        )} tours, ${n(r.inquiries)} inquiries added to your console.`,
      });
      await queryClient.invalidateQueries();
    } catch {
      toast.error("Couldn't load sample data", {
        description: "Please try again in a moment.",
      });
    } finally {
      setLoadingSample(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {agentName}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here&apos;s your activity overview for today.
          </p>
        </div>
        <Button asChild data-ocid="agent.primary_button">
          <Link to="/agent/listings/create">
            <Plus className="w-4 h-4 mr-2" /> New Listing
          </Link>
        </Button>
      </div>

      {/* Engine findings land in the triage flow, never a bolt-on page.
          Renders nothing when there is nothing to say (silence is valid). */}
      <WatchdogStrip />

      {/* Empty-console helper — opt-in sample data so a fresh operator has something to manage */}
      {!listingsLoading && myListings.length === 0 && (
        <div
          className="flex flex-col gap-3 rounded-xl border border-border bg-sidebar-accent/60 p-5 sm:flex-row sm:items-center sm:justify-between"
          data-ocid="agent.sample_data.banner"
        >
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-semibold text-foreground">
                Your console is empty
              </p>
              <p className="text-sm text-muted-foreground">
                Load sample listings, offers, tours, and inquiries to explore
                the agent tools. It’s clearly-labelled demo data you can replace
                anytime.
              </p>
            </div>
          </div>
          <Button
            onClick={handleLoadSampleData}
            disabled={loadingSample}
            className="shrink-0 gap-2"
            data-ocid="agent.sample_data.button"
          >
            {loadingSample ? (
              <>
                <Sparkles className="h-4 w-4 animate-pulse" /> Loading…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Load sample data
              </>
            )}
          </Button>
        </div>
      )}

      {/* Operator smart brief + action chips — advisory lead (make-apps-smart) */}
      {(() => {
        const listings = myListings.length;
        const inquiries = rawInquiries.length;
        const offers = totalOffers;
        const tours = agentTours.length;
        const n = (v: number) => (
          <span className="font-semibold text-foreground">{v}</span>
        );
        const chip =
          "inline-flex items-center gap-1.5 rounded-lg bg-sidebar-accent px-3 py-1.5 text-xs font-medium text-sidebar-accent-foreground transition hover:brightness-95";
        const needsAction = inquiries + offers + tours > 0;
        return (
          <div className="rounded-xl border border-border/60 bg-card p-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {listings === 0 ? (
                  <>
                    List your first property to start reaching buyers across the
                    network.
                  </>
                ) : needsAction ? (
                  <>
                    You have {n(listings)} active{" "}
                    {listings === 1 ? "listing" : "listings"}.{" "}
                    {inquiries > 0 && (
                      <>
                        {n(inquiries)} buyer{" "}
                        {inquiries === 1 ? "inquiry is" : "inquiries are"}{" "}
                        waiting on a reply.{" "}
                      </>
                    )}
                    {offers > 0 && (
                      <>
                        {n(offers)} open{" "}
                        {offers === 1 ? "offer needs" : "offers need"} a
                        decision.{" "}
                      </>
                    )}
                    {tours > 0 && (
                      <>
                        {n(tours)} {tours === 1 ? "tour is" : "tours are"}{" "}
                        scheduled this week.
                      </>
                    )}
                  </>
                ) : (
                  <>
                    You have {n(listings)} active{" "}
                    {listings === 1 ? "listing" : "listings"} and nothing needs
                    attention right now — a good time to add a new one or
                    refresh your pricing.
                  </>
                )}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 pl-11">
              {inquiries > 0 && (
                <Link to="/agent/inquiries" className={chip}>
                  <Inbox className="h-3.5 w-3.5" /> Reply to {inquiries}{" "}
                  {inquiries === 1 ? "inquiry" : "inquiries"}
                </Link>
              )}
              {offers > 0 && (
                <Link to="/agent/offers" className={chip}>
                  <HandCoins className="h-3.5 w-3.5" /> Review {offers}{" "}
                  {offers === 1 ? "offer" : "offers"}
                </Link>
              )}
              {tours > 0 && (
                <Link to="/agent/showings" className={chip}>
                  <Calendar className="h-3.5 w-3.5" /> Confirm tours
                </Link>
              )}
              {listings === 0 && (
                <Link to="/agent/listings/create" className={chip}>
                  <Plus className="h-3.5 w-3.5" /> Add your first listing
                </Link>
              )}
              <Link to="/agent/listings" className={chip}>
                Manage listings <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        );
      })()}

      {/* Stats Row — 5 cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
        <StatCard
          icon={Building2}
          label="Active Listings"
          value={isStatsLoading ? "…" : myListings.length}
          change="Your listings"
          changeType="positive"
        />
        <StatCard
          icon={BarChart2}
          label="Total Views"
          value={isStatsLoading ? "…" : totalViews}
          change="Across listings"
          changeType="positive"
        />
        <StatCard
          icon={Inbox}
          label="Pending Inquiries"
          value={inquiriesLoading ? "…" : rawInquiries.length}
          change="From buyers"
          changeType="neutral"
        />
        <StatCard
          icon={HandCoins}
          label="Open Offers"
          value={isStatsLoading ? "…" : totalOffers}
          change="All listings"
          changeType="neutral"
        />
        <StatCard
          icon={Calendar}
          label="Scheduled Tours"
          value={toursLoading ? "…" : agentTours.length}
          change="This week"
          changeType="positive"
        />
      </div>

      {/* Active Listings */}
      <div
        className="bg-card rounded-xl border border-border/50 shadow-sm p-5"
        data-ocid="agent_dashboard.listings.panel"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Active Listings
          </h2>
          <Link
            to="/agent/listings"
            className="text-sm text-primary hover:underline"
            data-ocid="agent_dashboard.listings.link"
          >
            View all
          </Link>
        </div>
        {listingsLoading ? (
          <div
            className="space-y-3"
            data-ocid="agent_dashboard.listings.loading_state"
          >
            <ListingRowSkeleton />
            <ListingRowSkeleton />
            <ListingRowSkeleton />
          </div>
        ) : myListings.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No active listings"
            description="Create your first listing to start connecting with buyers."
            actionLabel="Create Listing"
            actionHref="/agent/listings/create"
            data-ocid="agent_dashboard.listings.empty_state"
          />
        ) : (
          <div className="space-y-1" data-ocid="agent_dashboard.listings.list">
            {myListings.map((listing, i) => (
              <div
                key={listing.id}
                data-ocid={`agent_dashboard.listings.item.${i + 1}`}
              >
                <div className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-muted/40 transition-colors group">
                  <img
                    src={
                      listing.images?.[0] ?? "/assets/images/placeholder.svg"
                    }
                    alt={listing.title}
                    className="w-10 h-10 rounded-md object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">
                      {listing.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {listing.address}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-primary shrink-0">
                    ${Number(listing.price).toLocaleString()}
                  </span>
                  <Badge variant="outline" className="text-xs shrink-0">
                    {listing.status}
                  </Badge>
                  <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      to="/agent/listings"
                      className="text-primary text-sm hover:underline"
                    >
                      Edit
                    </Link>
                    <Link
                      to="/listings/$id"
                      params={{ id: String(listing.id) }}
                      className="text-primary text-sm hover:underline"
                    >
                      View
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleOpenHousePanel(listing.id)}
                    className={`transition-colors shrink-0 ${
                      openHouseExpandedId === listing.id
                        ? "text-primary"
                        : "text-muted-foreground hover:text-primary"
                    }`}
                    title="Open Houses"
                    data-ocid={`agent.open_house.button.${i + 1}`}
                  >
                    <CalendarDays className="w-4 h-4" />
                  </button>
                </div>

                {/* Inline open house panel */}
                {openHouseExpandedId === listing.id && (
                  <InlineOpenHousePanel
                    listingId={listing.id}
                    listingTitle={listing.title}
                    index={i}
                    form={form}
                    setForm={setForm}
                    submitting={submitting}
                    createdEvents={allOpenHouseEvents}
                    setCreatedEvents={setCreatedEvents}
                    onCollapse={() => toggleOpenHousePanel(listing.id)}
                    onSubmit={handleCreateOpenHouse}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Inquiries */}
      <div
        className="bg-card rounded-xl border border-border/50 shadow-sm p-5"
        data-ocid="agent_dashboard.inquiries.panel"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Pending Inquiries
          </h2>
          {recentInquiries.length > 0 && (
            <Badge variant="destructive" className="text-xs">
              {recentInquiries.length} new
            </Badge>
          )}
          <Link
            to="/agent/inquiries"
            className="text-sm text-primary hover:underline"
            data-ocid="agent_dashboard.inquiries.link"
          >
            View all
          </Link>
        </div>
        {inquiriesLoading ? (
          <div
            className="space-y-3"
            data-ocid="agent_dashboard.inquiries.loading_state"
          >
            <RowSkeletonList count={3} />
          </div>
        ) : recentInquiries.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No pending inquiries"
            description="Inquiries from buyers will appear here when they contact you about your listings."
            data-ocid="agent_dashboard.inquiries.empty_state"
          />
        ) : (
          <div className="space-y-1" data-ocid="agent_dashboard.inquiries.list">
            {recentInquiries.map((inquiry, i) => {
              // Unread if backend says unread AND not yet optimistically marked
              const backendInquiry = rawInquiries.find(
                (r) => r.inquiry.id.toString() === inquiry.id,
              );
              const isUnread =
                !optimisticRead.has(inquiry.id) &&
                (backendInquiry ? !backendInquiry.isRead : true);
              return (
                <div
                  key={inquiry.id}
                  className={`flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-muted/40 transition-colors ${isUnread ? "border-l-2 border-primary" : ""}`}
                  data-ocid={`agent.inquiries.row.${i + 1}`}
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-semibold text-primary">
                      {inquiry.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        isUnread ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {inquiry.name}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {inquiry.property}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 hidden sm:block">
                    {inquiry.date}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkRead(inquiry.id);
                      navigate({ to: "/messages" });
                    }}
                    data-ocid="agent.inquiries.reply_button"
                  >
                    Reply
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming Tours */}
      <div
        className="bg-card rounded-xl border border-border/50 shadow-sm p-5"
        data-ocid="agent_dashboard.tours.panel"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Upcoming Tours
          </h2>
          <Link
            to="/agent/showings"
            className="text-sm text-primary hover:underline"
            data-ocid="agent_dashboard.tours.link"
          >
            View all
          </Link>
        </div>
        {toursLoading ? (
          <div
            className="space-y-3"
            data-ocid="agent_dashboard.tours.loading_state"
          >
            <RowSkeletonList count={2} />
          </div>
        ) : displayTours.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No upcoming tours"
            description="Tour requests from buyers will appear here once they schedule a showing on your listings."
            data-ocid="agent_dashboard.tours.empty_state"
          />
        ) : (
          <div className="space-y-1" data-ocid="agent_dashboard.tours.list">
            {displayTours.map((tour, i) => (
              <div
                key={tour.id}
                className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-muted/40 transition-colors"
                data-ocid={`agent_dashboard.tours.item.${i + 1}`}
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {tour.property}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {tour.buyer} · {tour.datetime}
                  </p>
                </div>
                <Badge
                  variant={
                    tour.status === "confirmed"
                      ? "active"
                      : tour.status === "cancelled"
                        ? "expired"
                        : "pending"
                  }
                  className="text-xs shrink-0"
                >
                  {tour.status.charAt(0).toUpperCase() + tour.status.slice(1)}
                </Badge>
                {(() => {
                  const resolvedStatus =
                    optimisticTourStatus[tour.id] ?? tour.status;
                  const isPending = resolvedStatus === "pending";
                  const isPendingMutation =
                    updateTourStatusMutation.isPending &&
                    updateTourStatusMutation.variables?.tourId === tour.id;
                  return isPending ? (
                    <div className="flex gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        disabled={isPendingMutation}
                        onClick={() => handleTourAction(tour.id, "confirmed")}
                        data-ocid={`agent_dashboard.tours.confirm_button.${i + 1}`}
                      >
                        {isPendingMutation &&
                        updateTourStatusMutation.variables?.status ===
                          "confirmed"
                          ? "Confirming…"
                          : "Confirm"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground"
                        disabled={isPendingMutation}
                        onClick={() => handleTourAction(tour.id, "declined")}
                        data-ocid={`agent_dashboard.tours.cancel_button.${i + 1}`}
                      >
                        {isPendingMutation &&
                        updateTourStatusMutation.variables?.status ===
                          "declined"
                          ? "Cancelling…"
                          : "Cancel"}
                      </Button>
                    </div>
                  ) : null;
                })()}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions — 2×2 grid */}
      <div
        className="bg-card rounded-xl border border-border/50 shadow-sm p-5"
        data-ocid="agent_dashboard.quick_actions.panel"
      >
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link
            to="/agent/listings/create"
            className="flex flex-col items-start gap-3 rounded-xl border border-border/50 bg-card p-4 hover:shadow-md hover:border-primary/30 transition-all group"
            data-ocid="agent_dashboard.quick_actions.button"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Plus className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                New Listing
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Add a property to the platform
              </p>
            </div>
          </Link>
          <Link
            to="/agent/offers"
            className="flex flex-col items-start gap-3 rounded-xl border border-border/50 bg-card p-4 hover:shadow-md hover:border-primary/30 transition-all group"
            data-ocid="agent_dashboard.quick_actions.button"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <HandCoins className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                View Offers
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Review and respond to offers
              </p>
            </div>
          </Link>
          <Link
            to="/agent/cma"
            className="flex flex-col items-start gap-3 rounded-xl border border-border/50 bg-card p-4 hover:shadow-md hover:border-primary/30 transition-all group"
            data-ocid="agent_dashboard.quick_actions.button"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <BarChart2 className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">CMA Tool</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Comparative market analysis
              </p>
            </div>
          </Link>
          <Link
            to="/agent/showings"
            className="flex flex-col items-start gap-3 rounded-xl border border-border/50 bg-card p-4 hover:shadow-md hover:border-primary/30 transition-all group"
            data-ocid="agent_dashboard.quick_actions.button"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <CalendarDays className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Showings</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Schedule and confirm tours
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
