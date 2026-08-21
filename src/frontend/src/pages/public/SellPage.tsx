import ListYourHomeWizard from "@/components/listings/ListYourHomeWizard";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart2,
  Building2,
  CheckCircle,
  Search,
  Shield,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";

const valueProps = [
  {
    icon: BarChart2,
    title: "Expert Pricing",
    description:
      "Get a data-driven market analysis for your home. We pull comparable sales, days on market, and price-per-sqft to help you price it right the first time.",
  },
  {
    icon: Search,
    title: "Maximum Exposure",
    description:
      "Your listing reaches buyers across our full network. Verified agent partners, real-time alerts to saved searches, and prominent placement in results.",
  },
  {
    icon: CheckCircle,
    title: "Seamless Closing",
    description:
      "Manage offers, negotiate terms, and track every step of the closing process — all from a single dashboard built for sellers.",
  },
];

const steps = [
  {
    num: 1,
    title: "Find Your Agent",
    desc: "Browse our network of verified, licensed agents near you.",
  },
  {
    num: 2,
    title: "List Your Property",
    desc: "Create a detailed listing with photos, floor plan, and pricing.",
  },
  {
    num: 3,
    title: "Review Offers",
    desc: "Manage inquiries and offers directly from your dashboard.",
  },
  {
    num: 4,
    title: "Close the Deal",
    desc: "Accept an offer and work with your agent to finalize the sale.",
  },
];

const trustStats = [
  { stat: "35+", label: "Active listings", icon: Building2 },
  { stat: "8", label: "Cities covered", icon: TrendingUp },
  { stat: "Free", label: "Home valuation", icon: Star },
  { stat: "100%", label: "Verified agents", icon: Shield },
];

export default function SellPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero band */}
      <section className="bg-primary text-primary-foreground">
        <div className="container-page py-16 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80 mb-3">
              For Sellers
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-4">
              Sell smarter,
              <br />
              close faster.
            </h1>
            <p className="text-lg opacity-90 leading-relaxed mb-8">
              EstateFlow connects you with verified agents, data-driven pricing,
              and a network of serious buyers — so your home sells for what
              it&apos;s worth.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="gap-2 font-semibold"
                data-ocid="sell.hero.find_agent.button"
              >
                <Link to="/agents">
                  <Users className="w-4 h-4" />
                  Find an Agent
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-primary"
                data-ocid="sell.hero.apply.button"
              >
                <Link to="/agent-apply">
                  <Building2 className="w-4 h-4" />
                  Apply as an Agent
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* List your home — intake wizard (the mockup centerpiece) */}
      <section className="border-b border-border bg-background">
        <div className="container-page py-12">
          <div className="mx-auto max-w-xl">
            <ListYourHomeWizard />
          </div>
        </div>
      </section>

      {/* Trust stats band */}
      <section className="border-b border-border bg-card">
        <div className="container-page py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {trustStats.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-foreground">
                    {item.stat}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page py-14 space-y-16">
        {/* Value Props */}
        <section>
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-foreground mb-2">
              Why sellers choose EstateFlow
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Everything you need to price, list, and close — in one place.
            </p>
          </div>
          <div className="card-grid-3">
            {valueProps.map((f) => (
              <div
                key={f.title}
                className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-base text-foreground mb-2">
                  {f.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section data-ocid="sell.how_it_works.section">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-foreground mb-2">
              How it works
            </h2>
            <p className="text-muted-foreground">
              Four steps from listing to closing.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0">
            {steps.map((s, i) => (
              <div
                key={s.num}
                className="relative flex flex-col items-center text-center px-6 py-8 bg-card border border-border first:rounded-l-xl last:rounded-r-xl -ml-px first:ml-0"
                data-ocid={`sell.step.${s.num}`}
              >
                <div className="w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base font-bold mb-4 shrink-0">
                  {s.num}
                </div>
                <h3 className="font-semibold text-foreground text-sm mb-2">
                  {s.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {s.desc}
                </p>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                    <ArrowRight className="w-5 h-5 text-muted-foreground/40" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* What you get section */}
        <section className="bg-muted/20 rounded-2xl p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                Everything in your corner
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                From the first price analysis to the final signature, EstateFlow
                gives sellers the tools and expertise to maximize value and
                minimize stress.
              </p>
              <Button
                asChild
                size="lg"
                className="gap-2"
                data-ocid="sell.cta.find_agent.button"
              >
                <Link to="/agents">
                  <Users className="w-4 h-4" />
                  Find your agent
                </Link>
              </Button>
            </div>
            <div className="space-y-3">
              {[
                "Comparative market analysis included with every listing",
                "Professional photo & listing copy guidance",
                "Real-time offer tracking in your seller dashboard",
                "Dedicated agent throughout the entire process",
                "No listing visible until you approve it",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="text-center py-4">
          <h2 className="font-display text-2xl font-bold text-foreground mb-3">
            Ready to list your home?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Connect with a verified EstateFlow agent today and get your free
            home valuation.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              asChild
              size="lg"
              className="gap-2"
              data-ocid="sell.cta.find_agent_bottom.button"
            >
              <Link to="/agents">
                <Users className="w-4 h-4" /> Find an Agent
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="gap-2"
              data-ocid="sell.cta.list.button"
            >
              <Link to="/agent-apply">
                <Building2 className="w-4 h-4" /> Apply as an Agent
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
