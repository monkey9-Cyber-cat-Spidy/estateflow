import ListingCard from "@/components/listings/ListingCard";
import { useBackendListings } from "@/hooks/useBackendListings";
import type { DisplayListing } from "@/types/listing";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, TrendingUp, Users } from "lucide-react";

const DEMO_LISTINGS: DisplayListing[] = [
  {
    id: "demo-1",
    title: "Modern Hillside Villa",
    slug: "modern-hillside-villa-beverly-hills",
    listingType: "sale",
    propertyType: "house",
    status: "active",
    price: 2850000,
    address: "4820 Sunset Ridge",
    city: "Beverly Hills",
    state: "CA",
    zipCode: "90210",
    bedrooms: 5,
    bathrooms: 4,
    squareFeet: 4200,
    yearBuilt: 2018,
    parkingSpaces: 2,
    description:
      "A sleek contemporary villa perched above the city with panoramic views.",
    features: ["Pool", "City Views", "Smart Home"],
    amenities: [],
    imageUrl:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
    ],
    photos: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
    ],
    sqft: 4200,
    agentName: "EstateFlow Team",
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    listedDate: "2026-04-15",
    agentId: "agent-1",
    brokerageName: "EstateFlow Realty",
    isNewListing: true,
    hasPriceDrop: false,
    daysOnMarket: 12,
    lat: 34.0736,
    lng: -118.4004,
  },
  {
    id: "demo-2",
    title: "Contemporary Beach House",
    slug: "contemporary-beach-house-malibu",
    listingType: "sale",
    propertyType: "house",
    status: "active",
    price: 4100000,
    address: "210 Ocean Drive",
    city: "Malibu",
    state: "CA",
    zipCode: "90265",
    bedrooms: 4,
    bathrooms: 3,
    squareFeet: 3100,
    yearBuilt: 2015,
    parkingSpaces: 2,
    description:
      "Beachfront living with direct access to the sand and sweeping Pacific views.",
    features: ["Beachfront", "Deck", "Open Plan"],
    amenities: [],
    imageUrl:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
    ],
    photos: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
    ],
    sqft: 3100,
    agentName: "EstateFlow Team",
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    listedDate: "2026-04-01",
    agentId: "agent-2",
    brokerageName: "EstateFlow Realty",
    isNewListing: false,
    hasPriceDrop: true,
    priceDropAmount: 150000,
    daysOnMarket: 26,
    lat: 34.0259,
    lng: -118.7798,
  },
  {
    id: "demo-3",
    title: "Classic Colonial Estate",
    slug: "classic-colonial-estate-greenwich",
    listingType: "sale",
    propertyType: "house",
    status: "active",
    price: 1750000,
    address: "88 Maple Lane",
    city: "Greenwich",
    state: "CT",
    zipCode: "06830",
    bedrooms: 6,
    bathrooms: 5,
    squareFeet: 5800,
    yearBuilt: 2002,
    parkingSpaces: 3,
    description:
      "Grand colonial on a private acre with formal gardens and a guest suite.",
    features: ["Guest Suite", "Formal Gardens", "3-Car Garage"],
    amenities: [],
    imageUrl:
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800",
    images: [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800",
    ],
    photos: [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800",
    ],
    sqft: 5800,
    agentName: "EstateFlow Team",
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    listedDate: "2026-03-20",
    agentId: "agent-3",
    brokerageName: "EstateFlow Realty",
    isNewListing: false,
    hasPriceDrop: false,
    daysOnMarket: 38,
    lat: 41.0265,
    lng: -73.6282,
  },
  {
    id: "demo-4",
    title: "Urban Townhouse Retreat",
    slug: "urban-townhouse-retreat-brooklyn",
    listingType: "sale",
    propertyType: "townhouse",
    status: "active",
    price: 1290000,
    address: "32 Birchwood Place",
    city: "Brooklyn",
    state: "NY",
    zipCode: "11201",
    bedrooms: 3,
    bathrooms: 2,
    squareFeet: 2100,
    yearBuilt: 1998,
    parkingSpaces: 1,
    description:
      "A beautifully renovated townhouse in a tree-lined Brooklyn block.",
    features: ["Roof Deck", "Renovated Kitchen", "Private Garden"],
    amenities: [],
    imageUrl:
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
    images: [
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
    ],
    photos: [
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
    ],
    sqft: 2100,
    agentName: "EstateFlow Team",
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    listedDate: "2026-04-10",
    agentId: "agent-4",
    brokerageName: "EstateFlow Realty",
    isNewListing: true,
    hasPriceDrop: false,
    daysOnMarket: 17,
    lat: 40.6782,
    lng: -73.9442,
  },
];

const FEATURES = [
  {
    icon: Search,
    title: "Find exactly what you're looking for",
    desc: "Pinpoint your next home with precise filters — price, size, neighbourhood, open houses, and more across thousands of active listings.",
  },
  {
    icon: Users,
    title: "Purpose-built tools for agents",
    desc: "Manage listings, respond to inquiries, track offers, and schedule showings — all from a single professional dashboard.",
  },
  {
    icon: TrendingUp,
    title: "Real data. Confident decisions.",
    desc: "Price history, market comparables, and affordability tools so every offer you make is grounded in what the market is actually doing.",
  },
] as const;

export default function HomePage() {
  const navigate = useNavigate();

  const { data: listings = [], isLoading } = useBackendListings();

  // Always show demo listings if backend returns empty — homepage is a marketing page
  const activeFeatured = listings
    .filter((l) => l.status === "active")
    .slice(0, 8);
  const featuredListings =
    activeFeatured.length > 0 ? activeFeatured : DEMO_LISTINGS;

  function handleSearch() {
    navigate({ to: "/listings" });
  }

  return (
    <>
      {/* ================================================================ */}
      {/* SECTION 1 — HERO */}
      {/* ================================================================ */}
      <section
        className="snap-section relative w-full overflow-hidden"
        aria-label="Hero"
        data-ocid="home.hero.section"
        id="hero-section"
      >
        {/* Hero illustration — reliable static asset */}
        <img
          src="/assets/hero-villa.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />

        {/* Dark gradient at base for text legibility on any photo */}
        {/*
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, var(--overlay-dark) 0%, var(--overlay-medium) 50%, transparent 100%)",
            zIndex: "var(--z-dropdown)",
          }}
        />
        */}

        {/* Copy — vertically centered on desktop, padded below header on mobile */}
        <div
          className="absolute inset-0 flex flex-col items-start justify-center pt-[80px] sm:pt-0 px-6 sm:px-14 lg:px-20 max-w-[min(640px,90vw)]"
          style={{ zIndex: "var(--z-sticky)" }}
        >
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl leading-[1.08] mb-4 sm:mb-5 text-foreground hero-text-shadow">
            Find Your
            <br />
            Next Home
          </h1>

          <p className="text-sm sm:text-base md:text-lg leading-relaxed mb-6 sm:mb-8 max-w-md text-foreground/80 hero-text-shadow">
            Thousands of verified properties. Trusted agents. Every step from
            first search to closing day.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleSearch}
              className="hero-cta-btn inline-flex items-center justify-center rounded-lg px-8 min-h-[44px] py-3 text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/60"
              data-ocid="home.hero.search.button"
            >
              Search Listings
            </button>
            <Link
              to="/agents"
              className="inline-flex items-center justify-center rounded-lg px-8 min-h-[44px] py-3 text-base font-medium text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/60 border border-foreground/30 bg-background/85 shadow-sm"
              data-ocid="home.hero.agents.button"
            >
              Find an Agent
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 2 — FEATURED LISTINGS */}
      {/* ================================================================ */}
      <section
        className="snap-section bg-background flex flex-col items-center justify-center"
        aria-label="Featured listings"
        data-ocid="home.featured.section"
      >
        <div className="flex flex-col py-8 sm:py-14 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          {/* Header — centered */}
          <div className="text-center mb-10">
            <p className="text-label text-primary/70 mb-2">Curated Picks</p>
            <h2 className="font-heading text-2xl md:text-3xl text-foreground mb-2">
              Featured Listings
            </h2>
            <p className="text-base text-muted-foreground max-w-lg mx-auto">
              Hand-picked properties across America's most sought-after markets
              — updated daily from verified agents.
            </p>
            <Link
              to="/listings"
              className="inline-flex items-center gap-1.5 text-primary hover:text-primary/80 font-medium text-sm transition-colors duration-150 mt-3"
              data-ocid="home.featured.viewall.link"
            >
              View All Listings
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Cards — horizontal scroll */}
          {isLoading ? (
            <div
              className="flex gap-4 sm:gap-6 overflow-x-auto"
              data-ocid="home.featured.loading_state"
            >
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-64 sm:w-72 flex-shrink-0 h-72 bg-muted rounded-2xl animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="relative overflow-hidden">
              {/* Right-side fade — scoped to container, narrower on mobile */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 bottom-2 w-12 sm:w-24 z-10 bg-gradient-to-l from-background to-transparent"
              />
              <div
                className="flex gap-4 sm:gap-6 overflow-x-auto -mx-4 px-4 pr-16 sm:pr-32 pb-2 [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: "none" }}
                data-ocid="home.featured.list"
              >
                {featuredListings.map((listing, index) => (
                  <div
                    key={listing.id}
                    className="w-64 sm:w-72 flex-shrink-0"
                    data-ocid={`home.featured.item.${index + 1}`}
                  >
                    <ListingCard listing={listing} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 3 — WHY ESTATEFLOW */}
      {/* ================================================================ */}
      <section
        className="snap-section flex flex-col items-center justify-center bg-muted"
        aria-label="Platform features"
        data-ocid="home.features.section"
      >
        <div className="flex flex-col items-center justify-center py-8 sm:py-14 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-10">
            <div className="inline-flex items-center gap-2 border border-primary/30 text-primary rounded-full px-4 py-1.5 text-xs font-semibold tracking-widest uppercase mb-4">
              Built for every step of the journey
            </div>
            <h2 className="font-heading text-2xl md:text-3xl text-foreground leading-tight">
              Everything you need to find, list, and close.
            </h2>
          </div>

          {/* Feature grid — 1 col mobile, 2 col tablet, 3 col desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 w-full">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={title}
                className="rounded-2xl border border-border bg-card p-5 sm:p-8 hover:border-primary/40 hover:shadow-sm transition-all duration-200"
                data-ocid={`home.features.item.${i + 1}`}
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 sm:mb-6">
                  <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-3">
                  {title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* SECTION 4 — CTA + FOOTER */}
      {/* ================================================================ */}
      <section
        className="snap-section flex flex-col bg-navy"
        aria-label="Call to action"
        data-ocid="home.cta.section"
      >
        {/* Main CTA content — fills available space, centered */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="max-w-2xl mx-auto text-center">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase mb-8 text-white/80">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              Trusted by buyers and agents nationwide
            </div>

            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl leading-[1.1] text-white mb-5 sm:mb-6">
              The smarter way to find,
              <br className="hidden sm:block" /> list, and close.
            </h2>

            <p className="text-base md:text-lg mb-8 sm:mb-12 max-w-xl mx-auto leading-relaxed text-white/85">
              Real properties. Verified agents. A platform built around
              transparency — from your first search to the day you get the keys.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {/* Primary — solid white, navy text */}
              <Link
                to="/listings"
                className="inline-flex items-center justify-center gap-2 bg-white rounded-full px-9 py-3.5 min-h-[44px] text-sm font-semibold hover:bg-white/90 transition-colors duration-150 text-foreground"
                data-ocid="home.cta.browse.button"
              >
                Start Exploring
              </Link>
              {/* Secondary — outlined white ghost */}
              <Link
                to="/agents"
                className="inline-flex items-center justify-center gap-2 rounded-full px-9 py-3.5 min-h-[44px] text-sm font-semibold text-white hover:bg-white/10 transition-colors duration-150 border border-white/40"
                data-ocid="home.cta.agents.button"
              >
                Find an Agent
              </Link>
            </div>
          </div>
        </div>

        {/* Branding footer — anchored to bottom of section */}
        <div className="border-t py-5 text-center px-4 border-white/10">
          <p className="text-xs text-white/60">
            &copy; {new Date().getFullYear()} EstateFlow. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== "undefined" ? window.location.hostname : "",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 transition-colors duration-150 text-white/60"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
