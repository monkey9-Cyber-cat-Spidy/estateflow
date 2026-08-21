import { Newspaper } from "lucide-react";

export default function PressPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-primary text-primary-foreground">
        <div className="container-page py-16 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80 mb-3">
              Press
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-4">
              EstateFlow in the press.
            </h1>
            <p className="text-lg opacity-90 leading-relaxed">
              News, coverage, and announcements. For press inquiries, reach out
              directly — we respond quickly.
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-14 space-y-16">
        {/* Press releases — empty state */}
        <section data-ocid="press.releases.section">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              Press releases
            </h2>
            <p className="text-muted-foreground">
              Official announcements and coverage from the EstateFlow team.
            </p>
          </div>
          <div
            className="bg-card border border-border rounded-xl py-16 px-8 flex flex-col items-center text-center"
            data-ocid="press.releases.empty_state"
          >
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
              <Newspaper className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-base text-foreground mb-2">
              No press releases yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              We'll publish news and announcements here as the platform grows.
              Check back soon.
            </p>
          </div>
        </section>

        {/* Press contact */}
        <section
          className="bg-muted/20 rounded-2xl p-8 md:p-12"
          data-ocid="press.contact.section"
        >
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground mb-3">
                Press enquiries
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Journalists, editors, and media partners — we're happy to talk.
                Reach out with your request and we'll respond within one
                business day.
              </p>
              <a
                href="mailto:press@estateflow.com"
                className="inline-flex items-center gap-2 text-primary font-semibold hover:underline transition-colors"
                data-ocid="press.contact.email.link"
              >
                press@estateflow.com
              </a>
            </div>
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-lg p-5">
                <p className="text-sm font-semibold text-foreground mb-1">
                  Media assets
                </p>
                <p className="text-sm text-muted-foreground">
                  Logos, screenshots, and brand guidelines are available on
                  request. Email us and we'll send a press kit within 24 hours.
                </p>
              </div>
              <div className="bg-card border border-border rounded-lg p-5">
                <p className="text-sm font-semibold text-foreground mb-1">
                  Interviews & commentary
                </p>
                <p className="text-sm text-muted-foreground">
                  Available for comment on property market trends, buyer
                  behaviour, and real estate technology. Contact us to arrange.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
