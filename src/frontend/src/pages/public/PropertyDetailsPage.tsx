import { TourRequestStatus } from "@/backend";
import CommuteCalculator from "@/components/listings/CommuteCalculator";
import FavoriteButton from "@/components/listings/FavoriteButton";
import HomeValuation from "@/components/listings/HomeValuation";
import ListingCard from "@/components/listings/ListingCard";
import MakeOfferModal from "@/components/listings/MakeOfferModal";
import NeighborhoodPanel from "@/components/property/NeighborhoodPanel";
import SectionHeader from "@/components/ui/SectionHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCompare } from "@/context/CompareContext";
import {
  DistrictData,
  type SchoolEntry,
  getSchoolDistrictData,
} from "@/data/schoolDistrictData";
import { useActor } from "@/hooks/useActor";
import { useAuth } from "@/hooks/useAuth";
import {
  useBackendListing,
  useBackendListings,
} from "@/hooks/useBackendListings";
import { addNotification } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/types/listing";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  BarChart2,
  Bath,
  Bed,
  Bell,
  BellOff,
  Calculator,
  Calendar,
  CalendarCheck,
  CalendarDays,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Handshake,
  Info,
  Layers,
  LayoutGrid,
  Loader2,
  MapPin,
  PlayCircle,
  Printer,
  Share2,
  ShieldCheck,
  Square,
  TrendingDown,
  UserCheck,
  Users,
  Video,
  X,
} from "lucide-react";
import { ElementType, useEffect, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { queryKeys } from "../../lib/queryKeys";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function calcMonthlyPayment(
  price: number,
  downPct: number,
  annualRate: number,
  termYears: number,
): number {
  const principal = price * (1 - downPct / 100);
  const r = annualRate / 100 / 12;
  const n = termYears * 12;
  if (r === 0) return principal / n;
  return (principal * (r * (1 + r) ** n)) / ((1 + r) ** n - 1);
}

function formatPriceAxis(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}m`;
  }
  return `$${Math.round(value / 1000)}k`;
}

function VerifiedBadge() {
  return (
    <Badge variant="verified">
      <ShieldCheck className="w-3.5 h-3.5" />
      Verified
    </Badge>
  );
}

function SchoolDistrictSection({ city }: { city: string }) {
  const data = getSchoolDistrictData(city);
  const typeLabel: Record<SchoolEntry["type"], string> = {
    elementary: "Elementary",
    middle: "Middle",
    high: "High School",
  };
  return (
    <div data-ocid="property.school_district.section">
      <h2 className="font-heading text-xl font-bold text-foreground mb-4">
        School District
      </h2>
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        {/* District overview */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-semibold text-foreground">{data.districtName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Serving this area
            </p>
          </div>
          <span className="text-xs text-muted-foreground bg-muted/60 border border-border rounded-full px-2.5 py-1 shrink-0 whitespace-nowrap">
            Ratings coming soon
          </span>
        </div>

        {/* Coming soon callout */}
        <div className="flex items-start gap-2.5 bg-muted/40 border border-border rounded-lg px-3.5 py-3">
          <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-px" />
          <p className="text-sm text-muted-foreground leading-snug">
            Sample data — the district and schools shown are representative
            examples for this area, not verified for this specific address.
            Ratings powered by GreatSchools will appear here once our data
            integration is complete.
          </p>
        </div>

        {/* School list — placeholder state */}
        <div className="border-t border-border pt-4 space-y-3">
          {data.schools.map((school) => (
            <div
              key={school.name}
              className="flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {school.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {typeLabel[school.type]}
                </p>
              </div>
              <span className="text-sm font-medium text-muted-foreground/60">
                —
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Minimal inline Leaflet map for property location
function PropertyMap({
  lat,
  lng,
  address,
}: { lat: number; lng: number; address: string }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const [leafletLoaded, setLeafletLoaded] = useState(!!(window as any).L);

  useEffect(() => {
    if ((window as any).L) {
      setLeafletLoaded(true);
      return;
    }
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || leafletMapRef.current) return;
    const L = (window as any).L;
    const map = L.map(mapRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
    }).setView([lat, lng], 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);
    L.marker([lat, lng]).addTo(map).bindPopup(address).openPopup();
    leafletMapRef.current = map;
    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, [leafletLoaded, lat, lng, address]);

  if (!leafletLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
        Loading map...
      </div>
    );
  }

  return <div ref={mapRef} className="w-full h-full" />;
}

export default function PropertyDetailsPage() {
  const { id } = useParams({ strict: false }) as { id?: string };
  const { actor } = useActor();
  const { isAuthenticated, principal } = useAuth();
  const navigate = useNavigate();
  const { isInCompare, addToCompare, removeFromCompare, compareIds } =
    useCompare();

  const { data: backendListing, isLoading: _listingLoading } =
    useBackendListing(id);
  const { data: allListings = [] } = useBackendListings();

  // A2: listing can be undefined only when listingNotFound is true (guard handles it)
  const listing = backendListing as NonNullable<typeof backendListing>;
  // True when backend has loaded but returned no listing
  const listingNotFound = !_listingLoading && !backendListing;

  // Fetch agent profile for the listing
  const [agentProfile, setAgentProfile] = useState<{
    name: string;
    email: string;
    phone: string;
  } | null>(null);
  // Real agent info is shown via agentProfile state in the card below
  const similar = listing
    ? allListings
        .filter(
          (l) => l.id !== listing.id && l.propertyType === listing.propertyType,
        )
        .slice(0, 3)
    : [];

  const allImages = listing
    ? (listing.images ?? []).length > 0
      ? (listing.images ?? [])
      : [listing.imageUrl]
    : [];

  const inCompare = isInCompare(listing?.id ?? "");
  const compareFull = compareIds.length >= 3 && !inCompare;

  // Price history: use real backend data from listing.priceHistory
  const priceHistoryData =
    listing &&
    "priceHistory" in listing &&
    Array.isArray(listing.priceHistory) &&
    listing.priceHistory.length > 0
      ? [...listing.priceHistory]
          .sort((a, b) => Number(a.date) - Number(b.date))
          .map((entry) => ({
            date: new Date(Number(entry.date)).toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            }),
            price: Number(entry.price),
          }))
      : [];
  const queryClient = useQueryClient();

  // Price alert state
  const { data: priceAlerts = [] } = useQuery<[string, boolean][]>({
    queryKey: [...queryKeys.recentlyViewed(), "price-alerts"],
    queryFn: async () => {
      if (!actor || !isAuthenticated) return [];
      return actor.getPriceAlerts();
    },
    enabled: !!actor && isAuthenticated,
  });
  const isAlertActive = priceAlerts.some(([alertId]) => alertId === (id ?? ""));
  const [alertConfirm, setAlertConfirm] = useState<"on" | "off" | null>(null);

  const toggleAlert = useMutation({
    mutationFn: async () => {
      if (!actor || !id) throw new Error("No actor");
      await actor.setPriceAlert(id, !isAlertActive);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.recentlyViewed(), "price-alerts"],
      });
      const next = !isAlertActive ? "on" : "off";
      setAlertConfirm(next);
      setTimeout(() => setAlertConfirm(null), 2500);
    },
    onError: () => {
      toast.error("Failed to update price alert. Please try again.");
    },
  });

  const [rentalAppOpen, setRentalAppOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [shareCopied, setShareCopied] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [inquiry, setInquiry] = useState({
    name: "",
    email: "",
    phone: "",
    message: `Hi, I'm interested in ${listing?.title ?? "this property"}. Please contact me with more information.`,
  });
  const [inquiryErrors, setInquiryErrors] = useState({ name: "", email: "" });
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [tourSubmitted, setTourSubmitted] = useState(false);

  // Mortgage calculator state
  const [downPct, setDownPct] = useState(20);
  const [interestRate, setInterestRate] = useState(7.0);
  const [termYears, setTermYears] = useState("30");

  const monthlyPayment = useMemo(
    () =>
      calcMonthlyPayment(
        listing?.listingType === "sale" ? (listing?.price ?? 0) : 0,
        downPct,
        interestRate,
        Number(termYears),
      ),
    [listing.price, listing.listingType, downPct, interestRate, termYears],
  );
  const loanAmount =
    listing?.listingType === "sale"
      ? (listing?.price ?? 0) * (1 - downPct / 100)
      : 0;

  // Schedule a showing state
  const todayStr = new Date().toISOString().split("T")[0];
  const [showing, setShowing] = useState({
    date: "",
    time: "",
    name: "",
    email: "",
  });
  const [showingErrors, setShowingErrors] = useState({
    date: "",
    name: "",
    email: "",
  });

  // Media tab
  const [mediaTab, setMediaTab] = useState<"photos" | "tour" | "floorplan">(
    "photos",
  );

  // Section nav: active section tracking via IntersectionObserver
  const [activeSection, setActiveSection] = useState<string>("overview");
  // Mobile CTA bar: show when sidebar primary CTA scrolls out of view
  const [showMobileCta, setShowMobileCta] = useState(false);
  const sidebarCtaRef = useRef<HTMLButtonElement>(null);

  const SECTION_NAV = useMemo(
    () =>
      [
        { id: "overview", label: "Overview" },
        { id: "open-houses", label: "Open Houses" },
        { id: "details", label: "Details" },
        { id: "price-history", label: "Price History" },
        { id: "neighborhood", label: "Neighborhood" },
        { id: "schools", label: "Schools" },
      ] as const,
    [],
  );

  useEffect(() => {
    const sectionIds = SECTION_NAV.map((s) => s.id);
    const observers: IntersectionObserver[] = [];
    for (const sid of sectionIds) {
      const el = document.getElementById(sid);
      if (!el) continue;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(sid);
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0 },
      );
      obs.observe(el);
      observers.push(obs);
    }
    return () => {
      for (const o of observers) o.disconnect();
    };
  }, [SECTION_NAV]);

  useEffect(() => {
    const ctaEl = sidebarCtaRef.current;
    if (!ctaEl) return;
    const obs = new IntersectionObserver(
      ([entry]) => setShowMobileCta(!entry.isIntersecting),
      { threshold: 0 },
    );
    obs.observe(ctaEl);
    return () => obs.disconnect();
  }, []);

  // Open house
  const [rsvpEventId, setRsvpEventId] = useState<bigint | null>(null);
  const [rsvpForm, setRsvpForm] = useState({ name: "", email: "" });
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);

  const { data: openHouseEvents = [] } = useQuery({
    queryKey: queryKeys.openHouses(id ?? ""),
    queryFn: async () => {
      if (!actor || !id) return [];
      try {
        return await actor.getOpenHouseEventsForProperty(BigInt(id));
      } catch {
        return [];
      }
    },
    enabled: !!actor && !!id,
  });

  const now = Date.now();
  const upcomingEvents = openHouseEvents.filter(
    (e) => Number(e.date) / 1_000_000 > now,
  );

  async function handleRsvpSubmit(eventId: bigint) {
    if (!rsvpForm.name.trim() || !rsvpForm.email.trim()) {
      toast.error("Please fill in your name and email.");
      return;
    }
    if (!isValidEmail(rsvpForm.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setRsvpSubmitting(true);
    try {
      if (actor) {
        await actor.submitOpenHouseRsvp({
          id: 0n,
          eventId,
          name: rsvpForm.name,
          email: rsvpForm.email,
          timestamp: BigInt(Date.now()) * 1_000_000n,
        });
      }
      toast.success("RSVP confirmed! We'll send a reminder before the event.");
      setRsvpEventId(null);
      setRsvpForm({ name: "", email: "" });
    } catch {
      toast.error("Failed to submit RSVP. Please try again.");
    } finally {
      setRsvpSubmitting(false);
    }
  }

  // Track property view
  useEffect(() => {
    if (!actor || !id) return;
    try {
      actor.trackPropertyView(BigInt(id)).catch(() => {});
    } catch {}
  }, [actor, id]);

  // Fetch agent profile from backend using listedByPrincipal
  useEffect(() => {
    if (!actor || !listing) return;
    const principalStr = (listing as any).listedByPrincipal as
      | string
      | undefined;
    if (!principalStr || principalStr === "") return;
    let cancelled = false;
    async function fetchAgent() {
      try {
        const { Principal } = await import("@icp-sdk/core/principal");
        const p = Principal.fromText(principalStr!);
        const profile = await actor!.getUserProfile(p);
        if (!cancelled && profile) {
          setAgentProfile({
            name: profile.name,
            email: profile.email,
            phone: profile.phone,
          });
        }
      } catch {
        // silently ignore
      }
    }
    fetchAgent();
    return () => {
      cancelled = true;
    };
  }, [actor, listing]);

  // Track recently viewed — localStorage for all users, backend for authenticated users
  useEffect(() => {
    if (!listing || !id) return;
    // Always write to localStorage as a fallback for unauthenticated users
    try {
      const key = "estateflow_recently_viewed";
      const existing = JSON.parse(
        localStorage.getItem(key) ?? "[]",
      ) as string[];
      const filtered = existing.filter((storedId) => storedId !== id);
      const updated = [id, ...filtered].slice(0, 10);
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {}
    // Fire-and-forget backend call for authenticated users
    if (isAuthenticated && actor) {
      actor.addRecentlyViewed(BigInt(id)).catch(() => {});
    }
  }, [id, listing, isAuthenticated, actor]);

  async function handleShare() {
    const url = window.location.href;
    const title = listing.title;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // user cancelled — do nothing
      }
    } else {
      navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  }

  async function handleSendInquiry(e: React.FormEvent) {
    e.preventDefault();
    const errs = { name: "", email: "" };
    if (!inquiry.name.trim()) errs.name = "Full name is required";
    if (!inquiry.email.trim()) {
      errs.email = "Email is required";
    } else if (!isValidEmail(inquiry.email)) {
      errs.email = "Enter a valid email address";
    }
    setInquiryErrors(errs);
    if (errs.name || errs.email) return;

    if (!isAuthenticated || !principal) {
      toast("Sign in to contact agents", {
        action: {
          label: "Sign In",
          onClick: () => navigate({ to: "/sign-in" }),
        },
      });
      return;
    }

    try {
      if (actor && id) {
        await actor.submitInquiry({
          id: 0n,
          propertyId: BigInt(id),
          userId: principal,
          message: inquiry.message,
          timestamp: BigInt(Date.now()) * 1_000_000n,
        });
      }
      toast.success(
        "Your message has been sent — the agent typically responds within 24 hours.",
      );
      addNotification({
        type: "inquiry",
        title: "Message sent to agent",
        message: listing
          ? `Inquiry sent for ${listing.title}`
          : "Your message was sent successfully.",
        listingId: id,
      });
      setInquiry({ name: "", email: "", phone: "", message: "" });
      setInquiryErrors({ name: "", email: "" });
      setInquirySubmitted(true);
    } catch {
      toast.error("Failed to send message. Please try again.");
    }
  }

  async function handleRequestShowing(e: React.FormEvent) {
    e.preventDefault();
    const errs = { date: "", name: "", email: "" };
    if (!showing.name.trim()) errs.name = "Full name is required";
    if (!showing.email.trim()) {
      errs.email = "Email is required";
    } else if (!isValidEmail(showing.email)) {
      errs.email = "Enter a valid email address";
    }
    if (!showing.date) errs.date = "Please select a date";
    setShowingErrors(errs);
    if (errs.name || errs.email || errs.date) return;

    if (!isAuthenticated || !principal) {
      toast("Sign in to schedule a showing", {
        action: {
          label: "Sign In",
          onClick: () => navigate({ to: "/sign-in" }),
        },
      });
      return;
    }

    try {
      if (actor && id) {
        await actor.submitTourRequest({
          id: 0n,
          status: TourRequestStatus.pending,
          propertyId: BigInt(id),
          userId: principal,
          requestedDate: showing.date,
          message: showing.time
            ? `Preferred time: ${showing.time}`
            : "Flexible on time",
          timestamp: BigInt(Date.now()) * 1_000_000n,
        });
      }
      toast.success(
        `Tour scheduled for ${showing.date} — the agent will confirm shortly.`,
      );
      addNotification({
        type: "showing",
        title: "Showing request submitted",
        message: listing
          ? `Requested a showing for ${listing.title}`
          : "Your showing request was submitted.",
        listingId: id,
      });
      setShowing({ date: "", time: "", name: "", email: "" });
      setShowingErrors({ date: "", name: "", email: "" });
      setTourSubmitted(true);
    } catch {
      toast.error("Failed to submit request. Please try again.");
    }
  }

  const priceDropLabel =
    listing.hasPriceDrop && listing.priceDropAmount
      ? `Price Reduced -$${listing.priceDropAmount >= 1000 ? `${Math.round(listing.priceDropAmount / 1000)}k` : listing.priceDropAmount.toLocaleString()}`
      : "Price Reduced";

  if (listingNotFound) {
    return (
      <div className="py-20 text-center">
        <MapPin className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">
          Property Not Found
        </h1>
        <p className="text-muted-foreground text-sm mb-6">
          This listing may have been removed or the URL is incorrect.
        </p>
        <Button asChild>
          <Link to="/listings" search={{}}>
            Back to Listings
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="py-8">
      {/* Print Styles */}
      <style
        // biome-ignore lint/security/noDangerouslySetInnerHtml: print stylesheet
        dangerouslySetInnerHTML={{
          __html: `
            @media print {
              header, footer,
              [data-print-hide],
              #schedule-showing,
              .lg\\:sticky { display: none !important; }
              .lg\\:grid-cols-\\[1fr_340px\\] { grid-template-columns: 1fr !important; }
              .print-gallery-thumbs { display: none !important; }
              body { background: white !important; }
            }
          `,
        }}
      />

      {/* Mobile CTA bar — fixed bottom, single primary action, no competing controls */}
      {showMobileCta && (
        <div
          className="fixed bottom-0 left-0 right-0 lg:hidden bg-card border-t border-border"
          style={{ zIndex: "var(--z-sticky)" }}
          data-print-hide
          data-ocid="property.mobile_cta.bar"
        >
          <div className="p-3 pb-safe">
            <Button
              className="w-full h-12 text-sm font-semibold"
              onClick={() => {
                const el = document.getElementById("schedule-showing");
                if (el)
                  el.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              data-ocid="property.mobile_cta.button"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Schedule a Tour
            </Button>
          </div>
        </div>
      )}

      <div className="container-page">
        {/* Section nav — desktop only, sticky below breadcrumb */}
        <nav
          className="hidden lg:flex items-center gap-1 mb-6 sticky top-16 bg-background/95 backdrop-blur-sm border-b border-border -mx-4 sm:-mx-6 lg:-mx-8 xl:-mx-0 px-4 sm:px-6 lg:px-8 xl:px-0"
          style={{ zIndex: "var(--z-sticky)" }}
          aria-label="Property sections"
          data-ocid="property.section_nav"
          data-print-hide
        >
          {SECTION_NAV.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById(section.id)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={cn(
                "px-3 py-3 text-sm font-medium border-b-2 transition-colors duration-150 whitespace-nowrap -mb-px",
                activeSection === section.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
              data-ocid="property.section_nav.link"
            >
              {section.label}
            </a>
          ))}
        </nav>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6" data-print-hide>
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                navigate({ to: "/listings" });
              }
            }}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-ocid="property.nav.link"
          >
            <ChevronLeft className="w-4 h-4" /> Back to search results
          </button>
        </div>

        {/* Media Tabs */}
        {(listing.videoUrl || listing.floorPlan) && (
          <div className="flex gap-2 mb-4" data-ocid="property.media.tab">
            <button
              type="button"
              onClick={() => setMediaTab("photos")}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors",
                mediaTab === "photos"
                  ? "bg-foreground text-background"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground",
              )}
              data-ocid="property.photos.tab"
            >
              Photos ({allImages.length})
            </button>
            {listing.videoUrl && (
              <button
                type="button"
                onClick={() => setMediaTab("tour")}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors",
                  mediaTab === "tour"
                    ? "bg-foreground text-background"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground",
                )}
                data-ocid="property.virtual_tour.tab"
              >
                <PlayCircle className="w-4 h-4" />
                Virtual Tour
              </button>
            )}
            {listing.floorPlan && (
              <button
                type="button"
                onClick={() => setMediaTab("floorplan")}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors",
                  mediaTab === "floorplan"
                    ? "bg-foreground text-background"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground",
                )}
                data-ocid="property.floorplan.tab"
              >
                <LayoutGrid className="w-4 h-4" />
                Floor Plan
              </button>
            )}
          </div>
        )}

        {/* Image Gallery */}
        <div className="mb-8 -mx-4 sm:-mx-6 lg:-mx-8 xl:mx-0 xl:rounded-2xl overflow-hidden">
          {mediaTab === "floorplan" && listing.floorPlan ? (
            <div
              className="w-full overflow-hidden bg-muted/30"
              data-ocid="property.floorplan.card"
            >
              <img
                src={listing.floorPlan}
                alt="Floor Plan"
                className="w-full object-contain max-h-[55vh]"
              />
            </div>
          ) : mediaTab === "tour" && listing.videoUrl ? (
            <div className="aspect-video bg-foreground">
              <iframe
                src={listing.videoUrl
                  .replace("watch?v=", "embed/")
                  .replace("youtu.be/", "www.youtube.com/embed/")
                  .replace("vimeo.com/", "player.vimeo.com/video/")}
                title="Virtual Tour"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="relative">
              <div className="block w-full overflow-hidden">
                <img
                  src={allImages[selectedImage]}
                  alt={listing.title}
                  className="w-full object-cover transition-transform duration-300 max-h-[min(480px,55vh)] min-h-[260px]"
                />
              </div>
              {/* Thumbnail strip */}
              {allImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 px-3 py-2 bg-foreground/50 rounded-xl backdrop-blur-sm print-gallery-thumbs">
                  {allImages.slice(0, 6).map((img, i) => (
                    <button
                      type="button"
                      key={img}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage(i);
                      }}
                      className={cn(
                        "w-10 h-10 rounded-md overflow-hidden border-2 transition-all shrink-0",
                        selectedImage === i
                          ? "border-primary opacity-100 scale-110"
                          : "border-transparent opacity-60 hover:opacity-90",
                      )}
                      aria-label={`View image ${i + 1}`}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                  {allImages.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setSelectedImage(5)}
                      className="w-10 h-10 rounded-md bg-foreground/60 flex items-center justify-center text-background text-xs font-semibold border-2 border-transparent"
                    >
                      +{allImages.length - 6}
                    </button>
                  )}
                </div>
              )}
              {/* Image counter badge */}
              {allImages.length > 1 && (
                <div className="absolute top-4 right-4 px-2.5 py-1 bg-foreground/60 rounded-lg text-background text-xs font-medium backdrop-blur-sm">
                  {selectedImage + 1} / {allImages.length}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Open Houses */}
        {upcomingEvents.length > 0 && (
          <div
            id="open-houses"
            className="mb-8"
            data-ocid="property.open_houses.section"
          >
            <h2 className="font-heading text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-primary" />
              Open Houses
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingEvents.map((event) => {
                const eventDate = new Date(Number(event.date) / 1_000_000);
                const durationHours = Number(event.durationMinutes) / 60;
                const endDate = new Date(
                  eventDate.getTime() + durationHours * 3600000,
                );
                return (
                  <div
                    key={event.id.toString()}
                    className="bg-card border border-border rounded-xl p-5 card-shadow space-y-3"
                    data-ocid="property.open_house.card"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <CalendarDays className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {eventDate.toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {eventDate.toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                          {" – "}
                          {endDate.toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                          {" · "}
                          {durationHours >= 1
                            ? `${durationHours}h`
                            : `${Number(event.durationMinutes)} min`}
                        </p>
                      </div>
                    </div>
                    {event.notes && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {event.notes}
                      </p>
                    )}
                    <Button
                      size="sm"
                      className="w-full gap-1.5"
                      onClick={() =>
                        setRsvpEventId(
                          rsvpEventId === event.id ? null : event.id,
                        )
                      }
                      data-ocid="property.open_house.rsvp_button"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      RSVP
                    </Button>
                    {rsvpEventId === event.id && (
                      <div
                        className="mt-4 p-4 bg-muted rounded-lg space-y-3"
                        data-ocid="property.rsvp.dialog"
                      >
                        <h4 className="font-medium text-sm">
                          RSVP for this open house
                        </h4>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleRsvpSubmit(event.id);
                          }}
                          className="space-y-3"
                        >
                          <div>
                            <Label
                              htmlFor="rsvp-name"
                              className="text-sm font-medium"
                            >
                              Your name
                            </Label>
                            <Input
                              id="rsvp-name"
                              placeholder="Your name"
                              value={rsvpForm.name}
                              onChange={(e) =>
                                setRsvpForm((p) => ({
                                  ...p,
                                  name: e.target.value,
                                }))
                              }
                              className="mt-1"
                              required
                              data-ocid="property.rsvp.name_input"
                            />
                          </div>
                          <div>
                            <Label
                              htmlFor="rsvp-email"
                              className="text-sm font-medium"
                            >
                              Your email
                            </Label>
                            <Input
                              id="rsvp-email"
                              type="email"
                              placeholder="Your email"
                              value={rsvpForm.email}
                              onChange={(e) =>
                                setRsvpForm((p) => ({
                                  ...p,
                                  email: e.target.value,
                                }))
                              }
                              className="mt-1"
                              required
                              data-ocid="property.rsvp.email_input"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="submit"
                              className="flex-1"
                              disabled={rsvpSubmitting}
                              data-ocid="property.rsvp.submit_button"
                            >
                              {rsvpSubmitting
                                ? "Submitting..."
                                : "Confirm RSVP"}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setRsvpEventId(null)}
                              data-ocid="property.rsvp.cancel_button"
                            >
                              Cancel
                            </Button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_400px] gap-8 lg:gap-10">
          {/* Left: Details */}
          <div className="space-y-8">
            {/* Overview anchor — title + badges + key stats */}
            <div id="overview">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <StatusBadge status={listing.status} />
                <Badge variant="verified">
                  {listing.listingType === "rent" ? "For Rent" : "For Sale"}
                </Badge>
                {listing.isNewListing && (
                  <Badge variant="new">New Listing</Badge>
                )}
                <Badge variant="outline" className="gap-1">
                  <Clock className="w-3 h-3" />
                  {listing.daysOnMarket} days on market
                </Badge>
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  {/* Price + price drop inline */}
                  <div className="flex items-center gap-3 mb-2">
                    <p className="text-4xl font-bold text-gold tracking-tight leading-none">
                      {formatPrice(listing.price, listing.listingType)}
                    </p>
                    {listing.hasPriceDrop && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-success bg-success/10 border border-success/20 rounded-full px-2.5 py-1">
                        <TrendingDown className="w-3 h-3" />
                        {priceDropLabel}
                      </span>
                    )}
                  </div>
                  {/* Title */}
                  <div className="flex items-center gap-2 mb-2">
                    <h1 className="font-bold text-xl text-foreground">
                      {listing.title}
                    </h1>
                    {listing.isVerified && <VerifiedBadge />}
                  </div>
                  {/* Address */}
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                    <span className="text-base text-muted-foreground">
                      {listing.address}, {listing.city}, {listing.state}{" "}
                      {listing.zipCode}
                    </span>
                  </div>
                </div>
                <div
                  className="flex items-center gap-2 shrink-0"
                  data-print-hide
                >
                  {/* Compare toggle */}
                  <button
                    type="button"
                    onClick={() =>
                      inCompare
                        ? removeFromCompare(listing.id)
                        : addToCompare(listing.id)
                    }
                    disabled={compareFull}
                    title={
                      inCompare
                        ? "Remove from comparison"
                        : compareFull
                          ? "Comparison is full (3 max)"
                          : "Add to comparison"
                    }
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 border",
                      inCompare
                        ? "bg-primary text-primary-foreground border-primary"
                        : compareFull
                          ? "bg-card border-border text-muted-foreground/40 cursor-not-allowed"
                          : "bg-card border-border text-muted-foreground hover:text-primary hover:border-primary",
                    )}
                    data-ocid="property.compare.toggle"
                  >
                    <BarChart2 className="w-4 h-4" />
                  </button>
                  <FavoriteButton listingId={listing.id} index={1} />
                  {/* Price alert toggle */}
                  {isAuthenticated && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => toggleAlert.mutate()}
                        disabled={toggleAlert.isPending}
                        title={
                          isAlertActive
                            ? "Turn off price alert"
                            : "Turn on price alert"
                        }
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 border",
                          isAlertActive
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card border-border text-muted-foreground hover:text-primary hover:border-primary",
                        )}
                        data-ocid="property.price_alert.toggle"
                      >
                        {toggleAlert.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isAlertActive ? (
                          <Bell className="w-4 h-4" />
                        ) : (
                          <BellOff className="w-4 h-4" />
                        )}
                      </button>
                      {alertConfirm && (
                        <span className="absolute top-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs bg-foreground text-background px-2 py-0.5 rounded-md shadow-sm pointer-events-none z-10">
                          {alertConfirm === "on"
                            ? "Price drop alerts enabled"
                            : "Price drop alerts disabled"}
                        </span>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    title="Share listing"
                    data-ocid="property.share_button"
                  >
                    {shareCopied ? (
                      <Check className="w-4 h-4 text-success-foreground" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    title="Print listing"
                    data-ocid="property.print_button"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Key Stats — horizontal strip */}
            <div
              id="details"
              className="flex items-stretch gap-0 bg-card border border-border rounded-xl overflow-hidden"
            >
              {(
                [
                  { icon: Bed, label: "Beds", value: listing.bedrooms },
                  { icon: Bath, label: "Baths", value: listing.bathrooms },
                  {
                    icon: Square,
                    label: "Sq Ft",
                    value: listing.squareFeet.toLocaleString(),
                  },
                  {
                    icon: Layers,
                    label: "Lot",
                    value: (() => {
                      if (listing.lotSizeSqft && listing.lotSizeSqft > 0) {
                        return listing.lotSizeSqft > 43560
                          ? `${(listing.lotSizeSqft / 43560).toFixed(1)}ac`
                          : `${(listing.lotSizeSqft / 1000).toFixed(1)}k`;
                      }
                      if (listing.lotSize && listing.lotSize > 0)
                        return `${listing.lotSize}ac`;
                      return "N/A";
                    })(),
                  },
                  {
                    icon: Calendar,
                    label: "Built",
                    value:
                      listing.yearBuilt && listing.yearBuilt > 0
                        ? listing.yearBuilt
                        : "N/A",
                  },
                  {
                    icon: Car,
                    label: "Parking",
                    value:
                      listing.parkingSpaces !== undefined
                        ? listing.parkingSpaces === 0
                          ? "None"
                          : `${listing.parkingSpaces}`
                        : "N/A",
                  },
                ] as {
                  icon: React.ElementType;
                  label: string;
                  value: string | number;
                }[]
              ).map(({ label, value }, idx, arr) => (
                <div
                  key={label}
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center py-4 px-2 text-center min-w-0",
                    idx < arr.length - 1 && "border-r border-border",
                  )}
                >
                  <p className="text-base font-semibold text-foreground leading-tight">
                    {value}
                  </p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide tracking-[0.06em] mt-1">
                    {label}
                  </p>
                </div>
              ))}
            </div>
            {/* Home Valuation */}
            <HomeValuation listing={listing} />

            {/* Map Placeholder */}
            <div className="rounded-xl border border-border bg-muted/30 overflow-hidden map-detail-height">
              {(listing as any).lat && (listing as any).lng ? (
                <PropertyMap
                  lat={Number((listing as any).lat) / 1_000_000}
                  lng={Number((listing as any).lng) / 1_000_000}
                  address={listing.address}
                />
              ) : (
                <div className="relative w-full h-full flex flex-col items-center justify-center gap-2 px-6">
                  <div className="absolute inset-0 opacity-[0.06] bg-grid-pattern" />
                  <div className="relative flex flex-col items-center gap-2 text-center">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {listing.address}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {listing.city}, {listing.state} {listing.zipCode}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                      Location map not available for this listing
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div data-ocid="property.description.section">
              <h2 className="font-heading text-xl font-bold text-foreground mb-3">
                About This Property
              </h2>
              <p className="text-base text-foreground leading-relaxed max-w-prose">
                {listing.description}
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-1 mt-4">
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">HOA Fee: </span>
                  {listing.hoaFee !== undefined && listing.hoaFee > 0
                    ? `${listing.hoaFee.toLocaleString()}/mo`
                    : "None"}
                </p>
                {listing.mlsNumber && (
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">MLS #: </span>
                    {listing.mlsNumber}
                  </p>
                )}
              </div>
            </div>

            {/* Features */}
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                Property Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(listing.features ?? []).map((feature) => (
                  <div key={feature} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                Amenities
              </h2>
              <div className="flex flex-wrap gap-2">
                {listing.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="px-3 py-1.5 bg-accent text-accent-foreground text-sm rounded-lg font-medium"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>

            {/* Price History */}
            <div id="price-history" data-ocid="property.price_history.section">
              <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                Price History
              </h2>
              <div className="bg-card border border-border rounded-xl p-5">
                {priceHistoryData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                    <p className="text-sm">
                      No price history recorded for this listing.
                    </p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart
                      data={priceHistoryData}
                      margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="priceGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="var(--primary)"
                            stopOpacity={0.15}
                          />
                          <stop
                            offset="95%"
                            stopColor="var(--primary)"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      {/* Only horizontal guides — no vertical lines */}
                      <CartesianGrid
                        stroke="var(--border)"
                        strokeDasharray=""
                        vertical={false}
                        strokeOpacity={0.5}
                      />
                      <XAxis
                        dataKey="date"
                        tick={{
                          fontSize: 11,
                          fill: "var(--muted-foreground)",
                          fontFamily: "Inter, sans-serif",
                        }}
                        axisLine={false}
                        tickLine={false}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        tickFormatter={formatPriceAxis}
                        tick={{
                          fontSize: 11,
                          fill: "var(--muted-foreground)",
                          fontFamily: "Inter, sans-serif",
                        }}
                        axisLine={false}
                        tickLine={false}
                        width={56}
                      />
                      <Tooltip
                        formatter={(value: number) => [
                          `${value.toLocaleString()}`,
                          "Price",
                        ]}
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "var(--radius)",
                          fontSize: "var(--text-xs, 0.75rem)",
                          color: "var(--foreground)",
                          boxShadow: "var(--shadow-low)",
                        }}
                        cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke="var(--primary)"
                        strokeWidth={2}
                        fill="url(#priceGrad)"
                        dot={false}
                        activeDot={{
                          r: 4,
                          fill: "var(--primary)",
                          strokeWidth: 0,
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Commute Calculator */}
            <CommuteCalculator listing={listing} />
            <NeighborhoodPanel />

            {/* School District */}
            <div id="schools">
              <SchoolDistrictSection city={listing.city} />
            </div>

            {/* Listing Info */}
            <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
              <p>
                Listed on{" "}
                {new Date(listing.listedDate ?? "").toLocaleDateString(
                  "en-US",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  },
                )}
                {" · "}
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {listing.daysOnMarket} days on market
                </span>
              </p>
            </div>
          </div>

          {/* Right: Sticky Action Sidebar */}
          <div className="space-y-5">
            <div className="lg:sticky lg:top-24 space-y-5">
              {/* Action Panel — white card, shadow */}
              <div className="bg-card rounded-2xl shadow-lg border border-border/50 p-6">
                {/* Price */}
                <div className="mb-5 pb-5 border-b border-border">
                  <p className="text-3xl font-bold text-gold tracking-tight">
                    {formatPrice(listing.price, listing.listingType)}
                  </p>
                  {listing.listingType === "rent" && (
                    <p className="text-sm text-muted-foreground mt-0.5">
                      per month
                    </p>
                  )}
                  {listing.hasPriceDrop && listing.priceDropAmount && (
                    <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-success bg-success/10 border border-success/20 rounded-full px-2.5 py-1">
                      <TrendingDown className="w-3 h-3" />
                      Price reduced $
                      {listing.priceDropAmount >= 1000
                        ? `${Math.round(listing.priceDropAmount / 1000)}k`
                        : listing.priceDropAmount.toLocaleString()}
                    </span>
                  )}
                </div>

                {/* Agent info */}
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-full bg-muted flex items-center justify-center shrink-0 ring-2 ring-border">
                    <span className="text-foreground text-base font-bold">
                      {agentProfile
                        ? agentProfile.name.charAt(0).toUpperCase()
                        : "A"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground text-sm leading-tight">
                      {agentProfile ? agentProfile.name : "Verified Agent"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {agentProfile
                        ? agentProfile.email
                        : "EstateFlow Certified"}
                    </p>
                  </div>
                </div>

                {/* Primary CTA */}
                <Button
                  ref={sidebarCtaRef}
                  className="w-full h-12 text-sm font-semibold mb-3"
                  onClick={() => {
                    const el = document.getElementById("schedule-showing");
                    if (el)
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  data-ocid="property.schedule_showing.button"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule a Tour
                </Button>

                {/* Secondary CTA — only for sale listings */}
                {listing.listingType === "sale" && (
                  <Button
                    variant="outline"
                    className="w-full h-11 text-sm font-semibold mb-3"
                    onClick={() => {
                      setOfferOpen((prev) => !prev);
                      if (!offerOpen) {
                        setTimeout(() => {
                          document
                            .getElementById("inline-offer-panel")
                            ?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                        }, 80);
                      }
                    }}
                    data-ocid="property.make_offer.button"
                  >
                    <Handshake className="w-4 h-4 mr-2" />
                    {offerOpen ? "Close Offer Form" : "Make an Offer"}
                  </Button>
                )}

                {/* Contact agent link */}
                <Button
                  type="button"
                  variant="link"
                  className="w-full"
                  onClick={() => {
                    const el = document.getElementById("inquiry-form");
                    if (el)
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                    setTimeout(() => {
                      const nameInput = document.getElementById("inq-name");
                      if (nameInput) (nameInput as HTMLInputElement).focus();
                    }, 400);
                  }}
                  data-ocid="property.contact_agent.button"
                >
                  Contact Agent
                </Button>
              </div>
              {/* Rental Application — rent listings only */}
              {listing.listingType === "rent" && (
                <div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setRentalAppOpen(!rentalAppOpen)}
                    data-ocid="property.rental_apply.button"
                  >
                    Apply to Rent
                  </Button>
                  {rentalAppOpen && (
                    <div className="mt-3 bg-card border border-border rounded-lg p-5 card-shadow">
                      <h3 className="font-semibold text-foreground mb-3">
                        Rental Application
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor="rental-name">Full Name</Label>
                          <Input
                            id="rental-name"
                            placeholder="Your full name"
                            data-ocid="rental.name.input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="rental-message">Message</Label>
                          <Textarea
                            id="rental-message"
                            placeholder="Tell us about yourself..."
                            rows={3}
                            data-ocid="rental.message.textarea"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            className="flex-1"
                            data-ocid="rental.submit.button"
                          >
                            Submit
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setRentalAppOpen(false)}
                            data-ocid="rental.cancel.button"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Inquiry Form */}
              <div
                id="inquiry-form"
                className="bg-card border border-border rounded-lg p-5 card-shadow"
              >
                {inquirySubmitted ? (
                  <div
                    className="text-center space-y-4 py-2"
                    data-ocid="inquiry.success_state"
                  >
                    <CheckCircle2 className="w-10 h-10 text-success mx-auto" />
                    <div className="space-y-1">
                      <h3 className="font-semibold text-foreground">
                        Message sent
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        The agent will be in touch. You can track the
                        conversation in your messages.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 pt-1">
                      <Button
                        asChild
                        variant="default"
                        className="w-full"
                        data-ocid="inquiry.view_messages.button"
                      >
                        <Link to="/messages">View messages</Link>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => setInquirySubmitted(false)}
                        data-ocid="inquiry.send_another.button"
                      >
                        Send another message
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="font-display font-semibold text-foreground mb-4">
                      Request Information
                    </h3>
                    <form onSubmit={handleSendInquiry} noValidate>
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor="inq-name" className="text-xs">
                            Full Name
                          </Label>
                          <Input
                            id="inq-name"
                            value={inquiry.name}
                            onChange={(e) => {
                              setInquiry((p) => ({
                                ...p,
                                name: e.target.value,
                              }));
                              if (inquiryErrors.name)
                                setInquiryErrors((p) => ({ ...p, name: "" }));
                            }}
                            placeholder="Your full name"
                            className={cn(
                              "mt-1 h-9 text-sm",
                              inquiryErrors.name && "border-destructive",
                            )}
                            data-ocid="inquiry.form.input"
                          />
                          {inquiryErrors.name && (
                            <p
                              className="text-destructive text-xs mt-1"
                              data-ocid="inquiry.form.error_state"
                            >
                              {inquiryErrors.name}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="inq-email" className="text-xs">
                            Email
                          </Label>
                          <Input
                            id="inq-email"
                            type="email"
                            value={inquiry.email}
                            onChange={(e) => {
                              setInquiry((p) => ({
                                ...p,
                                email: e.target.value,
                              }));
                              if (inquiryErrors.email)
                                setInquiryErrors((p) => ({ ...p, email: "" }));
                            }}
                            placeholder="you@example.com"
                            className={cn(
                              "mt-1 h-9 text-sm",
                              inquiryErrors.email && "border-destructive",
                            )}
                            data-ocid="inquiry.form.input"
                          />
                          {inquiryErrors.email && (
                            <p
                              className="text-destructive text-xs mt-1"
                              data-ocid="inquiry.form.error_state"
                            >
                              {inquiryErrors.email}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="inq-phone" className="text-xs">
                            Phone (optional)
                          </Label>
                          <Input
                            id="inq-phone"
                            type="tel"
                            value={inquiry.phone}
                            onChange={(e) =>
                              setInquiry((p) => ({
                                ...p,
                                phone: e.target.value,
                              }))
                            }
                            placeholder="(555) 000-0000"
                            className="mt-1 h-9 text-sm"
                            data-ocid="inquiry.form.input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="inq-message" className="text-xs">
                            Message
                          </Label>
                          <Textarea
                            id="inq-message"
                            value={inquiry.message}
                            onChange={(e) =>
                              setInquiry((p) => ({
                                ...p,
                                message: e.target.value,
                              }))
                            }
                            rows={4}
                            className="mt-1 text-sm resize-none"
                            data-ocid="inquiry.form.textarea"
                          />
                        </div>
                        <Button
                          type="submit"
                          className="w-full"
                          data-ocid="inquiry.form.submit_button"
                        >
                          Send Inquiry
                        </Button>
                      </div>
                    </form>
                  </>
                )}
              </div>

              {/* Mortgage Calculator — for-sale listings only */}
              {listing.listingType === "sale" && (
                <div className="bg-card border border-border rounded-lg p-5 card-shadow">
                  <div className="flex items-center gap-2 mb-4">
                    <Calculator className="w-4 h-4 text-primary" />
                    <h3 className="font-display font-semibold text-foreground">
                      Estimate Monthly Payment
                    </h3>
                  </div>

                  {/* Result */}
                  <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 mb-4 text-center">
                    <p
                      className="text-3xl font-bold text-foreground font-display"
                      data-ocid="mortgage.calculator.success_state"
                    >
                      ${Math.round(monthlyPayment).toLocaleString()}
                      <span className="text-base font-medium text-muted-foreground">
                        /mo
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Principal &amp; Interest only
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Loan amount:{" "}
                      <span className="font-medium text-foreground">
                        ${Math.round(loanAmount).toLocaleString()}
                      </span>
                    </p>
                  </div>

                  <div className="space-y-3">
                    {/* Home Price (read-only) */}
                    <div>
                      <Label className="text-xs text-muted-foreground">
                        Home Price
                      </Label>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {formatPrice(listing.price, "sale")}
                      </p>
                    </div>

                    {/* Down Payment */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <Label
                          htmlFor="mortgage-down"
                          className="text-xs text-muted-foreground"
                        >
                          Down Payment
                        </Label>
                        <span className="text-xs font-semibold text-foreground">
                          {downPct}% ($
                          {Math.round(
                            (listing.price * downPct) / 100,
                          ).toLocaleString()}
                          )
                        </span>
                      </div>
                      <input
                        id="mortgage-down"
                        type="range"
                        min={3}
                        max={50}
                        step={1}
                        value={downPct}
                        onChange={(e) => setDownPct(Number(e.target.value))}
                        className="w-full h-2 rounded-full accent-primary cursor-pointer"
                        data-ocid="mortgage.calculator.input"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground mt-0.5">
                        <span>3%</span>
                        <span>50%</span>
                      </div>
                    </div>

                    {/* Interest Rate */}
                    <div>
                      <Label
                        htmlFor="mortgage-rate"
                        className="text-xs text-muted-foreground"
                      >
                        Interest Rate (%)
                      </Label>
                      <Input
                        id="mortgage-rate"
                        type="number"
                        min={1}
                        max={20}
                        step={0.1}
                        value={interestRate}
                        onChange={(e) =>
                          setInterestRate(Math.max(0.1, Number(e.target.value)))
                        }
                        className="mt-1 h-9 text-sm"
                        data-ocid="mortgage.rate.input"
                      />
                    </div>

                    {/* Loan Term */}
                    <div>
                      <Label className="text-xs text-muted-foreground">
                        Loan Term
                      </Label>
                      <Select value={termYears} onValueChange={setTermYears}>
                        <SelectTrigger
                          className="mt-1 h-9 text-sm"
                          data-ocid="mortgage.term.select"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15">15 years</SelectItem>
                          <SelectItem value="20">20 years</SelectItem>
                          <SelectItem value="30">30 years</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                    Estimate only. Does not include taxes, insurance, or HOA
                    fees. Contact a lender for an accurate quote.
                  </p>
                  <Link
                    to="/tools"
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline mt-2"
                    data-ocid="mortgage.prequalify.link"
                  >
                    Get pre-qualified in 2 minutes →
                  </Link>
                </div>
              )}

              {/* Schedule a Showing */}
              <div
                id="schedule-showing"
                className="bg-card border border-border rounded-lg p-5 card-shadow"
              >
                {tourSubmitted ? (
                  <div
                    className="text-center space-y-4 py-2"
                    data-ocid="tour.success_state"
                  >
                    <CalendarCheck className="w-10 h-10 text-success mx-auto" />
                    <div className="space-y-1">
                      <h3 className="font-semibold text-foreground">
                        Tour requested
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Your request has been sent to the agent. You'll receive
                        confirmation shortly.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 pt-1">
                      <Button
                        asChild
                        variant="default"
                        className="w-full"
                        data-ocid="tour.view_tours.button"
                      >
                        <Link to="/dashboard">View my tours</Link>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => setTourSubmitted(false)}
                        data-ocid="tour.request_another.button"
                      >
                        Request another time
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar className="w-4 h-4 text-primary" />
                      <h3 className="font-display font-semibold text-foreground">
                        Schedule a Showing
                      </h3>
                    </div>
                    <form onSubmit={handleRequestShowing} noValidate>
                      <div className="space-y-3">
                        {/* Date */}
                        <div>
                          <Label htmlFor="show-date" className="text-xs">
                            Preferred Date
                          </Label>
                          <Input
                            id="show-date"
                            type="date"
                            min={todayStr}
                            value={showing.date}
                            onChange={(e) => {
                              setShowing((p) => ({
                                ...p,
                                date: e.target.value,
                              }));
                              if (showingErrors.date)
                                setShowingErrors((p) => ({ ...p, date: "" }));
                            }}
                            className={cn(
                              "mt-1 h-9 text-sm",
                              showingErrors.date && "border-destructive",
                            )}
                            data-ocid="showing.date.input"
                          />
                          {showingErrors.date && (
                            <p
                              className="text-destructive text-xs mt-1"
                              data-ocid="showing.form.error_state"
                            >
                              {showingErrors.date}
                            </p>
                          )}
                        </div>

                        {/* Time */}
                        <div>
                          <Label className="text-xs">Preferred Time</Label>
                          <Select
                            value={showing.time}
                            onValueChange={(v) =>
                              setShowing((p) => ({ ...p, time: v }))
                            }
                          >
                            <SelectTrigger
                              className="mt-1 h-9 text-sm"
                              data-ocid="showing.time.select"
                            >
                              <SelectValue placeholder="Select a time" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="morning">
                                Morning (9am–12pm)
                              </SelectItem>
                              <SelectItem value="afternoon">
                                Afternoon (12pm–5pm)
                              </SelectItem>
                              <SelectItem value="evening">
                                Evening (5pm–7pm)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Name */}
                        <div>
                          <Label htmlFor="show-name" className="text-xs">
                            Full Name
                          </Label>
                          <Input
                            id="show-name"
                            value={showing.name}
                            onChange={(e) => {
                              setShowing((p) => ({
                                ...p,
                                name: e.target.value,
                              }));
                              if (showingErrors.name)
                                setShowingErrors((p) => ({ ...p, name: "" }));
                            }}
                            placeholder="Your full name"
                            className={cn(
                              "mt-1 h-9 text-sm",
                              showingErrors.name && "border-destructive",
                            )}
                            data-ocid="showing.name.input"
                          />
                          {showingErrors.name && (
                            <p
                              className="text-destructive text-xs mt-1"
                              data-ocid="showing.form.error_state"
                            >
                              {showingErrors.name}
                            </p>
                          )}
                        </div>

                        {/* Email */}
                        <div>
                          <Label htmlFor="show-email" className="text-xs">
                            Email
                          </Label>
                          <Input
                            id="show-email"
                            type="email"
                            value={showing.email}
                            onChange={(e) => {
                              setShowing((p) => ({
                                ...p,
                                email: e.target.value,
                              }));
                              if (showingErrors.email)
                                setShowingErrors((p) => ({ ...p, email: "" }));
                            }}
                            placeholder="you@example.com"
                            className={cn(
                              "mt-1 h-9 text-sm",
                              showingErrors.email && "border-destructive",
                            )}
                            data-ocid="showing.email.input"
                          />
                          {showingErrors.email && (
                            <p
                              className="text-destructive text-xs mt-1"
                              data-ocid="showing.form.error_state"
                            >
                              {showingErrors.email}
                            </p>
                          )}
                        </div>

                        <Button
                          type="submit"
                          className="w-full"
                          data-ocid="showing.form.submit_button"
                        >
                          Request Showing
                        </Button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Similar Listings */}
        {similar.length > 0 && (
          <div className="mt-16">
            <SectionHeader
              title="Similar Properties"
              subtitle="Other listings you might like"
              ctaLabel="View All"
              ctaHref="/listings"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similar.map((l, i) => (
                <ListingCard key={l.id} listing={l} index={i + 1} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Inline Make an Offer Panel — appears below content when triggered */}
      {offerOpen && listing.listingType === "sale" && (
        <div
          id="inline-offer-panel"
          className="mt-8 container-page"
          data-ocid="offer.panel"
        >
          <div className="max-w-xl">
            <MakeOfferModal
              onClose={() => setOfferOpen(false)}
              listingId={id ?? ""}
              listingTitle={listing.title}
              listingPrice={listing.price}
            />
          </div>
        </div>
      )}
    </div>
  );
}
