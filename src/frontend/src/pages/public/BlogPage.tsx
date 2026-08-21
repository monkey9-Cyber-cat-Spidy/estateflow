import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Search } from "lucide-react";

const topics = [
  "First-time buyer guides",
  "Market insights & trends",
  "Mortgage & financing tips",
  "Neighbourhood spotlights",
  "Selling your home",
  "Agent perspectives",
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-primary text-primary-foreground">
        <div className="container-page py-16 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80 mb-3">
              Blog
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-4">
              The EstateFlow Blog.
            </h1>
            <p className="text-lg opacity-90 leading-relaxed">
              Practical guides, market insights, and perspectives on buying,
              selling, and navigating real estate — written for real people, not
              search engines.
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-14 space-y-16">
        {/* Coming soon — posts empty state */}
        <section data-ocid="blog.posts.section">
          <div
            className="bg-card border border-border rounded-xl py-16 px-8 flex flex-col items-center text-center"
            data-ocid="blog.posts.empty_state"
          >
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
              <BookOpen className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-base text-foreground mb-2">
              First posts on the way
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              We're writing the first batch of guides and articles now. Check
              back soon — there's a lot to say about finding your next home.
            </p>
          </div>
        </section>

        {/* Topics preview */}
        <section data-ocid="blog.topics.section">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              What we'll cover
            </h2>
            <p className="text-muted-foreground">
              Topics rooted in what buyers and sellers actually ask.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {topics.map((topic, i) => (
              <div
                key={topic}
                className="bg-card border border-border rounded-lg px-4 py-3 text-sm font-medium text-foreground"
                data-ocid={`blog.topic.item.${i + 1}`}
              >
                {topic}
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-muted/20 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="font-display text-2xl font-bold text-foreground mb-3">
            Ready to start your search?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            While you wait for the first posts, browse our listings and find
            your next home today.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              asChild
              size="lg"
              className="gap-2"
              data-ocid="blog.cta.browse.button"
            >
              <Link to="/listings">
                <Search className="w-4 h-4" />
                Browse listings
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
