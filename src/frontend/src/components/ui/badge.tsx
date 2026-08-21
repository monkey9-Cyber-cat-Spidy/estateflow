import { Slot } from "@radix-ui/react-slot";
import { type VariantProps, cva } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        // ── Base variants ───────────────────────────────────────────
        default:
          "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        // ── Status variants ─────────────────────────────────────────
        active:
          "border-[oklch(var(--success)/0.25)] bg-[oklch(var(--success)/0.12)] text-[oklch(0.38_0.12_155)]",
        pending:
          "border-[oklch(var(--warning)/0.25)] bg-[oklch(var(--warning)/0.12)] text-[oklch(0.44_0.13_55)]",
        approved:
          "border-[oklch(var(--success)/0.25)] bg-[oklch(var(--success)/0.12)] text-[oklch(0.38_0.12_155)]",
        rejected:
          "border-transparent bg-destructive text-destructive-foreground [a&]:hover:bg-destructive/90",
        sold: "border-[oklch(0.52_0_0/0.2)] bg-[oklch(0.52_0_0/0.1)] text-foreground/60",
        rented:
          "border-[oklch(var(--primary)/0.25)] bg-[oklch(var(--primary)/0.12)] text-primary",
        expired: "border-border bg-muted text-muted-foreground",
        // ── Semantic variants ────────────────────────────────────────
        verified:
          "border-[oklch(var(--primary)/0.25)] bg-[oklch(var(--primary)/0.1)] text-primary",
        new: "border-transparent bg-primary text-primary-foreground",
        priceDrop:
          "border-transparent bg-[oklch(var(--success))] text-[oklch(var(--success-foreground))]",
        hoa: "border-border bg-muted text-muted-foreground",
        // ── Overlay variant (for image overlays) ─────────────────────
        overlayPending:
          "border-transparent bg-[oklch(var(--warning))] text-[oklch(var(--warning-foreground))]",
        overlaySold:
          "border-transparent bg-[oklch(var(--destructive))] text-destructive-foreground",
        overlayRented: "border-transparent bg-primary text-primary-foreground",
        overlayExpired: "border-transparent bg-muted text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
