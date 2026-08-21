import { cn } from "@/lib/utils";

/** Monogram initials for an avatar (max two letters). */
export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "—"
  );
}

/**
 * Avatar — a small slate monogram (neutral tint; accent stays off large
 * surfaces). One shared implementation for the customer/invoice/order rows that
 * were each re-declaring the same span + initials() helper.
 */
export function Avatar({
  name,
  className,
}: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-control bg-accent font-display text-xs font-semibold text-accent-foreground",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
