import { Card, CardContent } from "@/components/ui/card";

/**
 * StatBar — the 4-up (or N-up) divided KPI bar that sits under the verdict on
 * every L1 page (mockup: verdict → stat bar → split). One bordered card, columns
 * split by hairlines. Pass the value as a node so a page can colour an urgent
 * figure (e.g. a red span) or drop in <Money>. Keeps the pattern in ONE place so
 * a spacing/border tweak lands everywhere at once.
 */
export function StatBar({
  stats,
}: {
  stats: { label: string; value: React.ReactNode; sub?: string }[];
}) {
  return (
    <Card>
      <CardContent className="flex flex-col p-0 sm:flex-row">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex-1 border-t border-border p-4 first:border-t-0 sm:border-l sm:border-t-0 sm:first:border-l-0"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {s.label}
            </p>
            <p className="mt-1.5 font-display text-2xl font-semibold text-foreground">
              {s.value}
            </p>
            {s.sub && (
              <p className="mt-1 text-xs text-muted-foreground">{s.sub}</p>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
