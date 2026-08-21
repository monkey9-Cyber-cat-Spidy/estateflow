import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  Globe,
  Heart,
  Lightbulb,
  Users,
  Zap,
} from "lucide-react";

const perks = [
  {
    icon: Heart,
    title: "Meaningful work",
    description:
      "Real estate is one of the highest-stakes decisions in a person's life. The product you work on genuinely matters.",
  },
  {
    icon: Globe,
    title: "Remote-first",
    description:
      "Work from wherever you do your best thinking. We care about output, not office hours.",
  },
  {
    icon: Zap,
    title: "Small team, big impact",
    description:
      "Every person on the team shapes the product. There's no bureaucracy between your idea and shipping it.",
  },
  {
    icon: Lightbulb,
    title: "Growth by default",
    description:
      "We invest in the people who invest in the platform — learning budget, mentorship, and room to own hard problems.",
  },
];

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-primary text-primary-foreground">
        <div className="container-page py-16 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80 mb-3">
              Careers
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-4">
              Join our team.
            </h1>
            <p className="text-lg opacity-90 leading-relaxed">
              We're building the platform that people rely on for one of the
              most important decisions of their lives. If you care about craft,
              clarity, and building things that actually matter — we'd like to
              meet you.
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-14 space-y-16">
        {/* Culture section */}
        <section>
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">
                How we work
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                EstateFlow is a small team that moves quickly and takes quality
                seriously. We build in the open, review each other's work
                honestly, and ship things we're proud of. Everyone owns the
                product — not just their slice of it.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We're growing deliberately, not frantically. Each hire is
                someone we think will genuinely make the product and the team
                better. If that's you, tell us why.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {perks.map((p) => (
                <div
                  key={p.title}
                  className="bg-card rounded-xl p-5 border border-border shadow-sm"
                  data-ocid={`careers.perk.${p.title.toLowerCase().replace(/\s/g, "_")}.card`}
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                    <p.icon className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm text-foreground mb-1">
                    {p.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Open roles — empty state */}
        <section data-ocid="careers.open_roles.section">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              Open positions
            </h2>
            <p className="text-muted-foreground">
              We're growing — check back regularly for new openings.
            </p>
          </div>
          <div
            className="bg-card border border-border rounded-xl py-16 px-8 flex flex-col items-center text-center"
            data-ocid="careers.open_roles.empty_state"
          >
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
              <Briefcase className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-base text-foreground mb-2">
              No open positions right now
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              We don't hire speculatively — when we have a real role, it'll
              appear here. Check back soon, or reach out directly if you think
              you'd be a great fit.
            </p>
            <a
              href="mailto:careers@estateflow.com"
              className="mt-5 text-sm text-primary hover:underline font-medium transition-colors"
              data-ocid="careers.contact.link"
            >
              careers@estateflow.com
            </a>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-muted/20 rounded-2xl p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground mb-3">
                Want to learn more about EstateFlow?
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                See what we're building and the platform behind it. If our
                mission resonates, keep an eye on this page.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3">
              <Button
                asChild
                size="lg"
                className="gap-2"
                data-ocid="careers.cta.about.button"
              >
                <Link to="/about">
                  <Users className="w-4 h-4" />
                  About us
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="gap-2"
                data-ocid="careers.cta.listings.button"
              >
                <Link to="/listings">Browse listings</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
