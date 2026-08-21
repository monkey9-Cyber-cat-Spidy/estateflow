import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Address {
    zip: string;
    street: string;
    country: string;
    city: string;
    state: string;
}
export type Time = bigint;
export interface AgentApplication {
    id: bigint;
    status: AgentApplicationStatus;
    applicant: Principal;
    name: string;
    rejectionReason?: string;
    submittedAt: Time;
    email: string;
    brokerage: string;
    message: string;
    licenseNumber: string;
}
export interface PropertyListing {
    id: bigint;
    lat?: bigint;
    lng?: bigint;
    status: ListingStatus;
    title: string;
    features: Array<string>;
    lotSizeSqft?: bigint;
    propertyType: PropertyType;
    bedrooms: bigint;
    listedBy?: Principal;
    createdAt: Time;
    squareFeet: bigint;
    priceHistory: Array<{
        date: bigint;
        price: bigint;
    }>;
    description: string;
    amenities: Array<string>;
    floorPlan?: ExternalBlob;
    mlsNumber?: string;
    listingType: ListingType;
    updatedAt: Time;
    isVerified: boolean;
    hoaFeeMonthly?: bigint;
    address: Address;
    bathrooms: bigint;
    price: bigint;
    videoUrl?: string;
    yearBuilt?: bigint;
    previousPrice?: bigint;
    parkingSpaces?: bigint;
    photos: Array<ExternalBlob>;
}
export interface SearchCriteria {
    features?: Array<string>;
    propertyType?: PropertyType;
    bedrooms?: bigint;
    priceRange?: [bigint, bigint];
    listingType?: ListingType;
    locations?: Array<string>;
    bathrooms?: bigint;
}
export interface PublicAgent {
    principal: Principal;
    name: string;
    email: string;
    avatarUrl?: string;
    phone: string;
    listingCount: bigint;
}
export interface SellerLead {
    id: bigint;
    zip: string;
    status: SellerLeadStatus;
    contactName: string;
    propertyType: string;
    bedrooms: bigint;
    city: string;
    createdAt: Time;
    squareFeet: bigint;
    submittedBy?: Principal;
    estimatedLow: bigint;
    state: string;
    address: string;
    notes: string;
    contactEmail: string;
    bathrooms: bigint;
    estimatedHigh: bigint;
    contactPhone: string;
}
export type PropertyType = {
    __kind__: "commercial";
    commercial: null;
} | {
    __kind__: "house";
    house: null;
} | {
    __kind__: "other";
    other: string;
} | {
    __kind__: "land";
    land: null;
} | {
    __kind__: "condo";
    condo: null;
} | {
    __kind__: "apartment";
    apartment: null;
} | {
    __kind__: "townhouse";
    townhouse: null;
};
export interface AgencyConfig {
    defaultListingType?: ListingType;
    currency?: string;
    agencyName?: string;
    measurementUnit?: string;
    services: AgencyServices;
}
export interface InquiryWithRead {
    inquiry: Inquiry;
    isRead: boolean;
}
export interface AdvancedSearchCriteria {
    minYearBuilt?: bigint;
    maxDaysOnMarket?: bigint;
    amenities?: Array<string>;
    maxYearBuilt?: bigint;
    schoolDistrict?: string;
    priceReduced?: boolean;
    minParkingSpaces?: bigint;
    maxHoaFee?: bigint;
    openHouseOnly?: boolean;
}
export interface OpenHouseEvent {
    id: bigint;
    agent: Principal;
    date: Time;
    createdAt: Time;
    propertyId: bigint;
    durationMinutes: bigint;
    notes: string;
}
export interface TourRequest {
    id: bigint;
    status: TourRequestStatus;
    userId: Principal;
    propertyId: bigint;
    message: string;
    timestamp: Time;
    requestedDate: string;
}
export interface SavedSearch {
    id: bigint;
    emailAlertsEnabled: boolean;
    userId: Principal;
    createdAt: Time;
    searchName: string;
    criteria: SearchCriteria;
}
export interface OpenHouseRsvp {
    id: bigint;
    eventId: bigint;
    name: string;
    email: string;
    timestamp: Time;
}
export type EstateFlag = {
    __kind__: "listingStale";
    listingStale: {
        title: string;
        segmentMedianDays: bigint;
        city: string;
        segmentSize: bigint;
        propertyId: bigint;
        listingType: ListingType;
        daysOnMarket: bigint;
    };
} | {
    __kind__: "viewingsNoOffer";
    viewingsNoOffer: {
        confirmedViewings: bigint;
        title: string;
        propertyId: bigint;
        daysOnMarket: bigint;
        price: bigint;
    };
};
export interface Offer {
    id: bigint;
    status: OfferStatus;
    financingType: string;
    propertyId: bigint;
    offerPrice: bigint;
    message: string;
    buyerId: Principal;
    closingDate: string;
    timestamp: Time;
    contingencies: Array<string>;
}
export interface Notification {
    id: bigint;
    notifType: NotificationType;
    userId: Principal;
    isRead: boolean;
    message: string;
    timestamp: Time;
    relatedId?: bigint;
}
export interface Message {
    id: bigint;
    text: string;
    conversationId: bigint;
    timestamp: Time;
    senderId: Principal;
}
export interface WatchdogResult {
    flags: Array<EstateFlag>;
    listingsAbstained: bigint;
    listingsEvaluated: bigint;
}
export interface ListingStats {
    offerCount: bigint;
    propertyId: bigint;
    viewCount: bigint;
    daysOnMarket: bigint;
    inquiryCount: bigint;
    favoriteCount: bigint;
}
export interface Inquiry {
    id: bigint;
    userId: Principal;
    propertyId: bigint;
    message: string;
    timestamp: Time;
}
export interface Conversation {
    id: bigint;
    lastMessageAt: Time;
    createdAt: Time;
    lastMessage: string;
    propertyTitle: string;
    agentId?: Principal;
    propertyId: bigint;
    buyerId: Principal;
}
export interface UserProfile {
    name: string;
    createdAt: Time;
    role: UserRole;
    email: string;
    recentlyViewedListings: Array<bigint>;
    avatarUrl?: string;
    isSuspended: boolean;
    phone: string;
}
export interface Capability {
    requiresAuth: boolean;
    args: string;
    kind: CapabilityKind;
    name: string;
    step?: LadderStep;
    summary: string;
    returns: string;
}
export enum AgencyServices {
    both = "both",
    sales = "sales",
    lettings = "lettings"
}
export enum AgentApplicationStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum CapabilityKind {
    read = "read",
    write = "write"
}
export enum LadderStep {
    measure = "measure",
    pivot = "pivot",
    watch = "watch",
    diagnose = "diagnose",
    propose = "propose"
}
export enum ListingStatus {
    rented = "rented",
    active = "active",
    expired = "expired",
    pending = "pending",
    sold = "sold"
}
export enum ListingType {
    rent = "rent",
    sale = "sale"
}
export enum NotificationType {
    offerStatusChanged = "offerStatusChanged",
    savedSearchMatch = "savedSearchMatch",
    tourRequested = "tourRequested",
    inquiryReceived = "inquiryReceived",
    tourStatusChanged = "tourStatusChanged",
    offerSubmitted = "offerSubmitted",
    priceAlert = "priceAlert",
    general = "general"
}
export enum OfferStatus {
    pending = "pending",
    rejected = "rejected",
    accepted = "accepted",
    withdrawn = "withdrawn"
}
export enum SellerLeadStatus {
    new_ = "new",
    contacted = "contacted",
    archived = "archived",
    listed = "listed"
}
export enum TourRequestStatus {
    pending = "pending",
    confirmed = "confirmed",
    declined = "declined"
}
export enum UserRole {
    renter = "renter",
    admin = "admin",
    agent = "agent",
    seller = "seller",
    buyer = "buyer"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_validationError_alreadyApplied {
    validationError = "validationError",
    alreadyApplied = "alreadyApplied"
}
export interface backendInterface {
    addFavorite(propertyId: bigint): Promise<void>;
    addRecentlyViewed(listingId: bigint): Promise<void>;
    approveAgentApplication(appId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    cancelTourRequest(id: bigint): Promise<void>;
    checkNewListingAlerts(listingId: bigint): Promise<void>;
    claimDemoListings(): Promise<{
        tours: bigint;
        claimedListings: bigint;
        offers: bigint;
        inquiries: bigint;
    }>;
    clearRecentlyViewed(): Promise<void>;
    createOpenHouseEvent(event: OpenHouseEvent): Promise<bigint>;
    createOrGetConversation(propertyId: bigint): Promise<bigint>;
    createPropertyListing(listing: PropertyListing): Promise<bigint>;
    deleteSavedSearch(searchId: bigint): Promise<void>;
    deployStamp(): Promise<string>;
    describeCapabilities(): Promise<Array<Capability>>;
    getAdvancedCriteria(searchId: bigint): Promise<AdvancedSearchCriteria | null>;
    getAdvancedCriteriaForUser(userId: Principal): Promise<Array<[bigint, AdvancedSearchCriteria]>>;
    getAgencyConfig(): Promise<AgencyConfig | null>;
    getAgentApplicationByPrincipal(principal: Principal): Promise<AgentApplication | null>;
    getAgentDirectory(): Promise<Array<PublicAgent>>;
    getAllListingStats(): Promise<Array<ListingStats>>;
    getAllPropertyListings(): Promise<Array<PropertyListing>>;
    getAllUsers(): Promise<Array<[Principal, UserProfile]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getConversationMessages(conversationId: bigint): Promise<Array<Message>>;
    getInquiriesByProperty(propertyId: bigint): Promise<Array<Inquiry>>;
    getInquiriesForAgentCaller(): Promise<Array<InquiryWithRead>>;
    getListingStats(propertyId: bigint): Promise<ListingStats>;
    getListingStatsForAgent(): Promise<Array<ListingStats>>;
    getMyAgentApplication(): Promise<AgentApplication | null>;
    getMyConversations(): Promise<Array<Conversation>>;
    getNotifications(): Promise<Array<Notification>>;
    getOffersByBuyer(): Promise<Array<Offer>>;
    getOffersForAgent(): Promise<Array<Offer>>;
    getOffersForProperty(propertyId: bigint): Promise<Array<Offer>>;
    getOpenHouseEventsByAgent(): Promise<Array<OpenHouseEvent>>;
    getOpenHouseEventsForProperty(propertyId: bigint): Promise<Array<OpenHouseEvent>>;
    getOpenHouseRsvpsForEvent(eventId: bigint): Promise<Array<OpenHouseRsvp>>;
    getPendingAgentApplications(): Promise<Array<AgentApplication>>;
    getPriceAlerts(): Promise<Array<[string, boolean]>>;
    getPropertyListing(id: bigint): Promise<PropertyListing>;
    getPropertyListingsByCity(city: string): Promise<Array<PropertyListing>>;
    getRecentlyViewed(): Promise<Array<bigint>>;
    getSavedSearches(userId: Principal): Promise<Array<SavedSearch>>;
    getSellerLeads(): Promise<Array<SellerLead>>;
    getTourRequestsByAgent(): Promise<Array<TourRequest>>;
    getTourRequestsByBuyer(): Promise<Array<TourRequest>>;
    getTourRequestsByProperty(propertyId: bigint): Promise<Array<TourRequest>>;
    getTourSlotsForAgent(): Promise<Array<[bigint, string]>>;
    getUserFavorites(userId: Principal): Promise<Array<bigint>>;
    getUserPriceAlerts(userId: Principal): Promise<Array<Notification>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWatchdogFlags(): Promise<WatchdogResult>;
    isCallerAdmin(): Promise<boolean>;
    markAllNotificationsRead(): Promise<void>;
    markInquiryRead(inquiryId: bigint): Promise<void>;
    markNotificationRead(id: bigint): Promise<void>;
    rejectAgentApplication(appId: bigint, reason: string | null): Promise<void>;
    removeFavorite(propertyId: bigint): Promise<void>;
    saveAdvancedCriteria(searchId: bigint, criteria: AdvancedSearchCriteria): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveSearch(search: SavedSearch): Promise<bigint>;
    sendMessage(conversationId: bigint, text: string): Promise<bigint>;
    setAgencyConfig(config: AgencyConfig): Promise<void>;
    setAvatarUrl(url: string): Promise<void>;
    setPriceAlert(propertyId: string, enabled: boolean): Promise<void>;
    setTourSlot(tourId: bigint, slot: string): Promise<void>;
    submitAgentApplication(app: AgentApplication): Promise<{
        __kind__: "ok";
        ok: bigint;
    } | {
        __kind__: "err";
        err: Variant_validationError_alreadyApplied;
    }>;
    submitInquiry(inquiry: Inquiry): Promise<bigint>;
    submitOffer(offer: Offer): Promise<bigint>;
    submitOpenHouseRsvp(rsvp: OpenHouseRsvp): Promise<bigint>;
    submitSellerLead(lead: SellerLead): Promise<bigint>;
    submitTourRequest(request: TourRequest): Promise<bigint>;
    suspendUser(target: Principal, suspended: boolean): Promise<void>;
    trackPropertyView(propertyId: bigint): Promise<void>;
    updateEmailAlertEnabled(searchId: bigint, enabled: boolean): Promise<void>;
    updateListingFloorPlan(id: bigint, blob: ExternalBlob): Promise<void>;
    updateListingStatus(id: bigint, status: ListingStatus): Promise<void>;
    updateOfferStatus(offerId: bigint, status: OfferStatus): Promise<void>;
    updatePropertyListing(id: bigint, updated: PropertyListing): Promise<void>;
    updateSellerLeadStatus(leadId: bigint, status: SellerLeadStatus): Promise<void>;
    updateTourRequestStatus(id: bigint, status: TourRequestStatus): Promise<void>;
    withdrawOffer(offerId: bigint): Promise<void>;
}
