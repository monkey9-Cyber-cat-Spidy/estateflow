/**
 * WatchdogStrip — the WATCH engine's one surface (attention canon, §2/§3b).
 *
 * Renders at most FLAG_SURFACE_CAP verb-first rows from getWatchdogFlags.
 * Dismissal is durable (localStorage) — a dismissed flag stays dismissed.
 * Silence is valid: no flags (or all dismissed) renders NOTHING, never an
 * empty shell asking for attention. Findings land here, in an existing
 * route — never on a bolt-on "insights" page.
 */

import { useWatchdogFlags } from "@/hooks/useConsoleData";
import { FLAG_SURFACE_CAP, flagToRow } from "@/lib/engines";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useState } from "react";

const DISMISS_KEY = "ef-watchdog-dismissed";

function readDismissed(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(DISMISS_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

export default function WatchdogStrip() {
  const { data } = useWatchdogFlags();
  const [dismissed, setDismissed] = useState<Set<string>>(readDismissed);

  if (!data || data.flags.length === 0) return null;

  const rows = data.flags
    .map(flagToRow)
    .filter((r) => !dismissed.has(r.key))
    .slice(0, FLAG_SURFACE_CAP);
  if (rows.length === 0) return null;

  const dismiss = (key: string) => {
    const next = new Set(dismissed);
    next.add(key);
    localStorage.setItem(DISMISS_KEY, JSON.stringify([...next]));
    setDismissed(next);
  };

  return (
    <section aria-label="Needs attention" className="mb-6">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Needs attention</h2>
        {data.listingsAbstained > 0 && (
          <span className="text-xs text-muted-foreground">
            {data.listingsAbstained} listing
            {data.listingsAbstained === 1 ? "" : "s"} not judged — too few
            comparables
          </span>
        )}
      </div>
      <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">
        {rows.map((row) => (
          <div key={row.key} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <Link
                to="/agent/listings"
                className="text-sm font-medium hover:underline"
              >
                {row.verb} — {row.title}
              </Link>
              <p className="truncate text-xs text-muted-foreground">
                {row.detail}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Dismiss: ${row.verb} ${row.title}`}
              onClick={() => dismiss(row.key)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
