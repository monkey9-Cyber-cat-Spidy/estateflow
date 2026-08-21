import { Link } from "@tanstack/react-router";

const exploreLinks = [
  { label: "Browse Listings", to: "/listings" as const },
  { label: "Find an Agent", to: "/agents" as const },
  { label: "Sell Your Home", to: "/sell" as const },
  { label: "Compare Properties", to: "/compare" as const },
];

const toolLinks = [
  { label: "Affordability Calculator", to: "/tools/affordability" as const },
  { label: "Mortgage Qualification", to: "/tools/qualify" as const },
  { label: "Home Valuation", to: "/agent/cma" as const },
  { label: "Financial Tools", to: "/tools" as const },
];
const companyLinks = [
  { label: "About", to: "/about" as const },
  { label: "Careers", to: "/careers" as const },
  { label: "Press", to: "/press" as const },
  { label: "Blog", to: "/blog" as const },
];

interface AppFooterProps {
  isHomePage: boolean;
}

export function AppFooter({ isHomePage }: AppFooterProps) {
  if (isHomePage) return null;

  return (
    <footer
      className="border-t border-border bg-card flex-shrink-0 py-8"
      aria-label="Site footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-2">
            <span className="font-display text-sm font-semibold text-foreground tracking-tight">
              EstateFlow
            </span>
            <p className="text-xs text-muted-foreground max-w-48 leading-relaxed">
              Find, compare, and close on your next home with confidence.
            </p>
            <span className="text-xs text-muted-foreground mt-1">
              &copy; {new Date().getFullYear()} EstateFlow. Built with{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors duration-150 underline underline-offset-2"
              >
                caffeine.ai
              </a>
            </span>
          </div>

          {/* Nav groups */}
          <div className="flex flex-wrap gap-8 sm:gap-12">
            <nav aria-label="Property navigation">
              <p className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">
                Explore
              </p>
              <ul className="flex flex-col gap-2">
                {exploreLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors duration-150"
                      data-ocid={`footer.explore.${link.label.toLowerCase().replace(/\s/g, "_")}.link`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Tools navigation">
              <p className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">
                Tools
              </p>
              <ul className="flex flex-col gap-2">
                {toolLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors duration-150"
                      data-ocid={`footer.tools.${link.label.toLowerCase().replace(/\s/g, "_")}.link`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Company navigation">
              <p className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">
                Company
              </p>
              <ul className="flex flex-col gap-2">
                {companyLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors duration-150"
                      data-ocid={`footer.company.${link.label.toLowerCase()}.link`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
