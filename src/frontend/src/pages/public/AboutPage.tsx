import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  Heart,
  Home,
  Search,
  Shield,
  Star,
  Users,
} from "lucide-react";

const stats = [
  { value: "50K+", label: "Active Listings", icon: Building2 },
  { value: "10K+", label: "Happy Homeowners", icon: Home },
  { value: "500+", label: "Verified Agents", icon: Star },
  { value: "48", label: "Markets Covered", icon: Search },
];

const values = [
  {
    icon: Shield,
    title: "Trust",
    description:
      "Every agent on EstateFlow is verified and reviewed. Every listing is real. We hold our platform to a standard that lets buyers and sellers rely on what they see.",
  },
  {
    icon: Heart,
    title: "Transparency",
    description:
      "No hidden fees. No opaque rankings. We show you the data — price history, days on market, neighbourhood stats — so you can make the most informed decision of your financial life.",
  },
  {
    icon: Users,
    title: "Community",
    description:
      "Real estate is local. We invest in the communities we serve — connecting buyers to the right agents, supporting local markets, and building tools that reflect how neighbourhoods actually work.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-primary text-primary-foreground">
        <div className="container-page py-16 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80 mb-3">
              About EstateFlow
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-4">
              Helping people find their next home,{" "}
              <span className="opacity-80">confidently.</span>
            </h1>
            <p className="text-lg opacity-90 leading-relaxed">
              EstateFlow is a full-service real estate platform built for
              buyers, sellers, and the agents who serve them — with real data,
              verified listings, and workflows designed for every step of the
              journey.
            </p>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="border-b border-border bg-card">
        <div className="container-page py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3"
                data-ocid={`about.stat.${item.label.toLowerCase().replace(/\s/g, "_")}`}
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-foreground">
                    {item.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page py-14 space-y-16">
        {/* Mission section */}
        <section>
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                Why we built this
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Buying or selling a home is one of the most significant
                financial decisions a person makes. For most people, it happens
                only a handful of times in a lifetime — and they deserve a
                platform built to support that gravity.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                EstateFlow was created to replace opaque search results,
                unverified listings, and disconnected workflows with a
                transparent, full-featured platform that keeps everyone — buyer,
                seller, and agent — on the same page from first search to final
                signature.
              </p>
            </div>
            <div className="bg-muted/20 rounded-2xl p-8">
              <blockquote className="text-lg font-display font-semibold text-foreground leading-relaxed">
                &ldquo;The home you're looking for exists. We're here to help
                you find it — and to make sure what you find is real.&rdquo;
              </blockquote>
              <p className="text-sm text-muted-foreground mt-4">
                EstateFlow founding team
              </p>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section data-ocid="about.values.section">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-foreground mb-2">
              Our values
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Three principles that guide every decision we make as a platform.
            </p>
          </div>
          <div className="card-grid-3">
            {values.map((v) => (
              <div
                key={v.title}
                className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-shadow"
                data-ocid={`about.value.${v.title.toLowerCase()}.card`}
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <v.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-base text-foreground mb-2">
                  {v.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-muted/20 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="font-display text-2xl font-bold text-foreground mb-3">
            Start your search today
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Browse thousands of verified listings and find your next home with
            confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              asChild
              size="lg"
              className="gap-2"
              data-ocid="about.cta.browse.button"
            >
              <Link to="/listings">
                <Search className="w-4 h-4" />
                Browse listings
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="gap-2"
              data-ocid="about.cta.agents.button"
            >
              <Link to="/agents">
                <Users className="w-4 h-4" />
                Find an agent
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
