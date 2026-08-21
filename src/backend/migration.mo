import Map "mo:core/Map";
import Set "mo:core/Set";
import Time "mo:core/Time";
import Storage "mo:caffeineai-object-storage/Storage";
import Types "Types";

module {
  // ── Old types (from the previously deployed version) ─────────────────────
  // The deployed canister's NotificationType already includes #savedSearchMatch
  // (an earlier migration bumped it), so OldNotificationType must match it — the
  // notification mapping below is therefore an identity. The only genuinely-new
  // stable field is alertHistory, initialized fresh in the migration.
  type OldNotificationType = {
    #offerSubmitted;
    #offerStatusChanged;
    #tourRequested;
    #tourStatusChanged;
    #inquiryReceived;
    #priceAlert;
    #savedSearchMatch;
    #general;
  };

  type OldNotification = {
    id : Nat;
    userId : Principal;
    message : Text;
    notifType : OldNotificationType;
    relatedId : ?Nat;
    isRead : Bool;
    timestamp : Time.Time;
  };

  // All other old types re-used directly from the current Types module since
  // they are identical to the previously-deployed versions.
  type OldPropertyListing = Types.PropertyListing;
  type OldSavedSearch = Types.SavedSearch;
  type OldAdvancedSearchCriteria = Types.AdvancedSearchCriteria;
  type OldInquiry = Types.Inquiry;
  type OldTourRequest = Types.TourRequest;
  type OldOpenHouseEvent = Types.OpenHouseEvent;
  type OldOpenHouseRsvp = Types.OpenHouseRsvp;
  type OldUserProfile = Types.UserProfile;
  type OldOffer = Types.Offer;
  type OldConversation = Types.Conversation;
  type OldMessage = Types.Message;
  type OldAgentApplication = Types.AgentApplication;

  // ── OldActor: stable fields from the previous deployment ─────────────────
  // Note: alertHistory was NOT present in the old deployment
  public type OldActor = {
    propertyListings : Map.Map<Nat, OldPropertyListing>;
    savedSearches : Map.Map<Nat, OldSavedSearch>;
    advancedCriteriaStore : Map.Map<Nat, OldAdvancedSearchCriteria>;
    inquiries : Map.Map<Nat, OldInquiry>;
    tourRequests : Map.Map<Nat, OldTourRequest>;
    openHouseEvents : Map.Map<Nat, OldOpenHouseEvent>;
    openHouseRsvps : Map.Map<Nat, OldOpenHouseRsvp>;
    userFavorites : Map.Map<Principal, Set.Set<Nat>>;
    userPriceAlerts : Map.Map<Principal, Map.Map<Text, Bool>>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    offers : Map.Map<Nat, OldOffer>;
    propertyViewCounts : Map.Map<Nat, Nat>;
    conversations : Map.Map<Nat, OldConversation>;
    chatMessages : Map.Map<Nat, OldMessage>;
    var nextPropertyId : Nat;
    var nextSearchId : Nat;
    var nextInquiryId : Nat;
    var nextTourRequestId : Nat;
    var nextOpenHouseEventId : Nat;
    var nextOpenHouseRsvpId : Nat;
    var nextOfferId : Nat;
    var nextConversationId : Nat;
    var nextMessageId : Nat;
    notifications : Map.Map<Nat, OldNotification>;
    var nextNotificationId : Nat;
    lastNotifiedPrice : Map.Map<Nat, Nat>;
    agentApplications : Map.Map<Nat, OldAgentApplication>;
    var nextAgentApplicationId : Nat;
    var seedingDone : Bool;
    agentReadInquiries : Map.Map<Principal, Set.Set<Nat>>;
  };

  // ── NewActor: stable fields for the new deployment ────────────────────────
  public type NewActor = {
    propertyListings : Map.Map<Nat, Types.PropertyListing>;
    savedSearches : Map.Map<Nat, Types.SavedSearch>;
    advancedCriteriaStore : Map.Map<Nat, Types.AdvancedSearchCriteria>;
    inquiries : Map.Map<Nat, Types.Inquiry>;
    tourRequests : Map.Map<Nat, Types.TourRequest>;
    openHouseEvents : Map.Map<Nat, Types.OpenHouseEvent>;
    openHouseRsvps : Map.Map<Nat, Types.OpenHouseRsvp>;
    userFavorites : Map.Map<Principal, Set.Set<Nat>>;
    userPriceAlerts : Map.Map<Principal, Map.Map<Text, Bool>>;
    userProfiles : Map.Map<Principal, Types.UserProfile>;
    offers : Map.Map<Nat, Types.Offer>;
    propertyViewCounts : Map.Map<Nat, Nat>;
    conversations : Map.Map<Nat, Types.Conversation>;
    chatMessages : Map.Map<Nat, Types.Message>;
    var nextPropertyId : Nat;
    var nextSearchId : Nat;
    var nextInquiryId : Nat;
    var nextTourRequestId : Nat;
    var nextOpenHouseEventId : Nat;
    var nextOpenHouseRsvpId : Nat;
    var nextOfferId : Nat;
    var nextConversationId : Nat;
    var nextMessageId : Nat;
    notifications : Map.Map<Nat, Types.Notification>;
    var nextNotificationId : Nat;
    lastNotifiedPrice : Map.Map<Nat, Nat>;
    agentApplications : Map.Map<Nat, Types.AgentApplication>;
    var nextAgentApplicationId : Nat;
    var seedingDone : Bool;
    agentReadInquiries : Map.Map<Principal, Set.Set<Nat>>;
    // alertHistory is new — initialized fresh in the migration
    alertHistory : Map.Map<Text, Int>;
  };

  // ── Migration function ────────────────────────────────────────────────────
  // Converts OldNotification to Types.Notification by mapping the notifType
  // variant. Old values can only be one of the original six variants, so the
  // mapping is exhaustive and total.
  public func run(old : OldActor) : NewActor {
    let newNotifications = old.notifications.map<Nat, OldNotification, Types.Notification>(
      func(_id, n) {
        let newType : Types.NotificationType = switch (n.notifType) {
          case (#offerSubmitted) #offerSubmitted;
          case (#offerStatusChanged) #offerStatusChanged;
          case (#tourRequested) #tourRequested;
          case (#tourStatusChanged) #tourStatusChanged;
          case (#inquiryReceived) #inquiryReceived;
          case (#priceAlert) #priceAlert;
          case (#savedSearchMatch) #savedSearchMatch;
          case (#general) #general;
        };
        { n with notifType = newType };
      }
    );

    {
      propertyListings = old.propertyListings;
      savedSearches = old.savedSearches;
      advancedCriteriaStore = old.advancedCriteriaStore;
      inquiries = old.inquiries;
      tourRequests = old.tourRequests;
      openHouseEvents = old.openHouseEvents;
      openHouseRsvps = old.openHouseRsvps;
      userFavorites = old.userFavorites;
      userPriceAlerts = old.userPriceAlerts;
      userProfiles = old.userProfiles;
      offers = old.offers;
      propertyViewCounts = old.propertyViewCounts;
      conversations = old.conversations;
      chatMessages = old.chatMessages;
      var nextPropertyId = old.nextPropertyId;
      var nextSearchId = old.nextSearchId;
      var nextInquiryId = old.nextInquiryId;
      var nextTourRequestId = old.nextTourRequestId;
      var nextOpenHouseEventId = old.nextOpenHouseEventId;
      var nextOpenHouseRsvpId = old.nextOpenHouseRsvpId;
      var nextOfferId = old.nextOfferId;
      var nextConversationId = old.nextConversationId;
      var nextMessageId = old.nextMessageId;
      notifications = newNotifications;
      var nextNotificationId = old.nextNotificationId;
      lastNotifiedPrice = old.lastNotifiedPrice;
      agentApplications = old.agentApplications;
      var nextAgentApplicationId = old.nextAgentApplicationId;
      var seedingDone = old.seedingDone;
      agentReadInquiries = old.agentReadInquiries;
      // alertHistory starts fresh — no deduplication history to carry over
      alertHistory = Map.empty<Text, Int>();
    };
  };
};
