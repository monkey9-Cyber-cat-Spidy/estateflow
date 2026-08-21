import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  "data-ocid"?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  "data-ocid": dataOcid,
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center py-10 px-4 text-center"
      data-ocid={dataOcid ?? "listings.empty_state"}
    >
      <div
        className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3"
        aria-hidden="true"
      >
        <Icon className="w-6 h-6 text-muted-foreground" />
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-5">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Button asChild size="sm" data-ocid="listings.primary_button">
          <Link to={actionHref}>{actionLabel}</Link>
        </Button>
      )}
      {actionLabel && onAction && !actionHref && (
        <Button
          onClick={onAction}
          size="sm"
          data-ocid="listings.primary_button"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
