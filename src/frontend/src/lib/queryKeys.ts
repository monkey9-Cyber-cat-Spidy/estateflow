/**
 * Centralized React Query cache key factory.
 */
export const queryKeys = {
  listings: {
    all: () => ["listings", "all"] as const,
    byId: (id: string) => ["listings", "by-id", id] as const,
    byAgent: (principal: string | undefined) =>
      ["listings", "agent-my", principal] as const,
    agentProfile: (agentId: string) =>
      ["listings", "agent-profile", agentId] as const,
    admin: () => ["listings", "admin"] as const,
  },
  user: {
    profile: (principal: string) => ["user", "profile", principal] as const,
  },
  agent: {
    stats: () => ["agent-listing-stats"] as const,
    showings: (principal: string | undefined) =>
      ["agent-showings", principal] as const,
    /**
     * Offers across every listing the caller owns.
     *
     * Was keyed by the joined listing-id list, which meant the key changed
     * whenever a listing was added or removed and no invalidator could name it
     * reliably. Principal-keyed instead — the caller IS the scope.
     */
    allOffers: (principal: string | undefined) =>
      ["agent", "offers", principal] as const,
    /**
     * Inquiries on the caller's listings.
     *
     * The old signature took a `listingIds` array that all three call sites
     * passed as `[]`, and one of them (the dashboard) bypassed this factory
     * entirely with a raw key — so marking an inquiry read there never
     * refreshed the rail badge or the Clients page. Single key, one cache.
     */
    inquiries: (principal: string | undefined) =>
      ["agent", "inquiries", principal] as const,
    openHouses: (principal: string | undefined) =>
      ["agent", "open-houses", principal] as const,
    application: (principal: string | undefined) =>
      ["agent-application", principal] as const,
    /** Watchdog engine flags (caller-scoped). */
    flags: (principal: string | undefined) =>
      ["agent", "watchdog-flags", principal] as const,
    /** Confirmed viewing times, keyed by tour id (caller-scoped). */
    tourSlots: (principal: string | undefined) =>
      ["agent", "tour-slots", principal] as const,
  },
  /** Agency-level config — one instance-wide record, not principal-scoped. */
  agencyConfig: () => ["agency-config"] as const,
  admin: {
    listings: () => ["listings", "admin"] as const,
    users: () => ["admin", "users"] as const,
    pendingApps: () => ["admin", "pending-agent-apps"] as const,
  },
  favorites: (principal: string | undefined) =>
    ["favorites", principal] as const,
  savedSearches: (principal: string | undefined) =>
    ["saved-searches", principal] as const,
  savedSearchesAdvanced: (principal: string | undefined) =>
    ["saved-searches-advanced", principal] as const,
  offers: {
    byBuyer: () => ["offers", "buyer"] as const,
  },
  tourRequests: (principal: string | undefined) =>
    ["tour-requests", principal] as const,
  conversations: () => ["conversations"] as const,
  messages: (id: string | undefined) => ["messages", id] as const,
  profile: () => ["profile", "caller"] as const,
  openHouses: (propertyId: string) => ["open-houses", propertyId] as const,
  recentlyViewed: () => ["recently-viewed"] as const,
};
