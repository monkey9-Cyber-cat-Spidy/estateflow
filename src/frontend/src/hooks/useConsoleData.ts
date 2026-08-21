/**
 * The agent console's data layer — one hook per entity, one cache key per fact.
 *
 * Why this exists: every console page used to declare its own inline useQuery,
 * which meant the same backend call ran under different keys on different
 * pages. Marking an inquiry read on the dashboard did not refresh the rail
 * badge or the Clients page, because those three sites disagreed about the key.
 * Pages now consume these hooks and never name a key themselves.
 *
 * Scope note: every hook here is caller-scoped (the backend filters by the
 * calling agent), so no hook takes a principal — it is implicit in the actor.
 */
import type {
  Inquiry,
  ListingStats,
  Offer,
  OpenHouseEvent,
  PropertyListing,
  TourRequest,
  UserProfile,
} from "@/backend";
import { IS_DEV_MODE, useDevAuth } from "@/context/DevAuthContext";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import {
  type AgencyConfig,
  DEV_CONFIG_KEY,
  fromBackendConfig,
  readDevAgencyConfig,
  toBackendConfig,
} from "@/lib/agency";
import { type WatchdogResult, normalizeWatchdogResult } from "@/lib/engines";
import { queryKeys } from "@/lib/queryKeys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const STALE_SHORT = 1000 * 30;
const STALE_PROFILE = 1000 * 60 * 2;

/** Inquiry as the backend returns it to an agent — with the read flag joined. */
export type InquiryWithRead = { inquiry: Inquiry; isRead: boolean };

/** A tour request joined to the listing it is for (dropped if unmatched). */
export type TourWithListing = {
  tourRequest: TourRequest;
  listing: PropertyListing;
};

/** An inquiry joined to the listing it is about (dropped if unmatched). */
export type InquiryWithListing = {
  inquiry: Inquiry;
  isRead: boolean;
  listing: PropertyListing;
};

/** Listings owned by the calling agent. */
export function useMyListings() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  return useQuery<PropertyListing[]>({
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
}

/** Per-listing stats (views, enquiries, offers, days-on-market) for the caller. */
export function useAgentStats() {
  const { actor, isFetching } = useActor();
  return useQuery<ListingStats[]>({
    queryKey: queryKeys.agent.stats(),
    queryFn: async () => (actor ? await actor.getListingStatsForAgent() : []),
    enabled: !!actor && !isFetching,
  });
}

/**
 * Tour requests on the caller's listings, joined to their listing.
 *
 * The join happens once here rather than per page — two surfaces need it and
 * both previously re-implemented it.
 */
export function useAgentTours() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  return useQuery<TourWithListing[]>({
    queryKey: queryKeys.agent.showings(principal?.toString()),
    queryFn: async () => {
      if (!actor) return [];
      const [tours, listings] = await Promise.all([
        actor.getTourRequestsByAgent(),
        actor.getAllPropertyListings(),
      ]);
      const byId = new Map(listings.map((l) => [l.id.toString(), l]));
      return tours.flatMap((tourRequest) => {
        const listing = byId.get(tourRequest.propertyId.toString());
        return listing ? [{ tourRequest, listing }] : [];
      });
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Inquiries on the caller's listings, joined to their listing.
 *
 * Replaces a sequential `await`-in-`for` that issued one getPropertyListing
 * call per inquiry. One listings fetch, joined in memory.
 */
export function useAgentInquiries() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  return useQuery<InquiryWithListing[]>({
    queryKey: queryKeys.agent.inquiries(principal?.toString()),
    queryFn: async () => {
      if (!actor) return [];
      // Bindings lag getInquiriesForAgentCaller; cast is the established pattern.
      const anyActor = actor as unknown as {
        getInquiriesForAgentCaller: () => Promise<InquiryWithRead[]>;
      };
      const [rows, listings] = await Promise.all([
        anyActor.getInquiriesForAgentCaller(),
        actor.getAllPropertyListings(),
      ]);
      const byId = new Map(listings.map((l) => [l.id.toString(), l]));
      return rows.flatMap(({ inquiry, isRead }) => {
        const listing = byId.get(inquiry.propertyId.toString());
        return listing ? [{ inquiry, isRead, listing }] : [];
      });
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_SHORT,
  });
}

/**
 * Every offer across the caller's listings — one caller-scoped backend call
 * (getOffersForAgent). Replaces the per-listing getOffersForProperty fan-out,
 * which trapped on non-owned listings and needed allSettled damage control.
 */
export function useAgentOffers() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  return useQuery<Offer[]>({
    queryKey: queryKeys.agent.allOffers(principal?.toString()),
    queryFn: async () => {
      if (!actor) return [];
      // Bindings lag new backend methods; cast is the established pattern.
      const anyActor = actor as unknown as {
        getOffersForAgent: () => Promise<Offer[]>;
      };
      return anyActor.getOffersForAgent();
    },
    enabled: !!actor && !isFetching,
  });
}

/** Open-house events created by the caller. */
export function useAgentOpenHouses() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  return useQuery<OpenHouseEvent[]>({
    queryKey: queryKeys.agent.openHouses(principal?.toString()),
    queryFn: async () => (actor ? await actor.getOpenHouseEventsByAgent() : []),
    enabled: !!actor && !isFetching,
  });
}

/**
 * Agency-level configuration (setup-ease layer). `null` = the setup wizard has
 * not been completed yet; `undefined` = still loading.
 */
export function useAgencyConfig() {
  const { actor, isFetching } = useActor();
  const { isDevMode } = useDevAuth();
  const dev = IS_DEV_MODE && isDevMode;
  return useQuery<AgencyConfig | null>({
    queryKey: queryKeys.agencyConfig(),
    queryFn: async () => {
      if (dev) return readDevAgencyConfig();
      if (!actor) return null;
      const anyActor = actor as unknown as {
        getAgencyConfig: () => Promise<unknown>;
      };
      return fromBackendConfig(await anyActor.getAgencyConfig());
    },
    enabled: dev || (!!actor && !isFetching),
    staleTime: STALE_PROFILE,
  });
}

/** Write the agency config (admin-gated backend; localStorage in dev mode). */
export function useSetAgencyConfig() {
  const { actor } = useActor();
  const { isDevMode } = useDevAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (config: AgencyConfig) => {
      if (IS_DEV_MODE && isDevMode) {
        localStorage.setItem(DEV_CONFIG_KEY, JSON.stringify(config));
        return;
      }
      if (!actor) throw new Error("Not connected");
      const anyActor = actor as unknown as {
        setAgencyConfig: (c: unknown) => Promise<void>;
      };
      await anyActor.setAgencyConfig(toBackendConfig(config));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.agencyConfig() }),
  });
}

/** WATCH-engine flags over the caller's book (structured facts, normalized). */
export function useWatchdogFlags() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  return useQuery<WatchdogResult>({
    queryKey: queryKeys.agent.flags(principal?.toString()),
    queryFn: async () => {
      if (!actor)
        return { flags: [], listingsEvaluated: 0, listingsAbstained: 0 };
      const anyActor = actor as unknown as {
        getWatchdogFlags: () => Promise<{
          flags: unknown[];
          listingsEvaluated: bigint;
          listingsAbstained: bigint;
        }>;
      };
      return normalizeWatchdogResult(await anyActor.getWatchdogFlags());
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_SHORT,
  });
}

/** Confirmed viewing times for the caller's tours, as a tourId→slot map. */
export function useTourSlots() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  return useQuery<Map<string, string>>({
    queryKey: queryKeys.agent.tourSlots(principal?.toString()),
    queryFn: async () => {
      if (!actor) return new Map();
      const anyActor = actor as unknown as {
        getTourSlotsForAgent: () => Promise<Array<[bigint, string]>>;
      };
      const rows = await anyActor.getTourSlotsForAgent();
      return new Map(rows.map(([id, slot]) => [id.toString(), slot]));
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_SHORT,
  });
}

/** Confirm a viewing time for a tour (agent-gated backend). */
export function useSetTourSlot() {
  const { actor } = useActor();
  const { principal } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      tourId,
      slot,
    }: {
      tourId: bigint;
      slot: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const anyActor = actor as unknown as {
        setTourSlot: (tourId: bigint, slot: string) => Promise<void>;
      };
      await anyActor.setTourSlot(tourId, slot);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.agent.tourSlots(principal?.toString()),
      }),
  });
}

/** The signed-in agent's own profile. */
export function useConsoleProfile() {
  const { actor, isFetching } = useActor();
  const { principal } = useAuth();
  return useQuery<UserProfile | null>({
    queryKey: queryKeys.user.profile(principal?.toString() ?? ""),
    queryFn: async () =>
      actor ? ((await actor.getCallerUserProfile()) ?? null) : null,
    enabled: !!actor && !isFetching,
    staleTime: STALE_PROFILE,
  });
}

/**
 * Named invalidators, so a mutation never has to guess a key.
 *
 * Prefer these over queryClient.invalidateQueries() with no argument, which
 * nukes the whole cache (the sample-data button still does that deliberately —
 * it changes every entity at once).
 */
export function useConsoleInvalidate() {
  const queryClient = useQueryClient();
  const { principal } = useAuth();
  const p = principal?.toString();
  return {
    invalidateListings: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.listings.byAgent(p),
      }),
    invalidateStats: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.agent.stats() }),
    invalidateTours: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.agent.showings(p) }),
    invalidateInquiries: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.agent.inquiries(p) }),
    invalidateOffers: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.agent.allOffers(p) }),
    invalidateOpenHouses: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.agent.openHouses(p),
      }),
    invalidateFlags: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.agent.flags(p) }),
  };
}
