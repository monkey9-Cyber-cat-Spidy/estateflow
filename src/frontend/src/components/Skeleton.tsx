/**
 * Shared skeleton loading components.
 * All dimensions use CSS tokens — no hardcoded hex values or arbitrary bracket sizes.
 * The shimmer animation (from Tailwind's `animate-pulse`) honours prefers-reduced-motion
 * because Tailwind emits the @media query automatically.
 */
import { Skeleton } from "@/components/ui/skeleton";

// ── Card skeletons ────────────────────────────────────────────────────────────

/** Matches the ListingCard footprint: full-bleed image + price + address + meta row. */
export function ListingCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden border border-border">
      <Skeleton className="h-48 w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-48" />
        <div className="flex gap-3 mt-1">
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="h-3.5 w-14" />
        </div>
      </div>
    </div>
  );
}

/** Compact card used in dashboard saved-homes / recently-viewed grids. */
export function DashboardCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden">
      <Skeleton className="h-40 w-full" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-3.5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

// ── Row skeletons ────────────────────────────────────────────────────────────

/** Single-row skeleton for dashboard list panels (inquiries, tours, searches). */
export function RowSkeleton({ height = "h-14" }: { height?: string }) {
  return <Skeleton className={`${height} rounded-lg`} />;
}

/** User row: avatar circle + two lines + optional badge. */
export function UserRowSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="w-8 h-8 rounded-full shrink-0" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-1/3" />
        <Skeleton className="h-3 w-1/4" />
      </div>
      <Skeleton className="h-5 w-14 rounded-full shrink-0" />
    </div>
  );
}

/** Listing row: thumbnail + two lines + badge. */
export function ListingRowSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="w-10 h-10 rounded-md shrink-0" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
      <Skeleton className="h-5 w-16 shrink-0" />
    </div>
  );
}

/** Inquiry row: avatar + two lines + action button. */
export function InquiryRowSkeleton() {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-start gap-4">
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-8 w-24 mt-2" />
        </div>
      </div>
    </div>
  );
}

// ── Conversation / message skeletons ─────────────────────────────────────────

/** Thread-list item skeleton used in the messages sidebar. */
export function ConversationSkeleton() {
  return (
    <div className="p-4 border-b border-border">
      <div className="flex items-start gap-3">
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    </div>
  );
}

/** Single chat message bubble skeleton. Alternates alignment for visual variety. */
export function MessageSkeleton({ align }: { align: "left" | "right" }) {
  return (
    <div
      className={`flex ${align === "right" ? "justify-end" : "justify-start"}`}
    >
      <Skeleton
        className={`h-10 rounded-xl ${align === "right" ? "w-36" : "w-48"}`}
      />
    </div>
  );
}

// ── Grid helpers ─────────────────────────────────────────────────────────────

/** 3-column listing card grid skeleton. */
export function ListingCardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="card-grid-3">
      {Array.from({ length: count }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stable positional skeleton rows
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** 3-column dashboard card grid skeleton (compact height). */
export function DashboardCardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stable positional skeleton rows
        <DashboardCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Vertical stack of row skeletons. */
export function RowSkeletonList({
  count = 3,
  height,
}: {
  count?: number;
  height?: string;
}) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stable positional skeleton rows
        <RowSkeleton key={i} height={height} />
      ))}
    </div>
  );
}
