/**
 * StatusBadge — compatibility shim over the canonical Badge component.
 * Use <Badge variant="active|pending|sold|rented|expired|approved|rejected"> directly in new code.
 */
import { Badge } from "@/components/ui/badge";
import type { badgeVariants } from "@/components/ui/badge";
import type { VariantProps } from "class-variance-authority";

type StatusKey =
  | "active"
  | "pending"
  | "sold"
  | "rented"
  | "expired"
  | "off_market";

const LABELS: Record<StatusKey, string> = {
  active: "Active",
  pending: "Pending",
  sold: "Sold",
  rented: "Rented",
  expired: "Expired",
  off_market: "Off Market",
};

interface StatusBadgeProps {
  status: StatusKey;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = status as VariantProps<typeof badgeVariants>["variant"];
  return (
    <Badge variant={variant} className={className}>
      {LABELS[status] ?? status}
    </Badge>
  );
}
