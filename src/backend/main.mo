import Int "mo:core/Int";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Set "mo:core/Set";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";

import Principal "mo:core/Principal";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import AccessControl "mo:caffeineai-authorization/access-control";
import Storage "mo:caffeineai-object-storage/Storage";
import List "mo:core/List";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Array "mo:core/Array";
import EmailClient "mo:caffeineai-email/emailClient";
import Error "mo:core/Error";



  import Types "Types";
  import SeedData "SeedData";
  


// Deployed stable shape already matches the current Types (notifications incl.
// #savedSearchMatch, alertHistory present) — so the upgrade is a plain identity
// with no migration function. The obsolete migration.mo is no longer wired in.
actor {
  type PropertyListing = Types.PropertyListing;
  type ListingType = Types.ListingType;
  type PropertyType = Types.PropertyType;
  type ListingStatus = Types.ListingStatus;
  type Address = Types.Address;
  type SavedSearch = Types.SavedSearch;
  type SearchCriteria = Types.SearchCriteria;
  type AdvancedSearchCriteria = Types.AdvancedSearchCriteria;
  type Inquiry = Types.Inquiry;
  type TourRequest = Types.TourRequest;
  type TourRequestStatus = Types.TourRequestStatus;
  type OpenHouseEvent = Types.OpenHouseEvent;
  type OpenHouseRsvp = Types.OpenHouseRsvp;
  type UserProfile = Types.UserProfile;
  type UserRole = Types.UserRole;
  type ListingStats = Types.ListingStats;
  type OfferStatus = Types.OfferStatus;
  type Offer = Types.Offer;
  type Conversation = Types.Conversation;
  type Message = Types.Message;
  type NotificationType = Types.NotificationType;
  type Notification = Types.Notification;
  type AgentApplicationStatus = Types.AgentApplicationStatus;
  type AgentApplication = Types.AgentApplication;
  type SellerLead = Types.SellerLead;
  type PublicAgent = Types.PublicAgent;
  type AgencyConfig = Types.AgencyConfig;
  type Capability = Types.Capability;
  type EstateFlag = Types.EstateFlag;
  type WatchdogResult = Types.WatchdogResult;



  // State
  let propertyListings = Map.empty<Nat, PropertyListing>();
  let savedSearches = Map.empty<Nat, SavedSearch>();
  let advancedCriteriaStore = Map.empty<Nat, AdvancedSearchCriteria>();
  let inquiries = Map.empty<Nat, Inquiry>();
  let tourRequests = Map.empty<Nat, TourRequest>();
  let openHouseEvents = Map.empty<Nat, OpenHouseEvent>();
  let openHouseRsvps = Map.empty<Nat, OpenHouseRsvp>();
  let userFavorites = Map.empty<Principal, Set.Set<Nat>>();
  let userPriceAlerts = Map.empty<Principal, Map.Map<Text, Bool>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let offers = Map.empty<Nat, Offer>();
  let propertyViewCounts = Map.empty<Nat, Nat>();
  let conversations = Map.empty<Nat, Conversation>();
  let chatMessages = Map.empty<Nat, Message>();
  var nextPropertyId = 1;
  var nextSearchId = 1;
  var nextInquiryId = 1;
  var nextTourRequestId = 1;
  var nextOpenHouseEventId = 1;
  var nextOpenHouseRsvpId = 1;
  var nextOfferId = 1;
  var nextConversationId = 1;
  var nextMessageId = 1;
  let notifications = Map.empty<Nat, Notification>();
  var nextNotificationId = 1;
  // Tracks the last price at which a price-drop notification was fired for each listing.
  // Prevents duplicate notifications when price update is called multiple times at the same lower price.
  let lastNotifiedPrice = Map.empty<Nat, Nat>();
  let agentApplications = Map.empty<Nat, AgentApplication>();
  var nextAgentApplicationId = 1;
  // Seller "list your home" leads captured from the public Sell wizard.
  let sellerLeads = Map.empty<Nat, SellerLead>();
  var nextSellerLeadId = 1;
  var seedingDone = false;
  // Tracks which inquiry IDs each agent has marked as read (keyed by agent principal)
  let agentReadInquiries = Map.empty<Principal, Set.Set<Nat>>();
  // Deduplication: tracks (searchId, listingId) pairs that have already triggered an alert
  // Key is "searchId:listingId" text to avoid tuple key complexity
  let alertHistory = Map.empty<Text, Int>();
  // Agency-level configuration (setup-ease canon). Additive `?` var — null means
  // the setup wizard has not been completed; fields are DEFAULTS, never locks.
  var agencyConfig : ?AgencyConfig = null;
  // Confirmed viewing times, keyed by tour-request id. A side map — never a field
  // on the stored TourRequest record (that would be a stored-type reshape).
  let tourSlots = Map.empty<Nat, Text>();

  // Authorization State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinObjectStorage();

  // Seeding + listing-id integrity.
  //
  // Runs on BOTH lifecycle paths: the actor-level call at the bottom of this file
  // fires on a fresh install, postupgrade fires on an upgrade. postupgrade alone was
  // not enough — it does not run on the initial install, so a freshly installed
  // canister came up with zero listings and only populated on the next deploy.
  private func ensureSeeded() {
    if (not seedingDone) {
      // idState MUST be a named binding we read back from. This previously passed an
      // object literal inline, so SeedData's 40 increments landed on a throwaway and
      // nextPropertyId stayed at 1 while ids 1..40 were live. The first listing an
      // agent created then allocated id 1 and OVERWROTE seed listing #1 — taking its
      // listedBy with it, and orphaning every tour/offer/inquiry pointing at it.
      let idState = { var nextPropertyId = nextPropertyId };
      SeedData.seedPropertyListings(propertyListings, idState);
      nextPropertyId := idState.nextPropertyId;
      seedingDone := true;
    };
    // Idempotent watermark repair: monotone (never lowers), a no-op once converged,
    // and needs no new stable flag. Self-heals canisters already deployed with the
    // counter trailing their live keys. Cannot recover rows already clobbered —
    // nothing can — but it stops all further loss.
    var maxListingId = 0;
    for ((id, _) in propertyListings.entries()) {
      if (id > maxListingId) maxListingId := id;
    };
    if (nextPropertyId <= maxListingId) {
      nextPropertyId := maxListingId + 1;
    };
  };

  system func postupgrade() {
    ensureSeeded();
  };

  // Traps if the caller's profile is flagged suspended. Suspension is set only by an
  // admin (suspendUser) and can no longer be cleared by the user themselves
  // (saveCallerUserProfile preserves it), so this actually blocks a suspended account.
  private func assertNotSuspended(caller : Principal) {
    switch (userProfiles.get(caller)) {
      case (?p) { if (p.isSuspended) Runtime.trap("Account suspended") };
      case null {};
    };
  };

  // True if the caller is an approved agent (UserProfile.role = #agent, set only via
  // approveAgentApplication) or an admin. Since role can no longer be self-set to a
  // privileged value (see saveCallerUserProfile), this predicate is trustworthy.
  private func isAgentOrAdmin(caller : Principal) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) return true;
    switch (userProfiles.get(caller)) {
      case (?p) { p.role == #agent };
      case null { false };
    };
  };

  // Fixed, valid principals used only as synthetic demo buyers (canonical IC system
  // canister ids — never a real II user, and guaranteed to parse).
  private let demoBuyerIds = [
    "rrkah-fqaaa-aaaaa-aaaaq-cai",
    "ryjl3-tyaaa-aaaaa-aaaba-cai",
    "rdmx6-jaaaa-aaaaa-aaadq-cai",
  ];

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let now = Time.now();
    let existing = userProfiles.get(caller);
    let createdAt = switch (existing) {
      case (?p) { p.createdAt };
      case null { now };
    };
    let recentlyViewedListings = switch (existing) {
      case (?p) { p.recentlyViewedListings };
      case null { [] };
    };
    // Suspension is admin-controlled only — never let a user clear it on themselves.
    let isSuspended = switch (existing) {
      case (?p) { p.isSuspended };
      case null { false };
    };
    // Prevent privilege escalation: #agent/#admin are granted only server-side
    // (approveAgentApplication / access-control). Self-set is limited to buyer/renter/seller.
    let role = switch (profile.role) {
      case (#agent or #admin) {
        switch (existing) { case (?p) { p.role }; case null { #buyer } };
      };
      case (other) { other };
    };
    userProfiles.add(caller, { profile with createdAt; role; isSuspended; avatarUrl = profile.avatarUrl; recentlyViewedListings });
  };

  public query ({ caller }) func getAllUsers() : async [(Principal, UserProfile)] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    userProfiles.toArray();
  };

  public shared ({ caller }) func suspendUser(target : Principal, suspended : Bool) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can suspend users");
    };
    switch (userProfiles.get(target)) {
      case (null) { Runtime.trap("User not found") };
      case (?profile) {
        userProfiles.add(target, { profile with isSuspended = suspended });
      };
    };
  };

  // Public: approved, non-suspended agents with their live active-listing counts.
  // Exposes only directory-appropriate fields — the full user table (getAllUsers)
  // stays admin-only, so this is what the public /agents pages should call.
  public query func getAgentDirectory() : async [PublicAgent] {
    let result = List.empty<PublicAgent>();
    for ((principal, profile) in userProfiles.entries()) {
      if (profile.role == #agent and not profile.isSuspended) {
        var count = 0;
        for ((_, listing) in propertyListings.entries()) {
          switch (listing.listedBy) {
            case (?owner) { if (owner == principal) count += 1 };
            case null {};
          };
        };
        result.add({
          principal;
          name = profile.name;
          email = profile.email;
          phone = profile.phone;
          avatarUrl = profile.avatarUrl;
          listingCount = count;
        });
      };
    };
    result.toArray();
  };

  // Property Listings CRUD
  public shared ({ caller }) func createPropertyListing(listing : PropertyListing) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can create property listings");
    };
    assertNotSuspended(caller);

    let id = nextPropertyId;
    let now = Time.now();
    let newListing : PropertyListing = {
      listing with 
      id;
      listedBy = ?caller;
      createdAt = now;
      updatedAt = now;
    };
    propertyListings.add(id, newListing);
    nextPropertyId += 1;
    ignore checkSavedSearchAlerts(newListing);
    id;
  };
  // Private: check if a listing matches a set of search criteria
  private func matchesCriteria(listing : PropertyListing, criteria : SearchCriteria) : Bool {
    let priceOk = switch (criteria.priceRange) {
      case null true;
      case (?(minP, maxP)) { listing.price >= minP and listing.price <= maxP };
    };
    let bedsOk = switch (criteria.bedrooms) {
      case null true;
      case (?minBeds) { listing.bedrooms >= minBeds };
    };
    let bathsOk = switch (criteria.bathrooms) {
      case null true;
      case (?minBaths) { listing.bathrooms >= minBaths };
    };
    let locOk = switch (criteria.locations) {
      case null true;
      case (?locs) {
        if (locs.size() == 0) true
        else {
          var found = false;
          for (loc in locs.vals()) {
            if (listing.address.city.toLower() == loc.toLower()) found := true;
          };
          found
        }
      };
    };
    let listingTypeOk = switch (criteria.listingType) {
      case null true;
      case (?lt) { listing.listingType == lt };
    };
    let propertyTypeOk = switch (criteria.propertyType) {
      case null true;
      case (?pt) { listing.propertyType == pt };
    };
    let featuresOk = switch (criteria.features) {
      case null true;
      case (?required) {
        if (required.size() == 0) true
        else {
          var allFound = true;
          for (reqFeature in required.vals()) {
            var found = false;
            for (f in listing.features.vals()) {
              if (f.toLower() == reqFeature.toLower()) found := true;
            };
            if (not found) allFound := false;
          };
          allFound
        }
      };
    };
    priceOk and bedsOk and bathsOk and locOk and listingTypeOk and propertyTypeOk and featuresOk
  };

  // Base URL for absolute links in notification emails
  let APP_BASE_URL = "https://written-violet-cl9-draft.caffeine.xyz";

  // Private: send saved-search email alerts and in-app notifications for a matching listing
  private func checkSavedSearchAlerts(listing : PropertyListing) : async () {
    for ((searchId, search) in savedSearches.entries()) {
      if (matchesCriteria(listing, search.criteria)) {
        // Deduplication check: skip if we already alerted for this (search, listing) pair
        let historyKey = searchId.toText() # ":" # listing.id.toText();
        switch (alertHistory.get(historyKey)) {
          case (?_) {}; // already sent — skip
          case null {
            // Record this alert to prevent future duplicates
            alertHistory.add(historyKey, Time.now());
            // Always create an in-app notification
            let notifMsg = "New listing matching \"" # search.searchName # "\": " #
              listing.address.street # ", " # listing.address.city # " — $" # formatCompactPrice(listing.price);
            createNotification(search.userId, notifMsg, #savedSearchMatch, ?listing.id);
            // Send email if alerts are enabled and user has an email address
            if (search.emailAlertsEnabled) {
              switch (userProfiles.get(search.userId)) {
                case null {};
                case (?profile) {
                  if (profile.email != "") {
                    let listingUrl = APP_BASE_URL # "/listings/" # listing.id.toText();
                    let subject = "New listing matching your search: " # search.searchName;
                    let body = "<h2>New listing matching your saved search</h2>" #
                      "<p><strong>" # listing.address.street # ", " # listing.address.city # ", " # listing.address.state # "</strong></p>" #
                      "<p>Price: $" # listing.price.toText() # " | " # listing.bedrooms.toText() # " bed / " # listing.bathrooms.toText() # " bath</p>" #
                      "<p>" # listing.description # "</p>" #
                      "<p><a href='" # listingUrl # "'>View listing</a></p>";
                    try {
                      ignore await EmailClient.sendServiceEmail("noreply", [profile.email], subject, body);
                    } catch (e) {
                      // Log the error but don't let email failures block the overall flow
                      let _ = "[SavedSearchAlert] Email send failed for user " # profile.email # ": " # e.message();
                    };
                  };
                };
              };
            };
          };
        };
      };
    };
  };


  public shared ({ caller }) func updateListingFloorPlan(id : Nat, blob : Storage.ExternalBlob) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can update floor plans");
    };

    switch (propertyListings.get(id)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?listing) {
        let isOwner = switch (listing.listedBy) {
          case (null) { false };
          case (?owner) { owner == caller };
        };
        if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only listing owner or admin can update floor plan");
        };
        let updatedListing = { listing with floorPlan = ?blob; updatedAt = Time.now() };
        propertyListings.add(id, updatedListing);
      };
    };
  };

  public query func getPropertyListing(id : Nat) : async PropertyListing {
    switch (propertyListings.get(id)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?listing) { listing };
    };
  };

  public query func getAllPropertyListings() : async [PropertyListing] {
    propertyListings.values().toArray();
  };

  public query func getPropertyListingsByCity(city : Text) : async [PropertyListing] {
    let iter = propertyListings.values().filter(
      func(listing) { Text.equal(listing.address.city, city) }
    );
    iter.toArray();
  };

  // Update listing status (callable by listing owner or admin)
  public shared ({ caller }) func updateListingStatus(id : Nat, status : ListingStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can update listing status");
    };
    switch (propertyListings.get(id)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?listing) {
        let isOwner = switch (listing.listedBy) {
          case (null) { false };
          case (?owner) { owner == caller };
        };
        if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only listing owner or admin can update listing status");
        };
        let updated : PropertyListing = {
          listing with
          status;
          updatedAt = Time.now();
        };
        propertyListings.add(id, updated);
      };
    };
  };

  // Helper: format a Nat price as compact currency, e.g. 450000 -> "450k", 1200000 -> "1.2M"
  func formatCompactPrice(price : Nat) : Text {
    if (price >= 1_000_000) {
      let millions = price / 1_000_000;
      let remainder = (price % 1_000_000) / 100_000;
      if (remainder == 0) {
        millions.toText() # "M";
      } else {
        millions.toText() # "." # remainder.toText() # "M";
      };
    } else if (price >= 1_000) {
      let thousands = price / 1_000;
      let remainder = (price % 1_000) / 100;
      if (remainder == 0) {
        thousands.toText() # "k";
      } else {
        thousands.toText() # "." # remainder.toText() # "k";
      };
    } else {
      price.toText();
    };
  };

  // Helper: fire price-drop notifications for all users who favorited a listing.
  // Only fires when new price is strictly lower than the last-notified price (or original price).
  func maybeSendPriceDropNotifications(listingId : Nat, oldPrice : Nat, newPrice : Nat, address : Address) {
    if (newPrice >= oldPrice) return;
    // Check last-notified price to avoid duplicates within the same drop event
    let threshold = switch (lastNotifiedPrice.get(listingId)) {
      case (?p) { p };
      case null { oldPrice };
    };
    if (newPrice >= threshold) return;
    // Update the threshold so future calls at this same price don't re-fire
    lastNotifiedPrice.add(listingId, newPrice);
    // Build the notification message
    let addrText = address.street # ", " # address.city;
    let msg = "Price dropped on " # addrText # ": $" # formatCompactPrice(oldPrice) # " \u{2192} $" # formatCompactPrice(newPrice);
    let listingKey = listingId.toText();
    // Notify every user who has a price alert enabled for this listing
    for ((userId, alertMap) in userPriceAlerts.entries()) {
      switch (alertMap.get(listingKey)) {
        case (?true) {
          createNotification(userId, msg, #priceAlert, ?listingId);
        };
        case _ {};
      };
    };
  };

  // Update listing details (callable by listing owner or admin)
  public shared ({ caller }) func updatePropertyListing(id : Nat, updated : PropertyListing) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can update property listings");
    };
    switch (propertyListings.get(id)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?existing) {
        let isOwner = switch (existing.listedBy) {
          case (null) { false };
          case (?owner) { owner == caller };
        };
        if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only listing owner or admin can update property listings");
        };
        let newListing : PropertyListing = {
          updated with
          id = existing.id;
          listedBy = existing.listedBy;
          createdAt = existing.createdAt;
          updatedAt = Time.now();
        };
        propertyListings.add(id, newListing);
        // Fire price-drop notifications if price was lowered
        maybeSendPriceDropNotifications(id, existing.price, updated.price, existing.address);
        // Trigger saved-search alerts when price changes or listing becomes active
        let priceChanged = existing.price != updated.price;
        let becameActive = existing.status != #active and updated.status == #active;
        if (priceChanged or becameActive) {
          ignore checkSavedSearchAlerts(newListing);
        };
      };
    };
  };

  // Saved Searches
  public shared ({ caller }) func saveSearch(search : SavedSearch) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can save searches");
    };

    if (caller != search.userId) {
      Runtime.trap("Unauthorized: Can only save searches for yourself");
    };

    let now = Time.now();
    let id = nextSearchId;
    let newSearch : SavedSearch = { search with id; createdAt = now };
    savedSearches.add(id, newSearch);
    nextSearchId += 1;
    id;
  };

  public query ({ caller }) func getSavedSearches(userId : Principal) : async [SavedSearch] {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own saved searches");
    };

    let iter = savedSearches.values().filter(
      func(search) { search.userId == userId }
    );
    iter.toArray();
  };

  public shared ({ caller }) func deleteSavedSearch(searchId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can delete searches");
    };

    switch (savedSearches.get(searchId)) {
      case (null) { Runtime.trap("Saved search not found") };
      case (?search) {
        if (caller != search.userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own saved searches");
        };
        savedSearches.remove(searchId);
      };
    };
  };

  // Update email alert preference for a saved search
  public shared ({ caller }) func updateEmailAlertEnabled(searchId : Nat, enabled : Bool) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can update email alerts");
    };

    switch (savedSearches.get(searchId)) {
      case (null) { Runtime.trap("Saved search not found") };
      case (?search) {
        if (caller != search.userId) {
          Runtime.trap("Unauthorized: Cannot update alert for another user");
        };
        let updatedSearch = { search with emailAlertsEnabled = enabled };
        savedSearches.add(searchId, updatedSearch);
      };
    };
  };

  public shared ({ caller }) func saveAdvancedCriteria(searchId : Nat, criteria : AdvancedSearchCriteria) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    // Only the owner of the saved search (or an admin) may attach criteria to it.
    switch (savedSearches.get(searchId)) {
      case (null) { Runtime.trap("Saved search not found") };
      case (?search) {
        if (caller != search.userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only edit your own search criteria");
        };
      };
    };
    advancedCriteriaStore.add(searchId, criteria);
  };

  public query ({ caller }) func getAdvancedCriteria(searchId : Nat) : async ?AdvancedSearchCriteria {
    // Bind caller: only the owner of the underlying saved search (or admin) may read it.
    switch (savedSearches.get(searchId)) {
      case (null) { return null };
      case (?search) {
        if (caller != search.userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own search criteria");
        };
      };
    };
    advancedCriteriaStore.get(searchId);
  };

  public query ({ caller }) func getAdvancedCriteriaForUser(userId : Principal) : async [(Nat, AdvancedSearchCriteria)] {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own search criteria");
    };
    // Return advanced criteria for searches owned by this user
    let result = List.empty<(Nat, AdvancedSearchCriteria)>();
    for ((id, search) in savedSearches.entries()) {
      if (search.userId == userId) {
        switch (advancedCriteriaStore.get(id)) {
          case (?adv) { result.add((id, adv)) };
          case (null) {};
        };
      };
    };
    result.toArray();
  };

  // Favorites
  public shared ({ caller }) func addFavorite(propertyId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can add favorites");
    };

    switch (propertyListings.get(propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?_) {};
    };

    let favorites = switch (userFavorites.get(caller)) {
      case (null) {
        let newSet = Set.singleton<Nat>(propertyId);
        userFavorites.add(caller, newSet);
        newSet;
      };
      case (?set) {
        let newSet = Set.singleton<Nat>(propertyId);
        let combinedSet = set.union(newSet);
        userFavorites.add(caller, combinedSet);
        combinedSet;
      };
    };
    ignore favorites;
  };

  public shared ({ caller }) func removeFavorite(propertyId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can remove favorites");
    };

    switch (userFavorites.get(caller)) {
      case (null) { () };
      case (?set) {
        let newSet = Set.singleton<Nat>(propertyId);
        let diffSet = set.difference(newSet);
        userFavorites.add(caller, diffSet);
      };
    };
  };

  public query ({ caller }) func getUserFavorites(userId : Principal) : async [Nat] {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own favorites");
    };

    switch (userFavorites.get(userId)) {
      case (null) { [] };
      case (?set) { set.toArray() };
    };
  };

  // Price Alerts
  public shared ({ caller }) func setPriceAlert(propertyId : Text, enabled : Bool) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can set price alerts");
    };
    let alertMap = switch (userPriceAlerts.get(caller)) {
      case (null) { Map.empty<Text, Bool>() };
      case (?m) { m };
    };
    alertMap.add(propertyId, enabled);
    userPriceAlerts.add(caller, alertMap);
  };

  public query ({ caller }) func getPriceAlerts() : async [(Text, Bool)] {
    switch (userPriceAlerts.get(caller)) {
      case (null) { [] };
      case (?m) { m.entries().toArray() };
    };
  };

  // Inquiries
  public shared ({ caller }) func submitInquiry(inquiry : Inquiry) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can submit inquiries");
    };
    assertNotSuspended(caller);

    if (caller != inquiry.userId) {
      Runtime.trap("Unauthorized: Can only submit inquiries for yourself");
    };

    switch (propertyListings.get(inquiry.propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?_) {};
    };

    let id = nextInquiryId;
    let now = Time.now();
    let newInquiry : Inquiry = { inquiry with id; timestamp = now };
    inquiries.add(id, newInquiry);
    nextInquiryId += 1;
    // Notify agent that owns the property
    switch (propertyListings.get(inquiry.propertyId)) {
      case (?listing) {
        switch (listing.listedBy) {
          case (?agentId) {
            createNotification(agentId, "New inquiry received for: " # listing.title, #inquiryReceived, ?id);
          };
          case null {};
        };
      };
      case null {};
    };
    id;
  };

  public query ({ caller }) func getInquiriesByProperty(propertyId : Nat) : async [Inquiry] {
    switch (propertyListings.get(propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?listing) {
        let isOwner = switch (listing.listedBy) {
          case (null) { false };
          case (?owner) { owner == caller };
        };
        if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only property owner or admin can view inquiries");
        };
      };
    };

    let iter = inquiries.values().filter(
      func(inquiry) { inquiry.propertyId == propertyId }
    );
    iter.toArray();
  };
  // Mark an inquiry as read by the calling agent
  public shared ({ caller }) func markInquiryRead(inquiryId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    // Verify caller owns the property this inquiry is for
    switch (inquiries.get(inquiryId)) {
      case (null) { Runtime.trap("Inquiry not found") };
      case (?inq) {
        switch (propertyListings.get(inq.propertyId)) {
          case (null) { Runtime.trap("Property not found") };
          case (?listing) {
            let isOwner = switch (listing.listedBy) {
              case (null) { false };
              case (?owner) { owner == caller };
            };
            if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Only property owner or admin can mark inquiries as read");
            };
          };
        };
      };
    };
    let existing = switch (agentReadInquiries.get(caller)) {
      case (null) { Set.empty<Nat>() };
      case (?s) { s };
    };
    let updated = existing.union(Set.singleton<Nat>(inquiryId));
    agentReadInquiries.add(caller, updated);
  };

  // Get all inquiries across all listings owned by the calling agent, with read status
  public type InquiryWithRead = { inquiry : Inquiry; isRead : Bool };

  public query ({ caller }) func getInquiriesForAgentCaller() : async [InquiryWithRead] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    // Collect IDs of listings owned by this agent
    let agentListingIds = Set.empty<Nat>();
    for ((id, listing) in propertyListings.entries()) {
      switch (listing.listedBy) {
        case (?owner) { if (owner == caller) { agentListingIds.add(id) } };
        case null {};
      };
    };
    let readSet = switch (agentReadInquiries.get(caller)) {
      case (null) { Set.empty<Nat>() };
      case (?s) { s };
    };
    let result = List.empty<InquiryWithRead>();
    for (inq in inquiries.values()) {
      if (agentListingIds.contains(inq.propertyId)) {
        result.add({ inquiry = inq; isRead = readSet.contains(inq.id) });
      };
    };
    result.toArray();
  };

  // Tour Requests
  public shared ({ caller }) func submitTourRequest(request : TourRequest) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can submit tour requests");
    };
    assertNotSuspended(caller);

    if (caller != request.userId) {
      Runtime.trap("Unauthorized: Can only submit tour requests for yourself");
    };

    switch (propertyListings.get(request.propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?_) {};
    };

    let id = nextTourRequestId;
    let now = Time.now();
    let newRequest : TourRequest = { request with id; timestamp = now };
    tourRequests.add(id, newRequest);
    nextTourRequestId += 1;
    // Notify agent that owns the property
    switch (propertyListings.get(request.propertyId)) {
      case (?listing) {
        switch (listing.listedBy) {
          case (?agentId) {
            createNotification(agentId, "New showing request for " # listing.title # " on " # request.requestedDate, #tourRequested, ?id);
          };
          case null {};
        };
      };
      case null {};
    };
    id;
  };

  public shared ({ caller }) func updateTourRequestStatus(id : Nat, status : TourRequestStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can update tour request status");
    };

    switch (tourRequests.get(id)) {
      case (null) { Runtime.trap("Tour request not found") };
      case (?tourRequest) {
        switch (propertyListings.get(tourRequest.propertyId)) {
          case (null) { Runtime.trap("Property listing not found") };
          case (?listing) {
            let isOwner = switch (listing.listedBy) {
              case (null) { false };
              case (?owner) { owner == caller };
            };
            if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Only property owner or admin can update tour request status");
            };
            tourRequests.add(id, { tourRequest with status });
            // Notify the buyer of the status change
            let statusText = switch (status) {
              case (#confirmed) { "confirmed" };
              case (#declined) { "declined" };
              case (#pending) { "updated" };
            };
            switch (propertyListings.get(tourRequest.propertyId)) {
              case (?listing) {
                createNotification(tourRequest.userId, "Your showing request for " # listing.title # " has been " # statusText, #tourStatusChanged, ?id);
              };
              case null {};
            };
          };
        };
      };
    };
  };

  public shared ({ caller }) func cancelTourRequest(id : Nat) : async () {
    switch (tourRequests.get(id)) {
      case (null) { Runtime.trap("Tour request not found") };
      case (?tourRequest) {
        if (caller != tourRequest.userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only admin or owner can cancel tour requests");
        };
        tourRequests.add(id, { tourRequest with status = #declined });
      };
    };
  };

  public query ({ caller }) func getTourRequestsByProperty(propertyId : Nat) : async [TourRequest] {
    switch (propertyListings.get(propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?listing) {
        let isOwner = switch (listing.listedBy) {
          case (null) { false };
          case (?owner) { owner == caller };
        };
        if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only property owner or admin can view tour requests");
        };
      };
    };

    let iter = tourRequests.values().filter(
      func(request) { request.propertyId == propertyId }
    );
    iter.toArray();
  };


  public query ({ caller }) func getTourRequestsByBuyer() : async [TourRequest] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    tourRequests.values().filter(func(r) { r.userId == caller }).toArray();
  };

  public query ({ caller }) func getTourRequestsByAgent() : async [TourRequest] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    // Return tour requests for all listings owned by this agent
    let agentListingIds = Set.empty<Nat>();
    for ((id, listing) in propertyListings.entries()) {
      switch (listing.listedBy) {
        case (?owner) { if (owner == caller) { agentListingIds.add(id) } };
        case null {};
      };
    };
    tourRequests.values().filter(func(r) { agentListingIds.contains(r.propertyId) }).toArray();
  };

  // Open House Events
  public shared ({ caller }) func createOpenHouseEvent(event : OpenHouseEvent) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can create events");
    };

    switch (propertyListings.get(event.propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?listing) {
        switch (listing.listedBy) {
          case (null) { Runtime.trap("Listing owner not found") };
          case (?owner) {
            if (owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Only property owner or admin can create events");
            };
          };
        };
      };
    };

    let id = nextOpenHouseEventId;
    let now = Time.now();
    let newEvent : OpenHouseEvent = {
      event with 
      id;
      agent = caller;
      createdAt = now;
    };
    openHouseEvents.add(id, newEvent);
    nextOpenHouseEventId += 1;
    id;
  };

  public query func getOpenHouseEventsForProperty(propertyId : Nat) : async [OpenHouseEvent] {
    openHouseEvents.values().filter(func(e) { e.propertyId == propertyId }).toArray();
  };


  public query ({ caller }) func getOpenHouseEventsByAgent() : async [OpenHouseEvent] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view their events");
    };
    openHouseEvents.values().filter(func(e) { e.agent == caller }).toArray();
  };

  public shared ({ caller }) func submitOpenHouseRsvp(rsvp : OpenHouseRsvp) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can RSVP");
    };

    switch (openHouseEvents.get(rsvp.eventId)) {
      case (null) { Runtime.trap("Open house event not found") };
      case (?_) {};
    };

    let id = nextOpenHouseRsvpId;
    let now = Time.now();
    let newRsvp : OpenHouseRsvp = { rsvp with id; timestamp = now };
    openHouseRsvps.add(id, newRsvp);
    nextOpenHouseRsvpId += 1;
    id;
  };

  public query ({ caller }) func getOpenHouseRsvpsForEvent(eventId : Nat) : async [OpenHouseRsvp] {
    switch (openHouseEvents.get(eventId)) {
      case (null) { Runtime.trap("Open house event not found") };
      case (?event) {
        let isEventAgent = (event.agent == caller);
        let isPropertyOwner = switch (propertyListings.get(event.propertyId)) {
          case (null) { false };
          case (?listing) {
            switch (listing.listedBy) {
              case (null) { false };
              case (?owner) { owner == caller };
            };
          };
        };
        if (not isEventAgent and not isPropertyOwner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only event creator, property owner, or admin can view RSVPs");
        };
      };
    };
    openHouseRsvps.values().filter(func(r) { r.eventId == eventId }).toArray();
  };

  // Offers
  public shared ({ caller }) func submitOffer(offer : Offer) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can submit offers");
    };
    assertNotSuspended(caller);

    if (caller != offer.buyerId) {
      Runtime.trap("Unauthorized: Can only submit offers for yourself");
    };

    switch (propertyListings.get(offer.propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?_) {};
    };

    let id = nextOfferId;
    let now = Time.now();
    let newOffer : Offer = { offer with id; status = #pending; timestamp = now };
    offers.add(id, newOffer);
    nextOfferId += 1;
    // Notify agent that owns the property
    switch (propertyListings.get(offer.propertyId)) {
      case (?listing) {
        switch (listing.listedBy) {
          case (?agentId) {
            createNotification(agentId, "New offer of $" # offer.offerPrice.toText() # " received on " # listing.title, #offerSubmitted, ?id);
          };
          case null {};
        };
      };
      case null {};
    };
    id;
  };

  public query ({ caller }) func getOffersForProperty(propertyId : Nat) : async [Offer] {
    switch (propertyListings.get(propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?listing) {
        let isOwner = switch (listing.listedBy) {
          case (null) { false };
          case (?owner) { owner == caller };
        };
        if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only property owner or admin can view offers");
        };
      };
    };
    offers.values().filter(func(offer) { offer.propertyId == propertyId }).toArray();
  };

  public query ({ caller }) func getOffersByBuyer() : async [Offer] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view offers");
    };
    offers.values().filter(func(offer) { offer.buyerId == caller }).toArray();
  };

  public shared ({ caller }) func updateOfferStatus(offerId : Nat, status : OfferStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can update offer status");
    };

    switch (offers.get(offerId)) {
      case (null) { Runtime.trap("Offer not found") };
      case (?offer) {
        switch (propertyListings.get(offer.propertyId)) {
          case (null) { Runtime.trap("Property listing not found") };
          case (?listing) {
            let isOwner = switch (listing.listedBy) {
              case (null) { false };
              case (?owner) { owner == caller };
            };
            if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Only property owner or admin can update offer status");
            };
            offers.add(offerId, { offer with status });
          };
        };
      };
    };
  };

  public shared ({ caller }) func withdrawOffer(offerId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can withdraw offers");
    };

    switch (offers.get(offerId)) {
      case (null) { Runtime.trap("Offer not found") };
      case (?offer) {
        if (offer.buyerId != caller) {
          Runtime.trap("Unauthorized: Can only withdraw your own offers");
        };
        if (offer.status != #pending) {
          Runtime.trap("Can only withdraw pending offers");
        };
        offers.add(offerId, { offer with status = #withdrawn });
      };
    };
  };

  public shared func trackPropertyView(propertyId : Nat) : async () {
    switch (propertyListings.get(propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?_) {};
    };
    let currentCount = switch (propertyViewCounts.get(propertyId)) {
      case (null) { 0 };
      case (?count) { count };
    };
    propertyViewCounts.add(propertyId, currentCount + 1);
  };

  // View counts / inquiry counts are operator intel, not storefront content —
  // gated like the sibling Ventra apps' business reads (read-audit standard).
  public query ({ caller }) func getListingStats(propertyId : Nat) : async ListingStats {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can view listing stats");
    };
    switch (propertyListings.get(propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?listing) {
        let views = switch (propertyViewCounts.get(propertyId)) {
          case (null) { 0 };
          case (?count) { count };
        };
        let inquiryCount = inquiries.values().filter(func(i) { i.propertyId == propertyId }).toArray().size();
        var favoriteCount = 0;
        for (favoritesSet in userFavorites.values()) {
          if (favoritesSet.contains(propertyId)) { favoriteCount += 1 };
        };
        let offerCount = offers.values().filter(func(o) { o.propertyId == propertyId }).toArray().size();
        let daysOnMarket = if (listing.status == #active) {
          let now = Int.abs(Time.now());
          let createdAt = Int.abs(listing.createdAt);
          let diff : Nat = if (now >= createdAt) { now - createdAt } else { 0 };
          diff / 86400_000_000_000;
        } else { 0 };
        { propertyId; viewCount = views; inquiryCount; favoriteCount; offerCount; daysOnMarket };
      };
    };
  };

  public query ({ caller }) func getListingStatsForAgent() : async [ListingStats] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view listing stats");
    };
    let agentListings = propertyListings.filter(func(_id, listing) {
      switch (listing.listedBy) {
        case (null) { false };
        case (?owner) { owner == caller };
      };
    });
    let statsList = List.empty<ListingStats>();
    for (listing in agentListings.values()) {
      switch (getListingStatsHelper(listing.id)) {
        case (null) {};
        case (?s) { statsList.add(s) };
      };
    };
    statsList.toArray();
  };

  public query ({ caller }) func getAllListingStats() : async [ListingStats] {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can view listing stats");
    };
    let statsList = List.empty<ListingStats>();
    for (listing in propertyListings.values()) {
      switch (getListingStatsHelper(listing.id)) {
        case (null) {};
        case (?s) { statsList.add(s) };
      };
    };
    statsList.toArray();
  };

  func getListingStatsHelper(propertyId : Nat) : ?ListingStats {
    switch (propertyListings.get(propertyId)) {
      case (null) { null };
      case (?listing) {
        let views = switch (propertyViewCounts.get(propertyId)) {
          case (null) { 0 };
          case (?count) { count };
        };
        let inquiryCount = inquiries.values().filter(func(i) { i.propertyId == propertyId }).toArray().size();
        var favoriteCount = 0;
        for (favoritesSet in userFavorites.values()) {
          if (favoritesSet.contains(propertyId)) { favoriteCount += 1 };
        };
        let offerCount = offers.values().filter(func(o) { o.propertyId == propertyId }).toArray().size();
        let daysOnMarket = if (listing.status == #active) {
          let now = Int.abs(Time.now());
          let createdAt = Int.abs(listing.createdAt);
          let diff : Nat = if (now >= createdAt) { now - createdAt } else { 0 };
          diff / 86400_000_000_000;
        } else { 0 };
        ?{ propertyId; viewCount = views; inquiryCount; favoriteCount; offerCount; daysOnMarket };
      };
    };
  };

  // -------------------------------------------------------------------------
  // Messaging -- Persistent Conversations and Messages
  // -------------------------------------------------------------------------

  public shared ({ caller }) func createOrGetConversation(propertyId : Nat) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can start conversations");
    };

    let listing = switch (propertyListings.get(propertyId)) {
      case (null) { Runtime.trap("Property listing not found") };
      case (?l) { l };
    };

    for ((id, convo) in conversations.entries()) {
      if (convo.propertyId == propertyId and convo.buyerId == caller) {
        return id;
      };
    };

    let id = nextConversationId;
    let now = Time.now();
    let newConvo : Conversation = {
      id;
      propertyId;
      propertyTitle = listing.title;
      buyerId = caller;
      agentId = listing.listedBy;
      lastMessage = "";
      lastMessageAt = now;
      createdAt = now;
    };
    conversations.add(id, newConvo);
    nextConversationId += 1;
    id;
  };

  public shared ({ caller }) func sendMessage(conversationId : Nat, text : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can send messages");
    };
    assertNotSuspended(caller);

    let convo = switch (conversations.get(conversationId)) {
      case (null) { Runtime.trap("Conversation not found") };
      case (?c) { c };
    };

    let isBuyer = convo.buyerId == caller;
    let isAgent = switch (convo.agentId) {
      case (null) { false };
      case (?agentId) { agentId == caller };
    };
    if (not isBuyer and not isAgent and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only conversation participants can send messages");
    };

    let id = nextMessageId;
    let now = Time.now();
    let newMsg : Message = { id; conversationId; senderId = caller; text; timestamp = now };
    chatMessages.add(id, newMsg);
    nextMessageId += 1;

    let updatedConvo : Conversation = { convo with lastMessage = text; lastMessageAt = now };
    conversations.add(conversationId, updatedConvo);

    id;
  };

  public query ({ caller }) func getMyConversations() : async [Conversation] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view conversations");
    };
    conversations.values().filter(func(c) {
      let isBuyer = c.buyerId == caller;
      let isAgent = switch (c.agentId) {
        case (null) { false };
        case (?agentId) { agentId == caller };
      };
      isBuyer or isAgent;
    }).toArray();
  };

  public query ({ caller }) func getConversationMessages(conversationId : Nat) : async [Message] {
    let convo = switch (conversations.get(conversationId)) {
      case (null) { Runtime.trap("Conversation not found") };
      case (?c) { c };
    };

    let isBuyer = convo.buyerId == caller;
    let isAgent = switch (convo.agentId) {
      case (null) { false };
      case (?agentId) { agentId == caller };
    };
    if (not isBuyer and not isAgent and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only conversation participants can view messages");
    };

    chatMessages.values().filter(func(m) { m.conversationId == conversationId }).toArray();
  };

  // -------------------------------------------------------------------------
  // Seed Data -- 35 listings, 8 cities, rich features, varied statuses
  // -------------------------------------------------------------------------
  // Internal helper to create a notification
  func createNotification(userId : Principal, message : Text, notifType : NotificationType, relatedId : ?Nat) {
    let id = nextNotificationId;
    let notif : Notification = {
      id;
      userId;
      message;
      notifType;
      relatedId;
      isRead = false;
      timestamp = Time.now();
    };
    notifications.add(id, notif);
    nextNotificationId += 1;
  };

  // Notification endpoints
  public query ({ caller }) func getNotifications() : async [Notification] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    notifications.values().filter(func(n) { n.userId == caller }).toArray();
  };

  public shared ({ caller }) func markNotificationRead(id : Nat) : async () {
    switch (notifications.get(id)) {
      case (null) {};
      case (?n) {
        if (n.userId == caller) {
          notifications.add(id, { n with isRead = true });
        };
      };
    };
  };

  public shared ({ caller }) func markAllNotificationsRead() : async () {
    for ((id, n) in notifications.entries()) {
      if (n.userId == caller) {
        notifications.add(id, { n with isRead = true });
      };
    };
  };

  // Returns only #priceAlert notifications for the given user, newest first.
  public query ({ caller }) func getUserPriceAlerts(userId : Principal) : async [Notification] {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own price alerts");
    };
    let result = List.empty<Notification>();
    for ((_, n) in notifications.entries()) {
      if (n.userId == userId) {
        switch (n.notifType) {
          case (#priceAlert) { result.add(n) };
          case _ {};
        };
      };
    };
    // Sort newest first by timestamp (descending)
    let arr = result.toArray();
    arr.sort(func(a : Notification, b : Notification) : { #less; #equal; #greater } {
      Int.compare(b.timestamp, a.timestamp);
    });
  };

  // ─── Agent Applications ───────────────────────────────────────────────────

  public shared ({ caller }) func submitAgentApplication(app : AgentApplication) : async { #ok : Nat; #err : { #alreadyApplied; #validationError } } {
    // Must be signed in — all anonymous callers share one principal, so an anonymous
    // submission would collide with (and overwrite) every other anonymous applicant.
    if (caller.isAnonymous()) {
      return #err(#validationError);
    };
    // Validate required fields
    if (app.name == "" or app.licenseNumber == "" or app.brokerage == "" or app.email == "") {
      return #err(#validationError);
    };
    // Check for existing pending or approved application; allow reapplication on rejected
    for ((_, existing) in agentApplications.entries()) {
      if (existing.applicant == caller) {
        switch (existing.status) {
          case (#pending) { return #err(#alreadyApplied) };
          case (#approved) { return #err(#alreadyApplied) };
          case (#rejected) {
            // Remove the old rejected application so we can create a fresh one
            agentApplications.remove(existing.id);
          };
        };
      };
    };
    let id = nextAgentApplicationId;
    nextAgentApplicationId += 1;
    agentApplications.add(id, {
      app with
      id = id;
      applicant = caller;
      status = #pending;
      submittedAt = Time.now();
      rejectionReason = null;
    });
    #ok(id);
  };

  public query ({ caller }) func getPendingAgentApplications() : async [AgentApplication] {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    let result = List.empty<AgentApplication>();
    for ((_, app) in agentApplications.entries()) {
      switch (app.status) {
        case (#pending) { result.add(app) };
        case _ {};
      };
    };
    result.toArray();
  };

  public shared ({ caller }) func approveAgentApplication(appId : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    switch (agentApplications.get(appId)) {
      case null { Runtime.trap("Application not found") };
      case (?app) {
        agentApplications.add(appId, { app with status = #approved });
        // Upsert user profile with role=#agent — always, even if no profile existed
        switch (userProfiles.get(app.applicant)) {
          case (?profile) {
            userProfiles.add(app.applicant, { profile with role = #agent });
          };
          case null {
            userProfiles.add(app.applicant, {
              name = app.name;
              email = app.email;
              phone = "";
              role = #agent;
              isSuspended = false;
              createdAt = Time.now();
              avatarUrl = null;
              recentlyViewedListings = [];
            });
          };
        };
        createNotification(app.applicant, "Congratulations! Your agent application has been approved.", #general, ?appId);
      };
    };
  };

  public shared ({ caller }) func rejectAgentApplication(appId : Nat, reason : ?Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    switch (agentApplications.get(appId)) {
      case null { Runtime.trap("Application not found") };
      case (?app) {
        agentApplications.add(appId, { app with status = #rejected; rejectionReason = reason });
        createNotification(app.applicant, "Your agent application has been reviewed. Please contact support for more information.", #general, ?appId);
      };
    };
  };


  public shared ({ caller }) func setAvatarUrl(url : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update their avatar");
    };
    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found: save your profile first") };
      case (?profile) {
        userProfiles.add(caller, { profile with avatarUrl = ?url });
      };
    };
  };

  // Recently Viewed Listings
  public shared ({ caller }) func addRecentlyViewed(listingId : Nat) : async () {
    if (caller.isAnonymous()) {
      return; // silently ignore anonymous callers
    };
    let existing = userProfiles.get(caller);
    let profile = switch (existing) {
      case (?p) { p };
      case null {
        // No profile yet — nothing to update
        return;
      };
    };
    // Remove any existing occurrence of this listingId, then prepend, cap at 10
    let deduped = profile.recentlyViewedListings.filter(func(id) { id != listingId });
    let capped = if (deduped.size() >= 10) {
      deduped.sliceToArray(0, 9);
    } else {
      deduped;
    };
    let updated = [listingId].concat(capped);
    userProfiles.add(caller, { profile with recentlyViewedListings = updated });
  };

  public query ({ caller }) func getRecentlyViewed() : async [Nat] {
    if (caller.isAnonymous()) {
      return [];
    };
    switch (userProfiles.get(caller)) {
      case null { [] };
      case (?profile) { profile.recentlyViewedListings };
    };
  };

  public shared ({ caller }) func clearRecentlyViewed() : async () {
    if (caller.isAnonymous()) {
      return;
    };
    switch (userProfiles.get(caller)) {
      case null {};
      case (?profile) {
        userProfiles.add(caller, { profile with recentlyViewedListings = [] });
      };
    };
  };

  // Admin-only: manually trigger saved-search alert checks for an existing listing.
  // (Was a public endpoint that let anyone fire alert emails for any listing.)
  public shared ({ caller }) func checkNewListingAlerts(listingId : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    switch (propertyListings.get(listingId)) {
      case null {};
      case (?listing) { await checkSavedSearchAlerts(listing) };
    };
  };

  public query ({ caller }) func getMyAgentApplication() : async ?AgentApplication {
    for ((_, app) in agentApplications.entries()) {
      if (app.applicant == caller) return ?app;
    };
    null;
  };


  // Admin: look up any application by principal
  public query ({ caller }) func getAgentApplicationByPrincipal(principal : Principal) : async ?AgentApplication {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    for ((_, app) in agentApplications.entries()) {
      if (app.applicant == principal) return ?app;
    };
    null;
  };

  // ─── Seller Leads (public "List your home" wizard) ────────────────────────

  // Capture a seller lead from the public Sell wizard. Auth-optional: if the caller
  // is signed in we record their principal so an agent can follow up in-app.
  public shared ({ caller }) func submitSellerLead(lead : SellerLead) : async Nat {
    if (lead.contactName == "" or (lead.contactEmail == "" and lead.contactPhone == "")) {
      Runtime.trap("A name and at least one contact method are required");
    };
    let submittedBy = if (caller.isAnonymous()) null else ?caller;
    let id = nextSellerLeadId;
    nextSellerLeadId += 1;
    sellerLeads.add(id, { lead with id; submittedBy; status = #new; createdAt = Time.now() });
    id;
  };

  // Agent/admin inbox of seller leads, newest first.
  public query ({ caller }) func getSellerLeads() : async [SellerLead] {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can view seller leads");
    };
    let result = List.empty<SellerLead>();
    for ((_, lead) in sellerLeads.entries()) { result.add(lead) };
    let arr = result.toArray();
    arr.sort(func(a : SellerLead, b : SellerLead) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt);
    });
  };

  // Agent/admin: advance a seller lead through the pipeline.
  public shared ({ caller }) func updateSellerLeadStatus(leadId : Nat, status : Types.SellerLeadStatus) : async () {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can update seller leads");
    };
    switch (sellerLeads.get(leadId)) {
      case (null) { Runtime.trap("Seller lead not found") };
      case (?lead) { sellerLeads.add(leadId, { lead with status }) };
    };
  };

  // ─── Ventra smart layer (VENTRA.md §5b engines · §5c setup-ease) ──────────
  // Engines are deterministic queries returning structured facts over THIS
  // instance's own data. They propose, never act; abstention is a return value.

  // Forces a wasm delta on otherwise frontend-only pushes (IC0537 revival rule)
  // and gives probes a liveness read. Bump the literal when a deploy would ship
  // no other backend change.
  public query func deployStamp() : async Text { "2026-07-22a" };

  public query ({ caller }) func getAgencyConfig() : async ?AgencyConfig {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can read agency configuration");
    };
    agencyConfig;
  };

  public shared ({ caller }) func setAgencyConfig(config : AgencyConfig) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can configure the agency");
    };
    agencyConfig := ?config;
  };

  // Caller-scoped offers across the agent's whole book — replaces the
  // per-property fan-out over getOffersForProperty, which traps on non-owned
  // listings and forced the frontend into allSettled workarounds.
  public query ({ caller }) func getOffersForAgent() : async [Offer] {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can view their offers");
    };
    offers.values().filter(
      func(o) {
        switch (propertyListings.get(o.propertyId)) {
          case (?l) {
            switch (l.listedBy) {
              case (?owner) { owner == caller };
              case null { false };
            };
          };
          case null { false };
        };
      }
    ).toArray();
  };

  // Agent confirms a concrete viewing time for a tour request. Real data entered
  // by the person who knows it — the schedule never fabricates clock times.
  public shared ({ caller }) func setTourSlot(tourId : Nat, slot : Text) : async () {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can set viewing times");
    };
    switch (tourRequests.get(tourId)) {
      case (null) { Runtime.trap("Tour request not found") };
      case (?t) {
        let owns = switch (propertyListings.get(t.propertyId)) {
          case (?l) {
            switch (l.listedBy) {
              case (?owner) { owner == caller };
              case null { false };
            };
          };
          case null { false };
        };
        if (not owns and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the listing's agent can set its viewing times");
        };
        tourSlots.add(tourId, slot);
      };
    };
  };

  public query ({ caller }) func getTourSlotsForAgent() : async [(Nat, Text)] {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can view viewing times");
    };
    let isAdminCaller = AccessControl.isAdmin(accessControlState, caller);
    let result = List.empty<(Nat, Text)>();
    for ((tourId, slot) in tourSlots.entries()) {
      let mine = switch (tourRequests.get(tourId)) {
        case (?t) {
          switch (propertyListings.get(t.propertyId)) {
            case (?l) {
              switch (l.listedBy) {
                case (?owner) { owner == caller };
                case null { false };
              };
            };
            case null { false };
          };
        };
        case null { false };
      };
      if (mine or isAdminCaller) { result.add((tourId, slot)) };
    };
    result.toArray();
  };

  private func daysOn(createdAt : Int, now : Int) : Nat {
    let nowAbs = Int.abs(now);
    let createdAbs = Int.abs(createdAt);
    let diff : Nat = if (nowAbs >= createdAbs) { nowAbs - createdAbs } else { 0 };
    diff / 86400_000_000_000;
  };

  private func medianNat(xs : [Nat]) : Nat {
    let sorted = xs.sort();
    let n = sorted.size();
    if (n == 0) return 0;
    if (n % 2 == 1) { sorted[n / 2] } else {
      (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    };
  };

  // WATCH engine: unprompted flags judged against this instance's OWN history.
  // Scope: the caller's listings (admins see the whole book). Every flag carries
  // the numerics that fired it; the frontend renders at most 3 per surface
  // (attention budget) — the engine itself never ranks people, only listings.
  public query ({ caller }) func getWatchdogFlags() : async WatchdogResult {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only agents or admins can read watchdog flags");
    };
    let isAdminCaller = AccessControl.isAdmin(accessControlState, caller);
    let now = Time.now();
    let flags = List.empty<EstateFlag>();
    var evaluated = 0;
    var abstained = 0;
    for ((id, l) in propertyListings.entries()) {
      let mine = switch (l.listedBy) {
        case (?owner) { owner == caller };
        case null { false };
      };
      if (l.status == #active and (mine or isAdminCaller)) {
        evaluated += 1;
        let dom = daysOn(l.createdAt, now);

        // Segment = OTHER active listings, same city + listing type — this
        // instance's own data, never "the market".
        let segmentDays = List.empty<Nat>();
        for ((oid, o) in propertyListings.entries()) {
          if (oid != id and o.status == #active and o.address.city == l.address.city and o.listingType == l.listingType) {
            segmentDays.add(daysOn(o.createdAt, now));
          };
        };
        let segArr = segmentDays.toArray();
        if (segArr.size() < 3) {
          // THRESHOLD-RATIONALE: below 3 comparables a median is an anecdote;
          // the engine abstains rather than judging against noise.
          abstained += 1;
        } else {
          let median = medianNat(segArr);
          // THRESHOLD-RATIONALE: 2x the segment's own median marks a clear
          // outlier without per-market tuning; the 14-day floor keeps freshly
          // listed properties quiet while buyers are still finding them.
          if (dom >= 14 and dom > median * 2) {
            flags.add(#listingStale { propertyId = id; title = l.title; daysOnMarket = dom; segmentMedianDays = median; segmentSize = segArr.size(); city = l.address.city; listingType = l.listingType });
          };
        };

        var confirmedViewings = 0;
        for (t in tourRequests.values()) {
          if (t.propertyId == id and t.status == #confirmed) { confirmedViewings += 1 };
        };
        var offerCount = 0;
        for (o in offers.values()) {
          if (o.propertyId == id) { offerCount += 1 };
        };
        // THRESHOLD-RATIONALE: three confirmed viewings with zero offers is
        // where "no interest" stops explaining the silence and price becomes
        // the open question; the 14-day floor gives viewers time to act.
        if (confirmedViewings >= 3 and offerCount == 0 and dom >= 14) {
          flags.add(#viewingsNoOffer { propertyId = id; title = l.title; confirmedViewings; daysOnMarket = dom; price = l.price });
        };
      };
    };
    { flags = flags.toArray(); listingsEvaluated = evaluated; listingsAbstained = abstained };
  };

  // Agent-legible manifest of this canister's console-relevant capabilities.
  // `step` tags engine queries with their ladder verb; null = plain record op.
  public query func describeCapabilities() : async [Capability] {
    [
      { name = "deployStamp"; kind = #read; summary = "Deploy liveness stamp"; args = ""; returns = "Text"; requiresAuth = false; step = null },
      { name = "getAgencyConfig"; kind = #read; summary = "Agency setup answer + shop-level defaults"; args = ""; returns = "?AgencyConfig"; requiresAuth = true; step = null },
      { name = "setAgencyConfig"; kind = #write; summary = "Configure the agency (admin)"; args = "AgencyConfig"; returns = "()"; requiresAuth = true; step = null },
      { name = "getAllPropertyListings"; kind = #read; summary = "Public listing catalog"; args = ""; returns = "[PropertyListing]"; requiresAuth = false; step = null },
      { name = "getPropertyListing"; kind = #read; summary = "One public listing"; args = "Nat"; returns = "PropertyListing"; requiresAuth = false; step = null },
      { name = "createPropertyListing"; kind = #write; summary = "Create a listing (agent)"; args = "PropertyListing"; returns = "Nat"; requiresAuth = true; step = null },
      { name = "updatePropertyListing"; kind = #write; summary = "Update a listing (owner/admin)"; args = "Nat, PropertyListing"; returns = "()"; requiresAuth = true; step = null },
      { name = "updateListingStatus"; kind = #write; summary = "Advance a listing's status"; args = "Nat, ListingStatus"; returns = "()"; requiresAuth = true; step = null },
      { name = "getAgentDirectory"; kind = #read; summary = "Public agent directory"; args = ""; returns = "[PublicAgent]"; requiresAuth = false; step = null },
      { name = "submitInquiry"; kind = #write; summary = "Buyer inquiry on a listing"; args = "Inquiry"; returns = "Nat"; requiresAuth = true; step = null },
      { name = "getInquiriesForAgentCaller"; kind = #read; summary = "Caller's inquiry inbox"; args = ""; returns = "[InquiryWithRead]"; requiresAuth = true; step = null },
      { name = "submitTourRequest"; kind = #write; summary = "Buyer viewing request"; args = "TourRequest"; returns = "Nat"; requiresAuth = true; step = null },
      { name = "getTourRequestsByAgent"; kind = #read; summary = "Caller's viewing requests"; args = ""; returns = "[TourRequest]"; requiresAuth = true; step = null },
      { name = "setTourSlot"; kind = #write; summary = "Confirm a viewing time"; args = "Nat, Text"; returns = "()"; requiresAuth = true; step = null },
      { name = "getTourSlotsForAgent"; kind = #read; summary = "Confirmed viewing times"; args = ""; returns = "[(Nat, Text)]"; requiresAuth = true; step = null },
      { name = "submitOffer"; kind = #write; summary = "Buyer offer on a listing"; args = "Offer"; returns = "Nat"; requiresAuth = true; step = null },
      { name = "getOffersForAgent"; kind = #read; summary = "Offers across the caller's book"; args = ""; returns = "[Offer]"; requiresAuth = true; step = null },
      { name = "updateOfferStatus"; kind = #write; summary = "Accept/reject an offer (owner)"; args = "Nat, OfferStatus"; returns = "()"; requiresAuth = true; step = null },
      { name = "submitSellerLead"; kind = #write; summary = "Seller 'list my home' lead"; args = "SellerLead"; returns = "Nat"; requiresAuth = false; step = null },
      { name = "getSellerLeads"; kind = #read; summary = "Shared seller-lead inbox"; args = ""; returns = "[SellerLead]"; requiresAuth = true; step = null },
      { name = "getListingStatsForAgent"; kind = #read; summary = "Totals per listing in the caller's book"; args = ""; returns = "[ListingStats]"; requiresAuth = true; step = ?#measure },
      { name = "getAllListingStats"; kind = #read; summary = "Totals per listing, whole book"; args = ""; returns = "[ListingStats]"; requiresAuth = true; step = ?#measure },
      { name = "getWatchdogFlags"; kind = #read; summary = "Unprompted flags vs each segment's own history"; args = ""; returns = "WatchdogResult"; requiresAuth = true; step = ?#watch },
    ];
  };

  // ─── Demo / sample data (opt-in) ──────────────────────────────────────────

  // Opt-in: assign a slice of unowned seed listings to the calling agent/admin and
  // generate sample offers / tours / inquiries (+ notifications) against them from
  // synthetic demo buyers — so the operator console has something to manage on a
  // fresh install (seed listings ship with listedBy = null). Idempotent: re-running
  // once the caller already owns listings is a no-op.
  public shared ({ caller }) func claimDemoListings() : async {
    claimedListings : Nat;
    offers : Nat;
    tours : Nat;
    inquiries : Nat;
  } {
    if (not isAgentOrAdmin(caller)) {
      Runtime.trap("Unauthorized: only an agent or admin can load sample data");
    };
    assertNotSuspended(caller);
    let now = Time.now();

    // Idempotency: if the caller already owns listings, don't re-seed.
    var owned = 0;
    for ((_, l) in propertyListings.entries()) {
      switch (l.listedBy) { case (?o) { if (o == caller) owned += 1 }; case null {} };
    };
    if (owned > 0) {
      return { claimedListings = owned; offers = 0; tours = 0; inquiries = 0 };
    };

    // 1. Assign up to 10 currently-unowned listings to the caller.
    let toClaim = List.empty<Nat>();
    for ((id, l) in propertyListings.entries()) {
      if (toClaim.size() < 10) {
        switch (l.listedBy) { case null { toClaim.add(id) }; case (?_) {} };
      };
    };
    let claimedIds = toClaim.toArray();
    // Stagger the claimed listings' ages (5–86 days back) so days-on-market has
    // honest variance — time-based engines are meaningless over a book where
    // everything was born the same second.
    let dayNs : Int = 86400_000_000_000;
    var claimIdx = 0;
    for (id in claimedIds.vals()) {
      switch (propertyListings.get(id)) {
        case (?l) {
          let createdAt = now - dayNs * (5 + 9 * claimIdx);
          propertyListings.add(id, { l with listedBy = ?caller; createdAt; updatedAt = now });
        };
        case null {};
      };
      claimIdx += 1;
    };
    if (claimedIds.size() == 0) {
      return { claimedListings = 0; offers = 0; tours = 0; inquiries = 0 };
    };

    // 2. Demo buyers (fixed synthetic principals + profiles so names render in the console).
    let buyers = [
      (Principal.fromText(demoBuyerIds[0]), "Jordan Rivera", "jordan.rivera@example.com", "(512) 555-0142"),
      (Principal.fromText(demoBuyerIds[1]), "Samantha Cho", "sam.cho@example.com", "(206) 555-0188"),
      (Principal.fromText(demoBuyerIds[2]), "Marcus Bell", "marcus.bell@example.com", "(305) 555-0119"),
    ];
    for ((p, name, email, phone) in buyers.vals()) {
      if (userProfiles.get(p) == null) {
        userProfiles.add(p, {
          name; email; phone; role = #buyer; isSuspended = false;
          createdAt = now; avatarUrl = null; recentlyViewedListings = [];
        });
      };
    };
    func pickListing(i : Nat) : Nat { claimedIds[i % claimedIds.size()] };
    func pickBuyer(i : Nat) : Principal { buyers[i % buyers.size()].0 };

    // 3a. Tour requests (mix of pending/confirmed) → Schedule + needs-you queue.
    let tourSpecs : [(Nat, Text, Text, TourRequestStatus)] = [
      (0, "2026-07-20", "Interested in a weekend showing.", #pending),
      (1, "2026-07-21", "Can we see it Saturday afternoon?", #confirmed),
      (2, "2026-07-22", "Relocating soon — keen to tour this one.", #pending),
      (3, "2026-07-23", "Please confirm availability for a viewing.", #pending),
    ];
    var tourCount = 0;
    for ((li, date, msg, status) in tourSpecs.vals()) {
      let id = nextTourRequestId;
      nextTourRequestId += 1;
      tourRequests.add(id, {
        id; propertyId = pickListing(li); userId = pickBuyer(li);
        requestedDate = date; message = msg; status;
        timestamp = now - dayNs * (1 + li); // staggered, not all "just now"
      });
      createNotification(caller, "New tour request for one of your listings", #tourRequested, ?id);
      tourCount += 1;
    };

    // 3b. Offers (percentages of list price) → Pipeline / Deals.
    let offerSpecs : [(Nat, Nat)] = [(0, 97), (1, 102), (2, 95)];
    var offerCount = 0;
    for ((li, pct) in offerSpecs.vals()) {
      let pid = pickListing(li);
      let price = switch (propertyListings.get(pid)) { case (?l) { l.price }; case null { 500_000 } };
      let id = nextOfferId;
      nextOfferId += 1;
      offers.add(id, {
        id; propertyId = pid; buyerId = pickBuyer(li); offerPrice = price * pct / 100;
        financingType = "conventional"; contingencies = ["inspection"];
        closingDate = "2026-08-30"; message = "Excited about this property.";
        status = #pending; timestamp = now - dayNs * (1 + li);
      });
      createNotification(caller, "New offer received on one of your listings", #offerSubmitted, ?id);
      offerCount += 1;
    };

    // 3c. Inquiries → Clients / Directory + Inquiries.
    let inquirySpecs : [(Nat, Text)] = [
      (0, "Is the asking price negotiable?"),
      (4, "Are there any recent renovations I should know about?"),
    ];
    var inquiryCount = 0;
    for ((li, msg) in inquirySpecs.vals()) {
      let id = nextInquiryId;
      nextInquiryId += 1;
      inquiries.add(id, { id; propertyId = pickListing(li); userId = pickBuyer(li); message = msg; timestamp = now - dayNs * (2 + li) });
      createNotification(caller, "New inquiry on one of your listings", #inquiryReceived, ?id);
      inquiryCount += 1;
    };

    { claimedListings = claimedIds.size(); offers = offerCount; tours = tourCount; inquiries = inquiryCount };
  };

  // Fresh-install seeding. postupgrade covers the upgrade path; this covers install.
  // ensureSeeded is idempotent, so running on both paths is safe.
  ensureSeeded();

};

