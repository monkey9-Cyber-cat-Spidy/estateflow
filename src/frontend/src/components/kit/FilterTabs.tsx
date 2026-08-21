import { cn } from "@/lib/utils";

export interface FilterTab {
  value: string;
  label: string;
  /** Optional count shown after the label (e.g. "Processing 9"). */
  count?: number;
  /** Colour the count to carry urgency (L2 spec): red = negative, amber = warning. */
  countTone?: "default" | "negative" | "warning";
}

interface FilterTabsProps {
  tabs: FilterTab[];
  value: string;
  onChange: (value: string) => void;
  "aria-label"?: string;
  className?: string;
  /** Hide a tab's count when it's 0 instead of showing a dimmed "0". */
  hideZeroCounts?: boolean;
  /** data-ocid prefix; each tab gets `${ocidPrefix}.${value}`. */
  ocidPrefix?: string;
  /**
   * "track" (default) = elevated active tab on a muted track.
   * "toolbar" = the L2 table toolbar style (white bordered container,
   * active tab solid accent) per app-orders-l2 spec.
   */
  variant?: "track" | "toolbar";
}

const COUNT_TONE: Record<NonNullable<FilterTab["countTone"]>, string> = {
  default: "",
  negative: "text-destructive-deep",
  warning: "text-warning-foreground",
};

/**
 * FilterTabs — the canonical segmented filter control.
 *
 * One elevated active tab on a muted track (iOS/Linear style) — replaces the
 * scattered separate-pill look. Use for mutually-exclusive filters (status
 * buckets, categories). Scrolls horizontally when the options overflow.
 * The "toolbar" variant is the L2 full-management-table style: white bordered
 * container, active tab solid accent, display-face counts with urgency tones.
 */
export function FilterTabs({
  tabs,
  value,
  onChange,
  "aria-label": ariaLabel,
  className,
  hideZeroCounts = false,
  ocidPrefix,
  variant = "track",
}: FilterTabsProps) {
  const toolbar = variant === "toolbar";
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto p-1 scrollbar-thin",
        toolbar
          ? "rounded-[10px] border border-border bg-card shadow-sm"
          : "rounded-xl bg-muted/50",
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        const showCount =
          tab.count !== undefined && !(hideZeroCounts && tab.count === 0);
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            data-ocid={ocidPrefix ? `${ocidPrefix}.${tab.value}` : undefined}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 whitespace-nowrap",
              "transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              toolbar ? "text-[13px] font-medium" : "text-sm font-medium",
              active
                ? toolbar
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            {showCount && (
              <span
                className={cn(
                  "text-xs tabular-nums",
                  toolbar && "font-display",
                  active
                    ? toolbar
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground"
                    : cn(
                        "text-muted-foreground/60",
                        COUNT_TONE[tab.countTone ?? "default"] || undefined,
                      ),
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
