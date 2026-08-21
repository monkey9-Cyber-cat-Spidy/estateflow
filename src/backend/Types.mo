import Time "mo:core/Time";
import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type PropertyListing = {
    id : Nat;
    listingType : ListingType;
    title : Text;
    propertyType : PropertyType;
    status : ListingStatus;
    price : Nat;
    previousPrice : ?Nat;
    priceHistory : [{ date : Nat64; price : Nat }];
    isVerified : Bool;
    address : Address;
    bedrooms : Nat;
    bathrooms : Nat;
    squareFeet : Nat;
    description : Text;
    amenities : [Text];
    features : [Text];
    photos : [Storage.ExternalBlob];
    floorPlan : ?Storage.ExternalBlob;
    listedBy : ?Principal;
    createdAt : Time.Time;
    updatedAt : Time.Time;
    videoUrl : ?Text;
    yearBuilt : ?Nat;
    lotSizeSqft : ?Nat;
    parkingSpaces : ?Nat;
    hoaFeeMonthly : ?Nat;
    mlsNumber : ?Text;
    lat : ?Int;
    lng : ?Int;
  };

  public type ListingType = { #sale; #rent };

  public type PropertyType = {
    #house;
    #apartment;
    #condo;
    #townhouse;
    #land;
    #commercial;
    #other : Text;
  };

  public type ListingStatus = { #active; #pending; #sold; #rented; #expired };

  public type Address = {
    street : Text;
    city : Text;
    state : Text;
    zip : Text;
    country : Text;
  };

  public type SavedSearch = {
    id : Nat;
    userId : Principal;
    searchName : Text;
    criteria : SearchCriteria;
    createdAt : Time.Time;
    emailAlertsEnabled : Bool;
  };

  public type SearchCriteria = {
    listingType : ?ListingType;
    propertyType : ?PropertyType;
    priceRange : ?(Nat, Nat);
    bedrooms : ?Nat;
    bathrooms : ?Nat;
    locations : ?[Text];
    features : ?[Text];
  };

  public type AdvancedSearchCriteria = {
    minYearBuilt : ?Nat;
    maxYearBuilt : ?Nat;
    minParkingSpaces : ?Nat;
    amenities : ?[Text];
    maxHoaFee : ?Nat;
    schoolDistrict : ?Text;
    openHouseOnly : ?Bool;
    maxDaysOnMarket : ?Nat;
    priceReduced : ?Bool;
  };

  public type Inquiry = {
    id : Nat;
    propertyId : Nat;
    userId : Principal;
    message : Text;
    timestamp : Time.Time;
  };

  public type TourRequest = {
    id : Nat;
    propertyId : Nat;
    userId : Principal;
    requestedDate : Text;
    message : Text;
    status : TourRequestStatus;
    timestamp : Time.Time;
  };

  public type TourRequestStatus = {
    #pending;
    #confirmed;
    #declined;
  };

  public type OpenHouseEvent = {
    id : Nat;
    propertyId : Nat;
    agent : Principal;
    date : Time.Time;
    durationMinutes : Nat;
    notes : Text;
    createdAt : Time.Time;
  };

  public type OpenHouseRsvp = {
    id : Nat;
    eventId : Nat;
    name : Text;
    email : Text;
    timestamp : Time.Time;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    role : UserRole;
    isSuspended : Bool;
    createdAt : Time.Time;
    avatarUrl : ?Text;
    recentlyViewedListings : [Nat];
  };

  public type UserRole = {
    #buyer;
    #renter;
    #seller;
    #agent;
    #admin;
  };

  public type ListingStats = {
    propertyId : Nat;
    viewCount : Nat;
    inquiryCount : Nat;
    favoriteCount : Nat;
    offerCount : Nat;
    daysOnMarket : Nat;
  };

  public type OfferStatus = {
    #pending;
    #accepted;
    #rejected;
    #withdrawn;
  };

  public type Offer = {
    id : Nat;
    propertyId : Nat;
    buyerId : Principal;
    offerPrice : Nat;
    financingType : Text;
    contingencies : [Text];
    closingDate : Text;
    message : Text;
    status : OfferStatus;
    timestamp : Time.Time;
  };

  public type Conversation = {
    id : Nat;
    propertyId : Nat;
    propertyTitle : Text;
    buyerId : Principal;
    agentId : ?Principal;
    lastMessage : Text;
    lastMessageAt : Time.Time;
    createdAt : Time.Time;
  };

  public type Message = {
    id : Nat;
    conversationId : Nat;
    senderId : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  public type NotificationType = {
    #offerSubmitted;
    #offerStatusChanged;
    #tourRequested;
    #tourStatusChanged;
    #inquiryReceived;
    #priceAlert;
    #savedSearchMatch;
    #general;
  };

  public type Notification = {
    id : Nat;
    userId : Principal;
    message : Text;
    notifType : NotificationType;
    relatedId : ?Nat;
    isRead : Bool;
    timestamp : Time.Time;
  };

  // A directory-safe projection of an agent for the PUBLIC agents pages. Deliberately
  // NOT the full UserProfile (getAllUsers stays admin-only) — just the fields a buyer
  // needs to find and contact an agent, plus a live count of their active listings.
  public type PublicAgent = {
    principal : Principal;
    name : Text;
    email : Text;
    phone : Text;
    avatarUrl : ?Text;
    listingCount : Nat;
  };

  public type SellerLeadStatus = { #new; #contacted; #listed; #archived };

  // A "list your home" lead captured from the public Sell wizard. Distinct from
  // an Inquiry (buyer → existing listing): this is a seller asking to be listed.
  public type SellerLead = {
    id : Nat;
    contactName : Text;
    contactEmail : Text;
    contactPhone : Text;
    address : Text;
    city : Text;
    state : Text;
    zip : Text;
    propertyType : Text;
    bedrooms : Nat;
    bathrooms : Nat;
    squareFeet : Nat;
    estimatedLow : Nat;
    estimatedHigh : Nat;
    notes : Text;
    submittedBy : ?Principal;
    status : SellerLeadStatus;
    createdAt : Time.Time;
  };

  public type AgentApplicationStatus = { #pending; #approved; #rejected };

  public type AgentApplication = {
    id : Nat;
    applicant : Principal;
    name : Text;
    email : Text;
    licenseNumber : Text;
    brokerage : Text;
    message : Text;
    status : AgentApplicationStatus;
    submittedAt : Time.Time;
    rejectionReason : ?Text;
  };

  // ─── Agency configuration (Ventra setup-ease canon, VENTRA.md §5c) ────────
  // The setup answer pre-configures the app; every field is a DEFAULT, never a
  // restriction ("defaults never lock" — any listing can still be any shape).
  // Lives in its own additive `?AgencyConfig` stable var, never folded into a
  // stored record (reshape footgun).

  public type AgencyServices = { #sales; #lettings; #both };

  public type AgencyConfig = {
    agencyName : ?Text;
    services : AgencyServices;
    currency : ?Text; // ISO code, e.g. "USD" / "GBP"; null = frontend default
    measurementUnit : ?Text; // "sqft" | "sqm"; null = frontend default
    defaultListingType : ?ListingType; // pre-fills the new-listing form only
  };

  // ─── Engine layer (Ventra decision-engine canon, VENTRA.md §5b) ───────────
  // Engines are deterministic canister queries returning structured facts.
  // The ladder is verb-named: measure → watch → diagnose → propose → pivot.
  // `step = null` on a Capability means a plain record op, not an engine.

  public type LadderStep = { #measure; #watch; #diagnose; #propose; #pivot };

  public type CapabilityKind = { #read; #write };

  public type Capability = {
    name : Text;
    kind : CapabilityKind;
    summary : Text;
    args : Text;
    returns : Text;
    requiresAuth : Bool;
    step : ?LadderStep;
  };

  // WATCH-step flags. Every flag carries the labelled numerics that fired it so
  // the judgment is recomputable from its own fields (show-your-working rule).
  public type EstateFlag = {
    // This listing has been on the market much longer than its own segment
    // (same city + listing type, this instance's data — never "the market").
    #listingStale : {
      propertyId : Nat;
      title : Text;
      daysOnMarket : Nat;
      segmentMedianDays : Nat;
      segmentSize : Nat; // comparables behind the median (≥ sufficiency floor)
      city : Text;
      listingType : ListingType;
    };
    // Viewings are happening but no offer has arrived — framed as a pricing
    // QUESTION for the agent, never a verdict.
    #viewingsNoOffer : {
      propertyId : Nat;
      title : Text;
      confirmedViewings : Nat;
      daysOnMarket : Nat;
      price : Nat;
    };
  };

  // Abstention is a return value, not a silent zero: listings the engine could
  // not honestly judge (segment below the comparables floor) are counted.
  public type WatchdogResult = {
    flags : [EstateFlag];
    listingsEvaluated : Nat;
    listingsAbstained : Nat;
  };
};
