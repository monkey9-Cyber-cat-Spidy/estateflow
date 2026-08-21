import Map "mo:core/Map";
import Time "mo:core/Time";
import Types "Types";

module {
  type PropertyListing = Types.PropertyListing;
  type ListingType = Types.ListingType;
  type PropertyType = Types.PropertyType;
  type ListingStatus = Types.ListingStatus;

  // Seed entry point — call with the actor's propertyListings map and nextPropertyId wrapper
  public func seedPropertyListings(
    propertyListings : Map.Map<Nat, PropertyListing>,
    idState : { var nextPropertyId : Nat }
  ) {
    seedAustin(propertyListings, idState);
    seedNewYork(propertyListings, idState);
    seedDenver(propertyListings, idState);
    seedSeattle(propertyListings, idState);
    seedMiami(propertyListings, idState);
    seedOtherCities(propertyListings, idState);
  };

  func addListing(
    propertyListings : Map.Map<Nat, PropertyListing>,
    idState : { var nextPropertyId : Nat },
    title : Text,
    listingType : ListingType,
    propertyType : PropertyType,
    price : Nat,
    previousPrice : ?Nat,
    priceHistory : [{ date : Nat64; price : Nat }],
    isVerified : Bool,
    street : Text,
    city : Text,
    state : Text,
    zip : Text,
    bedrooms : Nat,
    bathrooms : Nat,
    sqft : Nat,
    description : Text,
    amenities : [Text],
    features : [Text],
    status : ListingStatus,
    yearBuilt : ?Nat,
    lotSizeSqft : ?Nat,
    parkingSpaces : ?Nat,
    hoaFeeMonthly : ?Nat,
    mlsNumber : ?Text,
    lat : ?Int,
    lng : ?Int
  ) {
    let id = idState.nextPropertyId;
    let now = Time.now();
    // Stagger listing ages deterministically (3–99 days back, keyed off the id):
    // a fleet all born the same second gives days-on-market zero variance, which
    // makes the watchdog engine's segment medians meaningless. (id*17 mod 97
    // scatters ages non-monotonically; no Random API needed.)
    let dayNs : Int = 86400_000_000_000;
    let createdAt = now - dayNs * ((id * 17) % 97 + 3);
    let listing : PropertyListing = {
      id;
      listingType;
      title;
      propertyType;
      status;
      price;
      previousPrice;
      priceHistory;
      isVerified;
      address = { street; city; state; zip; country = "USA" };
      bedrooms;
      bathrooms;
      squareFeet = sqft;
      description;
      amenities;
      features;
      photos = [];
      floorPlan = null;
      listedBy = null;
      createdAt;
      updatedAt = createdAt;
      videoUrl = null;
      yearBuilt;
      lotSizeSqft;
      parkingSpaces;
      hoaFeeMonthly;
      mlsNumber;
      lat;
      lng;
    };
    propertyListings.add(id, listing);
    idState.nextPropertyId += 1;
  };

  func seedAustin(propertyListings : Map.Map<Nat, PropertyListing>, idState : { var nextPropertyId : Nat }) {
    addListing(
      propertyListings, idState,
      "Modern Bouldin Creek Home", #sale, #house, 875_000, ?925_000,
      [{ date = (1714521600000 : Nat64); price = 910_000 }, { date = (1719792000000 : Nat64); price = 925_000 }, { date = (1722470400000 : Nat64); price = 925_000 }, { date = (1727740800000 : Nat64); price = 905_000 }, { date = (1735689600000 : Nat64); price = 890_000 }, { date = (1740960000000 : Nat64); price = 880_000 }, { date = (1746057600000 : Nat64); price = 875_000 }],
      true,
      "2841 S 1st St", "Austin", "TX", "78704", 3, 3, 2400,
      "Stunning modern home in the heart of Bouldin Creek with an open floor plan, chef's kitchen with waterfall island, and private backyard oasis. Floor-to-ceiling windows flood every room with natural light.",
      ["Pool", "Garage", "Deck", "Smart Home"],
      ["Quartz countertops", "Hardwood floors throughout", "Solar panels", "EV charging outlet", "Custom built-ins", "Spa-style primary bath"],
      #active, ?2021, ?4200, ?2, ?0, ?"MLS-ATX-001", ?30250000, ?-97750000
    );
    addListing(
      propertyListings, idState,
      "East Austin Craftsman", #sale, #house, 625_000, null,
      [{ date = (1714521600000 : Nat64); price = 545_000 }, { date = (1719792000000 : Nat64); price = 560_000 }, { date = (1722470400000 : Nat64); price = 575_000 }, { date = (1727740800000 : Nat64); price = 590_000 }, { date = (1735689600000 : Nat64); price = 610_000 }, { date = (1740960000000 : Nat64); price = 620_000 }, { date = (1746057600000 : Nat64); price = 625_000 }],
      false,
      "1204 Willow St", "Austin", "TX", "78702", 3, 2, 1850,
      "Charming 1948 craftsman bungalow two blocks from the heart of East Austin. Original hardwood floors, exposed beam ceilings, an updated Bertazzoni kitchen, and a shaded back deck perfect for Austin evenings.",
      ["Garage", "Deck", "Hardwood Floors"],
      ["Original hardwood floors", "Exposed beam ceilings", "Updated kitchen appliances", "Clawfoot soaking tub", "Mature oak tree backyard"],
      #pending, ?1948, ?5800, ?1, ?0, ?"MLS-ATX-002", ?30261000, ?-97718000
    );
    addListing(
      propertyListings, idState,
      "Downtown Austin Condo", #sale, #condo, 520_000, null,
      [{ date = (1714521600000 : Nat64); price = 510_000 }, { date = (1719792000000 : Nat64); price = 515_000 }, { date = (1722470400000 : Nat64); price = 518_000 }, { date = (1727740800000 : Nat64); price = 520_000 }, { date = (1735689600000 : Nat64); price = 519_000 }, { date = (1740960000000 : Nat64); price = 521_000 }, { date = (1746057600000 : Nat64); price = 520_000 }],
      false,
      "360 Nueces St #1204", "Austin", "TX", "78701", 1, 1, 820,
      "Luxury high-rise unit on the 12th floor with floor-to-ceiling windows and panoramic city views. Resort-quality amenities and walk-score of 98.",
      ["Concierge", "Gym", "Pool", "Rooftop"],
      ["Floor-to-ceiling windows", "Italian tile throughout", "Integrated smart lighting", "Wine fridge", "City skyline views"],
      #active, ?2017, null, ?1, ?650, ?"MLS-ATX-003", ?30266000, ?-97748000
    );
    addListing(
      propertyListings, idState,
      "Mueller Lake Park Townhouse", #sale, #townhouse, 580_000, null,
      [{ date = (1714521600000 : Nat64); price = 510_000 }, { date = (1719792000000 : Nat64); price = 525_000 }, { date = (1722470400000 : Nat64); price = 540_000 }, { date = (1727740800000 : Nat64); price = 555_000 }, { date = (1735689600000 : Nat64); price = 565_000 }, { date = (1740960000000 : Nat64); price = 572_000 }, { date = (1746057600000 : Nat64); price = 580_000 }],
      false,
      "4321 Mueller Blvd", "Austin", "TX", "78723", 3, 2, 1950,
      "Beautiful end-unit townhome in the award-winning Mueller community. Steps from the lake, farmers market, and hike-and-bike trails. Two-car garage and private patio.",
      ["Garage", "Patio", "Community Pool"],
      ["End-unit with extra windows", "Two-car garage", "Private fenced patio", "Stainless appliances", "Quartz countertops", "Community access to pool and parks"],
      #active, ?2019, ?2100, ?2, ?280, ?"MLS-ATX-004", ?30291000, ?-97700000
    );
    addListing(
      propertyListings, idState,
      "South Congress Apartment", #rent, #apartment, 2_800, null,
      [{ date = (1714521600000 : Nat64); price = 2_750 }, { date = (1719792000000 : Nat64); price = 2_800 }, { date = (1722470400000 : Nat64); price = 2_800 }, { date = (1727740800000 : Nat64); price = 2_800 }, { date = (1735689600000 : Nat64); price = 2_780 }, { date = (1740960000000 : Nat64); price = 2_800 }, { date = (1746057600000 : Nat64); price = 2_800 }],
      false,
      "1500 S Congress Ave #301", "Austin", "TX", "78704", 2, 2, 1100,
      "Stylish two-bedroom steps from the SoCo strip, Uchi, and Torchy's Tacos. Modern finishes, oversized windows, and in-unit laundry. Rooftop pool with skyline views.",
      ["Gym", "Pet Friendly", "In-Unit Laundry"],
      ["In-unit washer/dryer", "Quartz countertops", "Stainless appliances", "Walk-in closet", "Rooftop pool access"],
      #active, ?2016, null, ?1, ?0, ?"MLS-ATX-005", ?30242000, ?-97748000
    );
    addListing(
      propertyListings, idState,
      "Cedar Park Family Home", #sale, #house, 490_000, null,
      [{ date = (1714521600000 : Nat64); price = 430_000 }, { date = (1719792000000 : Nat64); price = 445_000 }, { date = (1722470400000 : Nat64); price = 455_000 }, { date = (1727740800000 : Nat64); price = 465_000 }, { date = (1735689600000 : Nat64); price = 475_000 }, { date = (1740960000000 : Nat64); price = 483_000 }, { date = (1746057600000 : Nat64); price = 490_000 }],
      false,
      "208 Dove Hollow Dr", "Austin", "TX", "78613", 4, 3, 2800,
      "Spacious family home in the top-rated Leander ISD zone. Large fenced backyard, open-concept kitchen with island, and a quiet cul-de-sac location close to Lakeline Mall and major employers.",
      ["Garage", "Backyard", "Covered Patio"],
      ["Open-concept kitchen", "Granite countertops", "Large fenced backyard", "Covered patio", "Two-car garage", "Game room upstairs"],
      #active, ?2008, ?7200, ?2, ?55, ?"MLS-ATX-006", ?30522000, ?-97820000
    );
    addListing(
      propertyListings, idState,
      "Lake Travis Waterfront Estate", #sale, #house, 2_200_000, null,
      [{ date = (1714521600000 : Nat64); price = 1_900_000 }, { date = (1717200000000 : Nat64); price = 1_950_000 }, { date = (1719792000000 : Nat64); price = 2_000_000 }, { date = (1722470400000 : Nat64); price = 2_050_000 }, { date = (1727740800000 : Nat64); price = 2_100_000 }, { date = (1735689600000 : Nat64); price = 2_150_000 }, { date = (1740960000000 : Nat64); price = 2_175_000 }, { date = (1746057600000 : Nat64); price = 2_200_000 }],
      true,
      "4800 Comanche Trail", "Austin", "TX", "78734", 5, 4, 5800,
      "Once-in-a-generation Lake Travis estate on a private 0.6-acre lot. Infinity pool perched over the water, private boat dock, professional home theater, and a temperature-controlled wine cellar.",
      ["Pool", "Boat Dock", "Garage", "Wine Cellar", "Home Theater"],
      ["Infinity pool with lake views", "Private covered boat dock", "8-seat home theater", "1,200-bottle wine cellar", "Outdoor summer kitchen", "Three-car garage", "Control4 smart home"],
      #active, ?2015, ?28000, ?3, ?0, ?"MLS-ATX-007", ?30376000, ?-97942000
    );
  };

  func seedNewYork(propertyListings : Map.Map<Nat, PropertyListing>, idState : { var nextPropertyId : Nat }) {
    addListing(
      propertyListings, idState,
      "SoHo Loft Apartment", #sale, #apartment, 2_500_000, null,
      [{ date = (1714521600000 : Nat64); price = 2_200_000 }, { date = (1719792000000 : Nat64); price = 2_280_000 }, { date = (1722470400000 : Nat64); price = 2_350_000 }, { date = (1727740800000 : Nat64); price = 2_400_000 }, { date = (1735689600000 : Nat64); price = 2_450_000 }, { date = (1740960000000 : Nat64); price = 2_480_000 }, { date = (1746057600000 : Nat64); price = 2_500_000 }],
      true,
      "155 Spring St #4A", "New York", "NY", "10012", 2, 2, 1800,
      "Rarely available full-floor SoHo loft with 12-ft ceilings, original cast-iron columns, and exposed brick throughout. Chef's kitchen with La Cornue range and marble island. Steps to the best of SoHo.",
      ["Doorman", "Elevator", "Storage"],
      ["12-ft ceilings", "Exposed cast-iron columns", "Exposed brick walls", "La Cornue chef's range", "Marble kitchen island", "Original pine floors", "Private storage unit"],
      #active, ?1905, null, ?1, ?1_200, ?"MLS-NYC-001", ?40724000, ?-74002000
    );
    addListing(
      propertyListings, idState,
      "Upper West Side Classic", #sale, #apartment, 1_850_000, ?1_950_000,
      [{ date = (1714521600000 : Nat64); price = 1_900_000 }, { date = (1719792000000 : Nat64); price = 1_950_000 }, { date = (1722470400000 : Nat64); price = 1_950_000 }, { date = (1727740800000 : Nat64); price = 1_950_000 }, { date = (1735689600000 : Nat64); price = 1_920_000 }, { date = (1740960000000 : Nat64); price = 1_880_000 }, { date = (1746057600000 : Nat64); price = 1_850_000 }],
      false,
      "320 West 86th St #7B", "New York", "NY", "10024", 3, 2, 1650,
      "Pre-war classic seven on a high floor with stunning Riverside Park and Hudson River views. Original herringbone floors, wood-burning fireplace, and a recently renovated chef's kitchen.",
      ["Doorman", "Elevator", "Laundry"],
      ["Herringbone hardwood floors", "Wood-burning fireplace", "Beamed ceilings", "Renovated kitchen with Sub-Zero", "Hudson River views", "Generous closets"],
      #active, ?1930, null, ?0, ?980, ?"MLS-NYC-002", ?40784000, ?-73978000
    );
    addListing(
      propertyListings, idState,
      "Williamsburg Studio", #rent, #apartment, 3_200, null,
      [{ date = (1714521600000 : Nat64); price = 3_100 }, { date = (1719792000000 : Nat64); price = 3_200 }, { date = (1722470400000 : Nat64); price = 3_200 }, { date = (1727740800000 : Nat64); price = 3_200 }, { date = (1735689600000 : Nat64); price = 3_200 }, { date = (1740960000000 : Nat64); price = 3_200 }, { date = (1746057600000 : Nat64); price = 3_200 }],
      false,
      "234 Bedford Ave #2F", "New York", "NY", "11211", 0, 1, 480,
      "Bright Williamsburg studio one block from the L train at Bedford Ave. Exposed brick, 10-ft ceilings, and a renovated kitchen. Building has a roof deck with Manhattan skyline views.",
      ["Pet Friendly", "Gym", "Roof Deck"],
      ["Exposed brick accent wall", "10-ft ceilings", "Renovated kitchen", "Hardwood floors", "Roof deck with Manhattan views"],
      #rented, ?2012, null, ?0, ?0, ?"MLS-NYC-003", ?40714000, ?-73957000
    );
    addListing(
      propertyListings, idState,
      "Brooklyn Heights Brownstone", #sale, #house, 3_200_000, null,
      [{ date = (1714521600000 : Nat64); price = 2_750_000 }, { date = (1719792000000 : Nat64); price = 2_850_000 }, { date = (1722470400000 : Nat64); price = 2_950_000 }, { date = (1727740800000 : Nat64); price = 3_000_000 }, { date = (1735689600000 : Nat64); price = 3_100_000 }, { date = (1735689600000 : Nat64); price = 3_150_000 }, { date = (1746057600000 : Nat64); price = 3_200_000 }],
      true,
      "47 Willow St", "New York", "NY", "11201", 4, 3, 3400,
      "Landmarked Brooklyn Heights brownstone on one of the neighborhood's most coveted blocks. Original Carrara marble fireplaces, pocket doors, and a private English garden. Manhattan skyline views from every floor.",
      ["Garden", "Basement", "Fireplace"],
      ["Carrara marble fireplaces in each room", "Original pocket doors", "Private English garden", "Patio with Manhattan views", "Finished cellar wine room", "Original plaster medallions"],
      #active, ?1895, ?1800, ?0, ?0, ?"MLS-NYC-004", ?40697000, ?-73993000
    );
    addListing(
      propertyListings, idState,
      "Midtown East 1BR Rental", #rent, #apartment, 4_500, null,
      [{ date = (1714521600000 : Nat64); price = 4_200 }, { date = (1719792000000 : Nat64); price = 4_300 }, { date = (1722470400000 : Nat64); price = 4_400 }, { date = (1727740800000 : Nat64); price = 4_400 }, { date = (1735689600000 : Nat64); price = 4_500 }, { date = (1740960000000 : Nat64); price = 4_500 }, { date = (1746057600000 : Nat64); price = 4_500 }],
      false,
      "425 E 51st St #18C", "New York", "NY", "10022", 1, 1, 750,
      "Bright, sunny 1-bedroom on a high floor in a luxury full-service building steps from Grand Central and the United Nations. City views from every window.",
      ["Doorman", "Gym", "Concierge", "Parking Available"],
      ["City views from every window", "Floor-to-ceiling windows", "Updated kitchen", "Walk-in closet", "24-hour concierge service"],
      #active, ?2004, null, ?0, ?0, ?"MLS-NYC-005", ?40756000, ?-73966000
    );
  };

  func seedDenver(propertyListings : Map.Map<Nat, PropertyListing>, idState : { var nextPropertyId : Nat }) {
    addListing(
      propertyListings, idState,
      "Washington Park Victorian", #sale, #house, 895_000, ?950_000,
      [{ date = (1714521600000 : Nat64); price = 940_000 }, { date = (1719792000000 : Nat64); price = 950_000 }, { date = (1722470400000 : Nat64); price = 950_000 }, { date = (1727740800000 : Nat64); price = 935_000 }, { date = (1735689600000 : Nat64); price = 920_000 }, { date = (1740960000000 : Nat64); price = 905_000 }, { date = (1746057600000 : Nat64); price = 895_000 }],
      false,
      "532 S Marion Pkwy", "Denver", "CO", "80209", 4, 3, 3100,
      "Lovingly restored 1905 Victorian directly on Washington Park Boulevard. Original quarter-sawn oak floors, restored period millwork, an updated chef's kitchen, and a wrap-around porch. One of Denver's most sought-after streets.",
      ["Garage", "Backyard", "Fireplace", "Hardwood Floors"],
      ["Quarter-sawn oak floors", "Restored period millwork", "Chef's kitchen with AGA range", "Three original fireplaces", "Wrap-around front porch", "Two-car detached garage", "Mature landscaping"],
      #active, ?1905, ?6200, ?2, ?0, ?"MLS-DEN-001", ?39700000, ?-104960000
    );
    addListing(
      propertyListings, idState,
      "LoDo Penthouse Condo", #sale, #condo, 1_100_000, null,
      [{ date = (1714521600000 : Nat64); price = 960_000 }, { date = (1719792000000 : Nat64); price = 990_000 }, { date = (1722470400000 : Nat64); price = 1_020_000 }, { date = (1727740800000 : Nat64); price = 1_050_000 }, { date = (1735689600000 : Nat64); price = 1_075_000 }, { date = (1740960000000 : Nat64); price = 1_090_000 }, { date = (1746057600000 : Nat64); price = 1_100_000 }],
      true,
      "1700 Bassett St #PH2", "Denver", "CO", "80202", 2, 2, 1950,
      "Dramatic LoDo penthouse with 800 sq ft of private rooftop terrace and unobstructed Rocky Mountain views. Polished concrete floors, Boffi kitchen, and floor-to-ceiling glass on three sides.",
      ["Rooftop Terrace", "Gym", "Concierge", "Garage"],
      ["800 sq ft private rooftop terrace", "Unobstructed mountain views", "Polished concrete floors", "Boffi kitchen cabinetry", "Sub-Zero and Wolf appliances", "Two assigned garage spaces", "Private elevator access"],
      #active, ?2018, null, ?2, ?850, ?"MLS-DEN-002", ?39753000, ?-104999000
    );
    addListing(
      propertyListings, idState,
      "Highlands Bungalow", #sale, #house, 720_000, null,
      [{ date = (1714521600000 : Nat64); price = 700_000 }, { date = (1719792000000 : Nat64); price = 708_000 }, { date = (1722470400000 : Nat64); price = 715_000 }, { date = (1727740800000 : Nat64); price = 718_000 }, { date = (1735689600000 : Nat64); price = 720_000 }, { date = (1740960000000 : Nat64); price = 720_000 }, { date = (1746057600000 : Nat64); price = 720_000 }],
      false,
      "3421 W 32nd Ave", "Denver", "CO", "80211", 3, 2, 1600,
      "Classic 1925 Highlands bungalow one block from 32nd Avenue restaurant row. Renovated kitchen with soapstone counters, updated bathrooms, original fir floors, and a covered front porch perfect for Colorado evenings.",
      ["Garage", "Porch", "Hardwood Floors"],
      ["Original fir hardwood floors", "Soapstone kitchen counters", "Renovated primary bathroom", "Covered front porch", "Fenced backyard with garden beds", "One-car detached garage"],
      #active, ?1925, ?4500, ?1, ?0, ?"MLS-DEN-003", ?39764000, ?-104990000
    );
    addListing(
      propertyListings, idState,
      "Stapleton Townhome", #sale, #townhouse, 545_000, null,
      [{ date = (1714521600000 : Nat64); price = 490_000 }, { date = (1719792000000 : Nat64); price = 505_000 }, { date = (1722470400000 : Nat64); price = 518_000 }, { date = (1727740800000 : Nat64); price = 530_000 }, { date = (1735689600000 : Nat64); price = 540_000 }, { date = (1740960000000 : Nat64); price = 545_000 }, { date = (1746057600000 : Nat64); price = 545_000 }],
      false,
      "8150 E 29th Ave", "Denver", "CO", "80238", 3, 3, 2100,
      "Contemporary Stapleton townhome with a private rooftop deck and attached two-car garage. Open main level with 10-ft ceilings, quartz waterfall island, and direct access to Central Park trails.",
      ["Rooftop Deck", "Garage", "Community Pool"],
      ["Private rooftop deck with mountain views", "10-ft ceilings on main level", "Quartz waterfall island", "Attached two-car garage", "Upgraded Bosch appliance package", "Smart thermostat and locks"],
      #sold, ?2016, ?1800, ?2, ?220, ?"MLS-DEN-004", ?39763000, ?-104887000
    );
    addListing(
      propertyListings, idState,
      "Capitol Hill Rental", #rent, #apartment, 1_950, null,
      [{ date = (1714521600000 : Nat64); price = 1_895 }, { date = (1719792000000 : Nat64); price = 1_895 }, { date = (1722470400000 : Nat64); price = 1_920 }, { date = (1727740800000 : Nat64); price = 1_950 }, { date = (1735689600000 : Nat64); price = 1_950 }, { date = (1740960000000 : Nat64); price = 1_950 }, { date = (1746057600000 : Nat64); price = 1_950 }],
      false,
      "1425 N Williams St #4", "Denver", "CO", "80218", 1, 1, 750,
      "Sunny top-floor Capitol Hill one-bedroom with original hardwood floors and updated kitchen. Steps from Cheesman Park and Denver's best coffee shops. Heat and water included.",
      ["Pet Friendly", "Laundry"],
      ["Original hardwood floors", "Updated kitchen", "Top-floor unit with natural light", "On-site laundry", "Heat and water included", "Bike storage room"],
      #active, ?1963, null, ?1, ?0, ?"MLS-DEN-005", ?39734000, ?-104965000
    );
  };

  func seedSeattle(propertyListings : Map.Map<Nat, PropertyListing>, idState : { var nextPropertyId : Nat }) {
    addListing(
      propertyListings, idState,
      "Capitol Hill Victorian", #sale, #house, 1_050_000, null,
      [{ date = (1714521600000 : Nat64); price = 920_000 }, { date = (1719792000000 : Nat64); price = 950_000 }, { date = (1722470400000 : Nat64); price = 975_000 }, { date = (1727740800000 : Nat64); price = 995_000 }, { date = (1735689600000 : Nat64); price = 1_015_000 }, { date = (1740960000000 : Nat64); price = 1_035_000 }, { date = (1746057600000 : Nat64); price = 1_050_000 }],
      false,
      "1421 E Olive Way", "Seattle", "WA", "98102", 3, 2, 2200,
      "Stunning 1908 Queen Anne Victorian in the heart of Capitol Hill. Restored original fir floors, ornate millwork, updated chef's kitchen, and a sweeping view deck overlooking the Cascade Mountains.",
      ["Garage", "Deck", "Fireplace"],
      ["Original fir floors", "Ornate Victorian millwork", "Updated chef's kitchen", "View deck with Cascade views", "Original claw-foot tub", "Gas fireplace", "One-car garage"],
      #active, ?1908, ?3800, ?1, ?0, ?"MLS-SEA-001", ?47618000, ?-122320000
    );
    addListing(
      propertyListings, idState,
      "South Lake Union Condo", #sale, #condo, 875_000, ?925_000,
      [{ date = (1714521600000 : Nat64); price = 910_000 }, { date = (1719792000000 : Nat64); price = 925_000 }, { date = (1722470400000 : Nat64); price = 925_000 }, { date = (1727740800000 : Nat64); price = 910_000 }, { date = (1735689600000 : Nat64); price = 895_000 }, { date = (1740960000000 : Nat64); price = 880_000 }, { date = (1746057600000 : Nat64); price = 875_000 }],
      false,
      "300 Westlake Ave N #1802", "Seattle", "WA", "98109", 2, 2, 1350,
      "Sleek 18th-floor South Lake Union condo with dual exposures framing Lake Union and the city skyline. Open kitchen with Gaggenau appliances, wide-plank oak floors, and resort-style building amenities.",
      ["Gym", "Concierge", "Rooftop", "Garage"],
      ["Lake Union and city views", "Wide-plank oak floors", "Gaggenau kitchen appliances", "Floor-to-ceiling windows", "Rooftop terrace with fire pits", "Bike storage and repair room"],
      #active, ?2015, null, ?1, ?720, ?"MLS-SEA-002", ?47625000, ?-122338000
    );
    addListing(
      propertyListings, idState,
      "Fremont Craftsman", #sale, #house, 980_000, null,
      [{ date = (1714521600000 : Nat64); price = 860_000 }, { date = (1719792000000 : Nat64); price = 890_000 }, { date = (1722470400000 : Nat64); price = 910_000 }, { date = (1727740800000 : Nat64); price = 935_000 }, { date = (1735689600000 : Nat64); price = 955_000 }, { date = (1740960000000 : Nat64); price = 970_000 }, { date = (1746057600000 : Nat64); price = 980_000 }],
      false,
      "523 N 36th St", "Seattle", "WA", "98103", 3, 2, 2050,
      "Classic 1919 Fremont craftsman steps from Fremont Sunday Market and the Burke-Gilman Trail. Period-correct restoration with a thoughtful modern kitchen addition, original fir floors, and a fully fenced backyard.",
      ["Garage", "Deck", "Hardwood Floors"],
      ["Original fir hardwood floors", "Period craftsman millwork", "Modern kitchen addition", "Clawfoot tub in primary bath", "Fully fenced backyard", "Covered front porch"],
      #pending, ?1919, ?5200, ?1, ?0, ?"MLS-SEA-003", ?47651000, ?-122350000
    );
    addListing(
      propertyListings, idState,
      "Bellevue Tech Apartment", #rent, #apartment, 3_400, null,
      [{ date = (1714521600000 : Nat64); price = 3_200 }, { date = (1719792000000 : Nat64); price = 3_300 }, { date = (1722470400000 : Nat64); price = 3_350 }, { date = (1727740800000 : Nat64); price = 3_400 }, { date = (1735689600000 : Nat64); price = 3_400 }, { date = (1740960000000 : Nat64); price = 3_400 }, { date = (1746057600000 : Nat64); price = 3_400 }],
      false,
      "700 112th Ave NE #1510", "Seattle", "WA", "98004", 2, 2, 1200,
      "Modern 15th-floor Bellevue apartment purpose-built for tech professionals. Walking distance to Amazon Bellevue, Microsoft Connector stops, and the Bellevue Collection.",
      ["Gym", "Pool", "Concierge", "EV Charging"],
      ["Floor-to-ceiling city views", "EV charging in garage", "Microsoft Connector stop outside", "Quartz countertops", "In-unit washer/dryer", "Package locker system"],
      #active, ?2019, null, ?1, ?0, ?"MLS-SEA-004", ?47614000, ?-122198000
    );
    addListing(
      propertyListings, idState,
      "Mercer Island Waterfront", #sale, #house, 3_500_000, null,
      [{ date = (1714521600000 : Nat64); price = 3_000_000 }, { date = (1719792000000 : Nat64); price = 3_100_000 }, { date = (1722470400000 : Nat64); price = 3_200_000 }, { date = (1727740800000 : Nat64); price = 3_300_000 }, { date = (1735689600000 : Nat64); price = 3_380_000 }, { date = (1740960000000 : Nat64); price = 3_450_000 }, { date = (1746057600000 : Nat64); price = 3_500_000 }],
      true,
      "2847 W Mercer Way", "Seattle", "WA", "98040", 5, 4, 5200,
      "Exceptional Mercer Island waterfront estate on 90 ft of private Lake Washington shoreline. Architecturally designed with a seamless indoor-outdoor flow, negative-edge hot tub perched over the water, and a covered boat house.",
      ["Pool", "Boat Dock", "Garage", "Hot Tub", "Home Office"],
      ["90 ft of private Lake Washington frontage", "Covered boat house with lift", "Negative-edge waterfront hot tub", "Wolf and Sub-Zero kitchen", "Home office with separate entrance", "Three-car garage", "Radiant heated floors throughout"],
      #active, ?2010, ?24000, ?3, ?0, ?"MLS-SEA-005", ?47555000, ?-122234000
    );
  };

  func seedMiami(propertyListings : Map.Map<Nat, PropertyListing>, idState : { var nextPropertyId : Nat }) {
    addListing(
      propertyListings, idState,
      "Coconut Grove Waterfront", #sale, #house, 4_200_000, null,
      [{ date = (1714521600000 : Nat64); price = 3_600_000 }, { date = (1719792000000 : Nat64); price = 3_750_000 }, { date = (1722470400000 : Nat64); price = 3_900_000 }, { date = (1727740800000 : Nat64); price = 4_000_000 }, { date = (1735689600000 : Nat64); price = 4_100_000 }, { date = (1740960000000 : Nat64); price = 4_150_000 }, { date = (1746057600000 : Nat64); price = 4_200_000 }],
      true,
      "3411 Poinciana Ave", "Miami", "FL", "33133", 5, 5, 7200,
      "Grand Coconut Grove bayfront estate behind private gates. A 200-ft dock, resort-style pool and spa, separate guest cottage, and lush two-acre grounds with mature fruit trees and koi ponds.",
      ["Pool", "Boat Dock", "Guest House", "Gym"],
      ["200-ft private dock", "Resort-style pool and spa", "Separate guest cottage", "Two acres of tropical grounds", "Summer kitchen and outdoor bar", "Whole-home Crestron automation", "Private gated entry"],
      #active, ?2017, ?18000, ?3, ?0, ?"MLS-MIA-001", ?25730000, ?-80240000
    );
    addListing(
      propertyListings, idState,
      "Brickell City Centre Condo", #sale, #condo, 980_000, ?1_050_000,
      [{ date = (1714521600000 : Nat64); price = 1_020_000 }, { date = (1719792000000 : Nat64); price = 1_050_000 }, { date = (1722470400000 : Nat64); price = 1_050_000 }, { date = (1727740800000 : Nat64); price = 1_030_000 }, { date = (1735689600000 : Nat64); price = 1_010_000 }, { date = (1740960000000 : Nat64); price = 990_000 }, { date = (1746057600000 : Nat64); price = 980_000 }],
      false,
      "68 SE 6th St #3201", "Miami", "FL", "33131", 2, 2, 1450,
      "Sleek 32nd-floor Brickell condo with floor-to-ceiling glass and sweeping Biscayne Bay views. Italian kitchen cabinetry, Bosch appliances, and direct skybridge access to Brickell City Centre mall.",
      ["Pool", "Gym", "Concierge", "Valet"],
      ["Biscayne Bay and city views", "Floor-to-ceiling glass", "Italian kitchen cabinetry", "Bosch appliances", "Skybridge to Brickell City Centre", "Two assigned parking spaces", "Resort-style pool deck"],
      #active, ?2020, null, ?2, ?1_500, ?"MLS-MIA-002", ?25765000, ?-80190000
    );
    addListing(
      propertyListings, idState,
      "Wynwood Townhouse", #sale, #townhouse, 750_000, null,
      [{ date = (1714521600000 : Nat64); price = 730_000 }, { date = (1719792000000 : Nat64); price = 740_000 }, { date = (1722470400000 : Nat64); price = 748_000 }, { date = (1727740800000 : Nat64); price = 750_000 }, { date = (1735689600000 : Nat64); price = 750_000 }, { date = (1740960000000 : Nat64); price = 750_000 }, { date = (1746057600000 : Nat64); price = 750_000 }],
      false,
      "2820 N Miami Ave", "Miami", "FL", "33127", 3, 3, 2100,
      "Architecturally striking 2022 townhouse in the center of Wynwood's art and restaurant district. Private rooftop terrace with Brickell skyline views, smart home technology, and an attached two-car garage.",
      ["Rooftop Terrace", "Garage", "Smart Home"],
      ["Private rooftop with city skyline views", "Lutron smart home system", "Bosch German appliances", "Porcelain tile throughout", "Attached two-car garage", "Pre-wired for EV charging", "Impact windows and doors"],
      #active, ?2022, ?2000, ?2, ?350, ?"MLS-MIA-003", ?25800000, ?-80196000
    );
    addListing(
      propertyListings, idState,
      "South Beach Studio", #rent, #apartment, 2_600, null,
      [{ date = (1714521600000 : Nat64); price = 2_500 }, { date = (1719792000000 : Nat64); price = 2_550 }, { date = (1722470400000 : Nat64); price = 2_600 }, { date = (1727740800000 : Nat64); price = 2_600 }, { date = (1735689600000 : Nat64); price = 2_600 }, { date = (1740960000000 : Nat64); price = 2_600 }, { date = (1746057600000 : Nat64); price = 2_600 }],
      false,
      "1437 Collins Ave #812", "Miami", "FL", "33139", 0, 1, 520,
      "Chic South Beach studio half a block from the Atlantic Ocean in a luxury boutique building. Fully gut-renovated with Italian cabinetry, Calacatta marble, and designer lighting throughout.",
      ["Pool", "Gym", "Concierge", "Beach Access"],
      ["Half-block from the beach", "Gut-renovated with Italian cabinetry", "Calacatta marble surfaces", "Designer lighting package", "Full concierge services", "Private beach chairs and umbrellas"],
      #rented, ?2008, null, ?1, ?0, ?"MLS-MIA-004", ?25784000, ?-80130000
    );
    addListing(
      propertyListings, idState,
      "Coral Gables Mediterranean", #sale, #house, 1_850_000, null,
      [{ date = (1714521600000 : Nat64); price = 1_600_000 }, { date = (1719792000000 : Nat64); price = 1_660_000 }, { date = (1722470400000 : Nat64); price = 1_710_000 }, { date = (1727740800000 : Nat64); price = 1_760_000 }, { date = (1735689600000 : Nat64); price = 1_800_000 }, { date = (1740960000000 : Nat64); price = 1_830_000 }, { date = (1746057600000 : Nat64); price = 1_850_000 }],
      true,
      "621 Alhambra Circle", "Miami", "FL", "33146", 4, 4, 4500,
      "Magnificent 1928 Coral Gables Mediterranean revival on a double lot. Arched doorways, pecky cypress ceilings, handmade Spanish tiles, a 40-ft pool, and a detached guest house. Walking distance to Miracle Mile.",
      ["Pool", "Guest House", "Wine Cellar", "Garden"],
      ["Arched doorways and loggias", "Pecky cypress wood ceilings", "Handmade Spanish tile floors", "40-ft lap pool", "Detached one-bedroom guest house", "Temperature-controlled wine cellar", "Double lot with lush gardens"],
      #active, ?1928, ?12000, ?3, ?0, ?"MLS-MIA-005", ?25746000, ?-80261000
    );
  };

  func seedOtherCities(propertyListings : Map.Map<Nat, PropertyListing>, idState : { var nextPropertyId : Nat }) {
    addListing(
      propertyListings, idState,
      "Silver Lake Mid-Century", #sale, #house, 1_450_000, ?1_550_000,
      [{ date = (1714521600000 : Nat64); price = 1_500_000 }, { date = (1719792000000 : Nat64); price = 1_550_000 }, { date = (1722470400000 : Nat64); price = 1_550_000 }, { date = (1727740800000 : Nat64); price = 1_525_000 }, { date = (1735689600000 : Nat64); price = 1_500_000 }, { date = (1740960000000 : Nat64); price = 1_475_000 }, { date = (1746057600000 : Nat64); price = 1_450_000 }],
      false,
      "2140 Hyperion Ave", "Los Angeles", "CA", "90027", 3, 2, 1950,
      "Architecturally significant 1958 mid-century modern perched above Silver Lake Reservoir with sweeping canyon views. Clerestory windows, cork floors, and a newly remodeled kitchen that honors the original Schindler-influenced design.",
      ["Pool", "Deck", "Carport"],
      ["Clerestory windows with canyon views", "Original cork floors", "Restored period millwork", "Remodeled kitchen", "Drought-tolerant California native landscaping", "Saltwater plunge pool"],
      #active, ?1958, ?6800, ?2, ?0, ?"MLS-LA-001", ?34086000, ?-118270000
    );
    addListing(
      propertyListings, idState,
      "Beverly Hills Colonial", #sale, #house, 5_800_000, null,
      [{ date = (1714521600000 : Nat64); price = 5_000_000 }, { date = (1719792000000 : Nat64); price = 5_200_000 }, { date = (1722470400000 : Nat64); price = 5_350_000 }, { date = (1727740800000 : Nat64); price = 5_500_000 }, { date = (1735689600000 : Nat64); price = 5_650_000 }, { date = (1740960000000 : Nat64); price = 5_750_000 }, { date = (1746057600000 : Nat64); price = 5_800_000 }],
      true,
      "805 N Roxbury Dr", "Los Angeles", "CA", "90210", 6, 7, 8500,
      "Grand Beverly Hills Colonial on an 0.5-acre corner lot. Paneled library, formal living and dining rooms, a professional kitchen, home theater, wine cave, 60-ft pool with pool house, and a full-size tennis court.",
      ["Pool", "Tennis Court", "Guest House", "Garage", "Home Theater"],
      ["60-ft heated pool with pool house", "Full-size tennis court", "Professional chef's kitchen", "Paneled library", "8-seat home theater", "1,500-bottle wine cave", "Four-car motor court", "Crestron home automation"],
      #active, ?2005, ?22000, ?4, ?0, ?"MLS-LA-002", ?34077000, ?-118399000
    );
    addListing(
      propertyListings, idState,
      "Venice Beach Bungalow", #rent, #house, 5_800, null,
      [{ date = (1714521600000 : Nat64); price = 5_500 }, { date = (1719792000000 : Nat64); price = 5_600 }, { date = (1722470400000 : Nat64); price = 5_700 }, { date = (1727740800000 : Nat64); price = 5_800 }, { date = (1735689600000 : Nat64); price = 5_800 }, { date = (1740960000000 : Nat64); price = 5_800 }, { date = (1746057600000 : Nat64); price = 5_800 }],
      false,
      "26 Breeze Ave", "Los Angeles", "CA", "90291", 2, 1, 900,
      "Rare freestanding Venice Beach bungalow on the famous walk streets, one block from the sand. Renovated throughout with shiplap walls, Zellige tile, a private fenced patio, and outdoor shower.",
      ["Patio", "Pet Friendly"],
      ["One block from the beach", "Shiplap accent walls", "Zellige tile in bathroom", "Private fenced patio", "Outdoor shower", "Original craftsman details"],
      #active, ?1942, ?2800, ?1, ?0, ?"MLS-LA-003", ?33986000, ?-118472000
    );
    addListing(
      propertyListings, idState,
      "Downtown LA Arts District Loft", #sale, #condo, 680_000, null,
      [{ date = (1714521600000 : Nat64); price = 655_000 }, { date = (1719792000000 : Nat64); price = 665_000 }, { date = (1722470400000 : Nat64); price = 670_000 }, { date = (1727740800000 : Nat64); price = 675_000 }, { date = (1735689600000 : Nat64); price = 678_000 }, { date = (1740960000000 : Nat64); price = 680_000 }, { date = (1746057600000 : Nat64); price = 680_000 }],
      false,
      "530 S Hewitt St #303", "Los Angeles", "CA", "90013", 1, 2, 1650,
      "Dramatic industrial loft in the Arts District creative hub with 14-ft polished concrete ceilings, exposed brick, and warehouse-scale windows. Converted 1920s freight building with a rooftop terrace and skyline views.",
      ["Gym", "Rooftop", "Garage"],
      ["14-ft polished concrete ceilings", "Exposed brick throughout", "Warehouse-scale steel windows", "Rooftop terrace with DTLA views", "Polished concrete floors", "Gourmet open kitchen"],
      #active, ?2014, null, ?1, ?420, ?"MLS-LA-004", ?34040000, ?-118233000
    );
    addListing(
      propertyListings, idState,
      "Scottsdale Desert Contemporary", #sale, #house, 1_250_000, ?1_350_000,
      [{ date = (1714521600000 : Nat64); price = 1_300_000 }, { date = (1719792000000 : Nat64); price = 1_350_000 }, { date = (1722470400000 : Nat64); price = 1_350_000 }, { date = (1727740800000 : Nat64); price = 1_320_000 }, { date = (1735689600000 : Nat64); price = 1_300_000 }, { date = (1740960000000 : Nat64); price = 1_275_000 }, { date = (1746057600000 : Nat64); price = 1_250_000 }],
      false,
      "8200 E McDonald Dr", "Phoenix", "AZ", "85250", 4, 4, 4200,
      "Award-winning desert contemporary in North Scottsdale with a seamless indoor-outdoor floor plan. Negative-edge pool appears to float into the McDowell Mountains. Cantilevered covered terrace, outdoor kitchen, and three-car garage.",
      ["Pool", "Garage", "Outdoor Kitchen", "Mountain Views"],
      ["Negative-edge pool with mountain backdrop", "Cantilevered covered terrace", "Outdoor kitchen with gas grill", "McDowell Mountain views", "Venetian plaster walls", "Sub-Zero and Wolf appliances", "Three-car garage with epoxy floors"],
      #active, ?2018, ?14000, ?3, ?0, ?"MLS-PHX-001", ?33571000, ?-111908000
    );
    addListing(
      propertyListings, idState,
      "Tempe Townhome Near ASU", #sale, #townhouse, 395_000, null,
      [{ date = (1714521600000 : Nat64); price = 345_000 }, { date = (1719792000000 : Nat64); price = 358_000 }, { date = (1722470400000 : Nat64); price = 368_000 }, { date = (1727740800000 : Nat64); price = 378_000 }, { date = (1735689600000 : Nat64); price = 385_000 }, { date = (1740960000000 : Nat64); price = 391_000 }, { date = (1746057600000 : Nat64); price = 395_000 }],
      false,
      "1040 E Apache Blvd #22", "Phoenix", "AZ", "85281", 2, 2, 1400,
      "Modern townhome in a gated Tempe community minutes from ASU, Mill Avenue, and major tech employers. Perfect investment property or first home. Community pool, two-car garage, and low-maintenance living.",
      ["Pool", "Garage", "Gated"],
      ["Gated community", "Two-car tandem garage", "Community pool and spa", "Tile floors throughout", "Granite countertops", "Second-floor balcony"],
      #active, ?2011, ?1600, ?1, ?185, ?"MLS-PHX-002", ?33414000, ?-111940000
    );
    addListing(
      propertyListings, idState,
      "Phoenix Starter Home", #sale, #house, 365_000, null,
      [{ date = (1714521600000 : Nat64); price = 355_000 }, { date = (1719792000000 : Nat64); price = 358_000 }, { date = (1722470400000 : Nat64); price = 360_000 }, { date = (1727740800000 : Nat64); price = 363_000 }, { date = (1735689600000 : Nat64); price = 365_000 }, { date = (1740960000000 : Nat64); price = 365_000 }, { date = (1746057600000 : Nat64); price = 365_000 }],
      false,
      "4522 W Thunderbird Rd", "Phoenix", "AZ", "85306", 3, 2, 1650,
      "Move-in ready home in a quiet Phoenix neighborhood with fresh interior paint, new luxury vinyl plank flooring, updated fixtures, and a covered back patio. Great first home in an established subdivision close to I-17.",
      ["Covered Patio", "Garage", "Backyard"],
      ["New luxury vinyl plank floors", "Fresh interior and exterior paint", "Updated fixtures and hardware", "Covered back patio", "Two-car garage", "Large grassy backyard"],
      #sold, ?1987, ?6500, ?2, ?0, ?"MLS-PHX-003", ?33614000, ?-112131000
    );
    addListing(
      propertyListings, idState,
      "Back Bay Brownstone", #sale, #house, 3_400_000, null,
      [{ date = (1714521600000 : Nat64); price = 2_950_000 }, { date = (1719792000000 : Nat64); price = 3_050_000 }, { date = (1722470400000 : Nat64); price = 3_150_000 }, { date = (1727740800000 : Nat64); price = 3_250_000 }, { date = (1735689600000 : Nat64); price = 3_320_000 }, { date = (1740960000000 : Nat64); price = 3_370_000 }, { date = (1746057600000 : Nat64); price = 3_400_000 }],
      true,
      "220 Commonwealth Ave", "Boston", "MA", "02116", 4, 4, 4200,
      "Magnificent single-family brownstone directly on the Commonwealth Avenue Mall. Original Gilded Age details including hand-carved oak staircase, Eastlake fireplaces in every room, and a private English garden. Steps from Newbury Street.",
      ["Garden", "Fireplace", "Hardwood Floors", "Basement"],
      ["Hand-carved oak staircase", "Eastlake fireplaces in every room", "Restored herringbone floors", "Private English garden with bluestone patio", "Full-height English basement", "Modern kitchen with La Cornue range"],
      #active, ?1882, ?2400, ?0, ?0, ?"MLS-BOS-001", ?42350000, ?-71084000
    );
    addListing(
      propertyListings, idState,
      "South End Condo", #sale, #condo, 875_000, null,
      [{ date = (1714521600000 : Nat64); price = 850_000 }, { date = (1719792000000 : Nat64); price = 858_000 }, { date = (1722470400000 : Nat64); price = 864_000 }, { date = (1727740800000 : Nat64); price = 868_000 }, { date = (1735689600000 : Nat64); price = 872_000 }, { date = (1740960000000 : Nat64); price = 874_000 }, { date = (1746057600000 : Nat64); price = 875_000 }],
      false,
      "45 W Newton St #2", "Boston", "MA", "02118", 2, 2, 1350,
      "Gorgeous parlor-floor South End condo in a meticulously maintained Victorian row house. Exposed brick, bay windows, a Mendota gas fireplace, and private deck overlooking a flowering courtyard.",
      ["Deck", "Fireplace", "Hardwood Floors"],
      ["Exposed brick accent wall", "Mendota gas fireplace", "Bay windows with window seats", "Restored heart-pine floors", "Private courtyard-facing deck", "In-unit laundry"],
      #active, ?1889, null, ?0, ?450, ?"MLS-BOS-002", ?42342000, ?-71076000
    );
    addListing(
      propertyListings, idState,
      "Cambridge Studio Rental", #rent, #apartment, 2_100, null,
      [{ date = (1714521600000 : Nat64); price = 2_000 }, { date = (1719792000000 : Nat64); price = 2_050 }, { date = (1722470400000 : Nat64); price = 2_075 }, { date = (1727740800000 : Nat64); price = 2_100 }, { date = (1735689600000 : Nat64); price = 2_100 }, { date = (1740960000000 : Nat64); price = 2_100 }, { date = (1746057600000 : Nat64); price = 2_100 }],
      false,
      "88 Mass Ave #14", "Boston", "MA", "02139", 0, 1, 420,
      "Bright top-floor studio steps from MIT and a five-minute walk to Harvard Square. Recently gut-renovated with hardwood floors, stainless appliances, and large south-facing windows. Heat and hot water included.",
      ["Laundry", "Bike Storage", "Heat Included"],
      ["Top-floor unit with south light", "Renovated kitchen with stainless appliances", "Hardwood floors", "Heat and hot water included", "On-site laundry", "Secure bike storage"],
      #active, ?1950, null, ?0, ?0, ?"MLS-BOS-003", ?42365000, ?-71104000
    );
    addListing(
      propertyListings, idState,
      "Brookline Victorian", #sale, #house, 1_600_000, null,
      [{ date = (1714521600000 : Nat64); price = 1_400_000 }, { date = (1719792000000 : Nat64); price = 1_450_000 }, { date = (1722470400000 : Nat64); price = 1_490_000 }, { date = (1727740800000 : Nat64); price = 1_530_000 }, { date = (1735689600000 : Nat64); price = 1_565_000 }, { date = (1740960000000 : Nat64); price = 1_585_000 }, { date = (1746057600000 : Nat64); price = 1_600_000 }],
      false,
      "32 Tappan St", "Boston", "MA", "02446", 5, 3, 3800,
      "Grand 1902 Victorian on a double lot in Coolidge Corner Brookline. Restored original chestnut woodwork, four-season sunroom, updated gourmet kitchen, and a private backyard with a stone terrace.",
      ["Garage", "Backyard", "Fireplace", "Porch"],
      ["Restored chestnut woodwork", "Four-season sunroom", "Updated gourmet kitchen", "Original pocket doors", "Stone terrace backyard", "Two-car garage", "Walk to Coolidge Corner"],
      #active, ?1902, ?9600, ?2, ?0, ?"MLS-BOS-004", ?42337000, ?-71123000
    );
    addListing(
      propertyListings, idState,
      "Travis County Development Land", #sale, #land, 320_000, null,
      [{ date = (1714521600000 : Nat64); price = 305_000 }, { date = (1719792000000 : Nat64); price = 310_000 }, { date = (1722470400000 : Nat64); price = 312_000 }, { date = (1727740800000 : Nat64); price = 315_000 }, { date = (1735689600000 : Nat64); price = 318_000 }, { date = (1740960000000 : Nat64); price = 320_000 }, { date = (1746057600000 : Nat64); price = 320_000 }],
      false,
      "14500 FM 969", "Austin", "TX", "78621", 0, 0, 43560,
      "Rare one-acre infill development opportunity in the fast-growing East Austin corridor. Flat topography, public utilities at the street, and no deed restrictions. Surrounded by new construction. Drive time to downtown Austin: 18 minutes.",
      [],
      ["No deed restrictions", "Public utilities at street", "Flat buildable topography", "Surrounded by new construction", "Survey on file"],
      #active, null, ?43560, ?0, ?0, ?"MLS-ATX-LND-001", ?30302000, ?-97616000
    );
    addListing(
      propertyListings, idState,
      "Wynwood Creative Office", #sale, #commercial, 1_800_000, null,
      [{ date = (1714521600000 : Nat64); price = 1_550_000 }, { date = (1719792000000 : Nat64); price = 1_620_000 }, { date = (1722470400000 : Nat64); price = 1_670_000 }, { date = (1727740800000 : Nat64); price = 1_720_000 }, { date = (1735689600000 : Nat64); price = 1_760_000 }, { date = (1740960000000 : Nat64); price = 1_785_000 }, { date = (1746057600000 : Nat64); price = 1_800_000 }],
      false,
      "2700 NW 2nd Ave", "Miami", "FL", "33127", 0, 2, 4800,
      "Fully renovated 1962 Wynwood warehouse reimagined as a premier creative office and gallery space. Polished concrete floors, gallery-quality track lighting, 22-ft ceilings, and a ground-floor retail bay. Surrounded by Miami's top galleries and restaurants.",
      ["Loading Dock", "Parking Lot", "HVAC"],
      ["22-ft warehouse ceilings", "Gallery-quality track lighting", "Polished concrete floors", "Ground-floor retail bay", "Private secured parking lot", "Dedicated loading dock", "Three-phase electrical"],
      #active, ?1962, ?6000, ?10, ?0, ?"MLS-MIA-COM-001", ?25803000, ?-80199000
    );
  };
};
