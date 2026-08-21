import { createActor } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart2,
  Calculator,
  CheckSquare,
  Lock,
} from "lucide-react";
import type { ReactNode } from "react";

interface ToolCard {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
  href: string;
  agentOnly?: boolean;
}

const TOOLS: ToolCard[] = [
  {
    id: "affordability",
    icon: <Calculator className="w-6 h-6" />,
    title: "Affordability Calculator",
    description:
      "Find out how much home you can afford based on your income, debts, and down payment.",
    href: "/tools/affordability",
  },
  {
    id: "qualify",
    icon: <CheckSquare className="w-6 h-6" />,
    title: "Mortgage Qualifier",
    description:
      "See which loan types you may qualify for — FHA, Conventional, or Jumbo — based on your credit and finances.",
    href: "/tools/qualify",
  },
  {
    id: "cma",
    icon: <BarChart2 className="w-6 h-6" />,
    title: "CMA Tool",
    description:
      "Run a Comparative Market Analysis on any property to estimate its market value from recent comps.",
    href: "/agent/cma",
    agentOnly: true,
  },
];

export default function FinancialToolsHubPage() {
  const { actor, isFetching } = useActor(createActor);

  const { data: profile } = useQuery({
    queryKey: ["callerUserProfile", "tools-hub"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });

  const roleStr = profile
    ? typeof profile.role === "string"
      ? profile.role
      : Object.keys(profile.role as Record<string, null>)[0]
    : null;
  const isAgent = roleStr === "agent" || roleStr === "admin";

  return (
    <div className="min-h-screen bg-background">
      <div className="page-content">
        {/* Header */}
        <div className="page-header">
          <h1>Financial Tools</h1>
          <p>Calculators and analysis tools to help you plan your next move.</p>
        </div>

        {/* Tool Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TOOLS.map((tool) => {
            const locked = tool.agentOnly && !isAgent;
            return (
              <div
                key={tool.id}
                className={cn(
                  "bg-card border border-border rounded-xl p-6 card-shadow flex flex-col gap-4 transition-shadow duration-150",
                  locked ? "opacity-60" : "hover:shadow-md",
                )}
                data-ocid={`tools.${tool.id}.card`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    {tool.icon}
                  </div>
                  {tool.agentOnly && (
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {locked ? (
                        <>
                          <Lock className="w-3 h-3 mr-1" />
                          Agents only
                        </>
                      ) : (
                        "Agent tool"
                      )}
                    </Badge>
                  )}
                </div>

                <div className="flex-1">
                  <h2 className="font-semibold text-foreground mb-1">
                    {tool.title}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                {locked ? (
                  <Button variant="outline" disabled className="w-full">
                    <Lock className="w-4 h-4 mr-2" />
                    Agents only
                  </Button>
                ) : (
                  <Link to={tool.href as never}>
                    <Button
                      className="w-full gap-2"
                      data-ocid={`tools.${tool.id}.open_button`}
                    >
                      Open tool
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="mt-10 text-xs text-muted-foreground text-center max-w-lg mx-auto">
          All calculators provide estimates for informational purposes only.
          Contact a licensed lender or real estate professional for accurate
          qualification and pricing.
        </div>
      </div>
    </div>
  );
}
