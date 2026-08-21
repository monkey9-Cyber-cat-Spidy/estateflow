import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import { adaptBackendListing } from "@/hooks/useBackendListings";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { Bed, Building2, Home, Mail, MapPin, Phone, Ruler } from "lucide-react";
import { useEffect, useState } from "react";
import { queryKeys } from "../../lib/queryKeys";

// Real, backend-backed agent fields only — no fabricated ratings/bios/history.
interface AgentDisplay {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarUrl: string;
  listingCount: number;
}

export default function AgentProfilePage() {
  const { id } = useParams({ from: "/public-layout/agents/$id" });
  const { actor, isFetching } = useActor();

  const [agent, setAgent] = useState<AgentDisplay | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFetching) return;
    if (!actor) {
      setAgent(null);
      setLoading(false);
      return;
    }
    actor
      .getAgentDirectory()
      .then((list) => {
        const found = list.find((a) => a.principal.toString() === id);
        setAgent(
          found
            ? {
                id: found.principal.toString(),
                name: found.name || "Agent",
                phone: found.phone || "",
                email: found.email || "",
                avatarUrl: found.avatarUrl ?? "",
                listingCount: Number(found.listingCount),
              }
            : null,
        );
        setLoading(false);
      })
      .catch(() => {
        setAgent(null);
        setLoading(false);
      });
  }, [actor, isFetching, id]);

  // Load the agent's real active listings from the backend.
  const { data: agentListings = [] } = useQuery({
    queryKey: queryKeys.listings.agentProfile(id),
    queryFn: async () => {
      if (!actor) return [];
      try {
        const all = await actor.getAllPropertyListings();
        return all
          .filter(
            (l) =>
              l.listedBy?.toString() === id &&
              (typeof l.status === "string"
                ? l.status
                : Object.keys(l.status as Record<string, null>)[0]) ===
                "active",
          )
          .map(adaptBackendListing);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });

  if (loading) {
    return (
      <div
        className="min-h-screen bg-background"
        data-ocid="agents.loading_state"
      >
        <section className="bg-card border-b border-border">
          <div className="container-page py-12">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <Skeleton className="w-28 h-28 rounded-full shrink-0" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
              </div>
              <div className="flex flex-col gap-2 w-full sm:w-40">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!agent) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="agents.error_state"
      >
        <div className="text-center space-y-4 px-6">
          <div className="text-6xl">🔍</div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Agent not found
          </h1>
          <p className="text-muted-foreground">
            The agent profile you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link to="/agents">
            <Button>Browse all agents</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-card border-b border-border">
        <div className="container-page py-10 md:py-12">
          <div className="flex flex-col md:flex-row items-start gap-8">
            {/* Left: avatar + identity */}
            <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-start gap-6 md:w-72 shrink-0">
              <Avatar className="w-28 h-28 shrink-0 ring-4 ring-border shadow-sm">
                {agent.avatarUrl && (
                  <AvatarImage src={agent.avatarUrl} alt={agent.name} />
                )}
                <AvatarFallback className="text-3xl font-bold bg-primary text-primary-foreground">
                  {agent.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                    {agent.name}
                  </h1>
                  <Badge variant="outline" className="text-xs shrink-0">
                    Verified
                  </Badge>
                </div>
                <p className="text-primary font-semibold">Licensed Agent</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {agent.listingCount} active listing
                    {agent.listingCount !== 1 ? "s" : ""}
                  </span>
                </div>
                {/* Real contact actions */}
                <div className="flex gap-2 mt-4">
                  {agent.phone && (
                    <a href={`tel:${agent.phone}`}>
                      <Button variant="outline" size="sm" className="gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        Call
                      </Button>
                    </a>
                  )}
                  {agent.email && (
                    <a href={`mailto:${agent.email}`}>
                      <Button variant="outline" size="sm" className="gap-1.5">
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right: real contact details */}
            <div
              className="flex-1 bg-card border border-border rounded-xl p-6 shadow-sm w-full"
              data-ocid="agent.contact_card"
            >
              <h3 className="text-lg font-semibold text-foreground mb-1">
                Get in touch with {agent.name}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Reach out directly using the details below.
              </p>
              <div className="space-y-3">
                {agent.phone && (
                  <a
                    href={`tel:${agent.phone}`}
                    className="flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm hover:bg-secondary transition-colors"
                  >
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-medium text-foreground">
                      {agent.phone}
                    </span>
                  </a>
                )}
                {agent.email && (
                  <a
                    href={`mailto:${agent.email}`}
                    className="flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm hover:bg-secondary transition-colors"
                  >
                    <Mail className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-medium text-foreground truncate">
                      {agent.email}
                    </span>
                  </a>
                )}
                {!agent.phone && !agent.email && (
                  <p className="text-sm text-muted-foreground">
                    This agent hasn’t published contact details yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-10 space-y-10">
        {/* Active Listings */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-bold text-foreground">
              Active Listings
              <span className="ml-2 text-base font-normal text-muted-foreground">
                ({agentListings.length})
              </span>
            </h2>
          </div>

          {agentListings.length === 0 ? (
            <div
              className="bg-card border border-border rounded-xl p-10 text-center"
              data-ocid="agents.listings.empty_state"
            >
              <Home className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                No active listings at this time.
              </p>
            </div>
          ) : (
            <div className="card-grid-3" data-ocid="agents.listings.list">
              {agentListings.map((listing, i) => (
                <Link
                  key={listing.id}
                  to="/listings/$id"
                  params={{ id: listing.id }}
                  className="group block bg-card border border-border rounded-xl card-shadow overflow-hidden hover:shadow-lg transition-shadow duration-200"
                  data-ocid={`agents.listings.item.${i + 1}`}
                >
                  <div className="relative overflow-hidden aspect-video">
                    <img
                      src={listing.imageUrl}
                      alt={listing.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    {listing.hasPriceDrop && (
                      <span className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs font-semibold px-2 py-0.5 rounded-full">
                        Price Reduced
                      </span>
                    )}
                    {listing.isNewListing && !listing.hasPriceDrop && (
                      <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-semibold px-2 py-0.5 rounded-full">
                        New
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-foreground text-sm line-clamp-1 group-hover:text-primary transition-colors">
                      {listing.title}
                    </p>
                    <p className="font-display font-bold text-lg text-foreground mt-1">
                      ${Number(listing.price).toLocaleString()}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {listing.city}, {listing.state}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Bed className="w-3.5 h-3.5" />
                        <span>{listing.bedrooms} bd</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Ruler className="w-3.5 h-3.5" />
                        <span>{listing.squareFeet.toLocaleString()} sqft</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
