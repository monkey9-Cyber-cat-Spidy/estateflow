import EmptyState from "@/components/ui/EmptyState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  Building2 as Building2Icon,
  CheckCircle2,
  Mail,
  MessageCircle,
  Phone,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

// Only real, backend-backed fields — no fabricated ratings/reviews/bios.
interface DisplayAgent {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarUrl: string;
  listingCount: number;
}

function AgentCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="h-24 bg-muted/60" />
      <div className="px-5 pb-5">
        <div className="-mt-8 mb-4">
          <Skeleton className="w-16 h-16 rounded-full border-4 border-card" />
        </div>
        <div className="space-y-2 mb-4">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
        </div>
        <Skeleton className="h-8 w-full mb-3" />
        <div className="flex gap-2">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>
    </div>
  );
}

export default function AgentsPage() {
  const { actor, isFetching } = useActor();
  const [agents, setAgents] = useState<DisplayAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    if (!actor) {
      setLoading(false);
      return;
    }
    setError(false);
    setLoading(true);
    actor
      .getAgentDirectory()
      .then((list) => {
        setAgents(
          list.map((a) => ({
            id: a.principal.toString(),
            name: a.name || "Agent",
            phone: a.phone || "",
            email: a.email || "",
            avatarUrl: a.avatarUrl ?? "",
            listingCount: Number(a.listingCount),
          })),
        );
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [actor]);

  useEffect(() => {
    if (isFetching) return;
    load();
  }, [isFetching, load]);

  return (
    <div className="min-h-screen bg-background">
      <div className="page-content">
        <div className="page-header">
          <h1>Find Your Agent</h1>
          <p>Connect with licensed agents working in your market.</p>
        </div>

        {loading ? (
          <>
            <Skeleton className="h-4 w-32 mb-6" />
            <div className="card-grid-3">
              <AgentCardSkeleton key="sk-1" />
              <AgentCardSkeleton key="sk-2" />
              <AgentCardSkeleton key="sk-3" />
            </div>
          </>
        ) : error ? (
          <EmptyState
            icon={Building2Icon}
            title="Couldn't load agents"
            description="There was a problem fetching the agents directory. Please try again."
            actionLabel="Try again"
            onAction={load}
            data-ocid="agents.error_state"
          />
        ) : agents.length === 0 ? (
          <EmptyState
            icon={Building2Icon}
            title="No agents yet"
            description="Agents will appear here once they join the platform."
            data-ocid="agents.empty_state"
          />
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">
              {agents.length} licensed agent{agents.length !== 1 ? "s" : ""}
            </p>
            <div className="card-grid-3" data-ocid="agents.list">
              {agents.map((agent, i) => (
                <div
                  key={agent.id}
                  className="group bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200"
                  data-ocid={`agents.item.${i + 1}`}
                >
                  {/* Card banner */}
                  <div className="h-20 bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/30 relative">
                    <div className="absolute inset-0 flex items-end justify-end p-3">
                      <Badge
                        variant="secondary"
                        className="text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Verified agent
                      </Badge>
                    </div>
                  </div>

                  <div className="px-5 pb-5">
                    {/* Avatar — overlaps banner */}
                    <div className="-mt-8 mb-3">
                      <Avatar className="w-16 h-16 border-4 border-card shadow-sm">
                        {agent.avatarUrl && (
                          <AvatarImage src={agent.avatarUrl} alt={agent.name} />
                        )}
                        <AvatarFallback className="text-lg font-bold bg-primary text-primary-foreground">
                          {agent.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                    {/* Name */}
                    <h3 className="font-semibold text-base text-foreground leading-tight">
                      {agent.name}
                    </h3>
                    <p className="text-sm text-primary font-medium mt-0.5">
                      Licensed Agent
                    </p>

                    {/* Real stats + contact */}
                    <div className="flex items-center gap-3 mt-3 py-3 border-t border-border/60">
                      <div className="flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs font-semibold text-foreground">
                          {agent.listingCount}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          active listing{agent.listingCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>

                    {/* Quick contact */}
                    {(agent.phone || agent.email) && (
                      <div className="flex flex-wrap gap-3 mb-4 text-xs text-muted-foreground">
                        {agent.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {agent.phone}
                          </span>
                        )}
                        {agent.email && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <Mail className="w-3 h-3 shrink-0" /> {agent.email}
                          </span>
                        )}
                      </div>
                    )}

                    {/* CTAs */}
                    <div className="flex gap-2">
                      <Link
                        to="/agents/$id"
                        params={{ id: agent.id }}
                        className="flex-1"
                        data-ocid={`agents.view_button.${i + 1}`}
                      >
                        <Button variant="default" size="sm" className="w-full">
                          View Profile
                        </Button>
                      </Link>
                      <Link
                        to="/agents/$id"
                        params={{ id: agent.id }}
                        data-ocid={`agents.contact_button.${i + 1}`}
                      >
                        <Button variant="outline" size="sm" className="px-2.5">
                          <MessageCircle className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
