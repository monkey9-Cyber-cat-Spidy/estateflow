import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}

export default function SectionHeader({
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  className = "",
}: SectionHeaderProps) {
  // /listings requires a search param due to validateSearch
  const needsEmptySearch = ctaHref === "/listings";

  return (
    <div className={`flex items-end justify-between gap-4 mb-6 ${className}`}>
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
      {ctaLabel && ctaHref && (
        <Link
          to={ctaHref}
          search={needsEmptySearch ? {} : undefined}
          className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors shrink-0"
          data-ocid="header.nav.link"
        >
          {ctaLabel}
          <ChevronRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
