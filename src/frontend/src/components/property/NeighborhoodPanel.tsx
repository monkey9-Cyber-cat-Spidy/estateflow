import { Info, MapPin } from "lucide-react";

export default function NeighborhoodPanel() {
  return (
    <div id="neighborhood" data-ocid="property.neighborhood.section">
      <h2 className="font-heading text-xl font-bold text-foreground mb-4">
        Neighborhood
      </h2>
      <div className="bg-card border border-border rounded-xl p-5 space-y-6">
        {/* Coming soon callout */}
        <div className="flex items-start gap-2.5 bg-muted/40 border border-border rounded-lg px-3.5 py-3">
          <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-px" />
          <p className="text-sm text-muted-foreground leading-snug">
            Neighborhood scores powered by Walk Score — coming soon. Live
            walkability, transit, and cycling data will appear here once our
            integration is complete.
          </p>
        </div>

        {/* Score Cards — placeholder state */}
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { label: "Walk Score", sublabel: "Walkability" },
              { label: "Transit Score", sublabel: "Transit" },
              { label: "Bike Score", sublabel: "Cycling" },
            ] as { label: string; sublabel: string }[]
          ).map(({ label, sublabel }) => (
            <div
              key={label}
              className="flex flex-col items-center p-3 bg-muted/40 rounded-xl text-center"
            >
              <span className="text-2xl font-bold leading-none mb-1 text-muted-foreground/40">
                —
              </span>
              <span className="text-xs font-semibold text-foreground">
                {label}
              </span>
              <span className="label-sm text-muted-foreground mt-0.5 leading-tight">
                {sublabel}
              </span>
            </div>
          ))}
        </div>

        {/* Nearby Places */}
        <div>
          <p className="text-sm font-semibold text-foreground mb-3">
            Nearby Places
          </p>
          <div className="flex items-center gap-2.5 p-3.5 bg-muted/40 rounded-lg">
            <div className="w-7 h-7 rounded-md bg-muted flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-muted-foreground/60" />
            </div>
            <p className="text-sm text-muted-foreground">
              Nearby places data coming soon — restaurants, parks, schools, and
              more.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
