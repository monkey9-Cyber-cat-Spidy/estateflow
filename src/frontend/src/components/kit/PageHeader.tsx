import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import type { ReactNode } from "react";

/**
 * PageHeader — the L1 page header per the locked mockups (`app-*-slate` .top):
 * h1 + context crumb on the left, a real search trigger (opens the ⌘K palette)
 * + page CTAs on the right. The search box hides on mobile (the sidebar drawer
 * carries Search there). Use on every admin L1 so headers stop drifting.
 *
 * Estates deviation from shared v1.3.0: `useAskVentra` (VentraSurface) is not
 * vendored here — the search trigger renders only when `onSearch` is provided.
 */
export function PageHeader({
  title,
  crumb,
  searchPlaceholder = "Search…",
  onSearch,
  actions,
  className,
}: {
  title: ReactNode;
  /** Context line under the title, e.g. "Acme Coffee Co. · 17 need action". */
  crumb?: ReactNode;
  searchPlaceholder?: string;
  /** Opens the app's search/palette. When omitted, no search trigger renders. */
  onSearch?: () => void;
  actions?: ReactNode;
  className?: string;
}) {
  const ask = onSearch;
  return (
    <header className={cn("flex flex-wrap items-center gap-3", className)}>
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {crumb && (
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{crumb}</p>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2.5">
        {ask && (
          <button
            type="button"
            onClick={ask}
            className="hidden w-[250px] items-center gap-2 rounded-[10px] border border-border bg-card px-3 py-2 text-left shadow-sm transition-colors duration-fast hover:border-primary/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:flex"
          >
            <Search
              className="h-[15px] w-[15px] shrink-0 text-primary"
              aria-hidden
            />
            <span className="flex-1 truncate text-[13px] text-muted-foreground">
              {searchPlaceholder}
            </span>
            <kbd className="rounded-[5px] border border-primary/20 bg-accent-tint px-1.5 py-0.5 font-display text-xs text-accent-deep">
              ⌘K
            </kbd>
          </button>
        )}
        {actions}
      </div>
    </header>
  );
}
