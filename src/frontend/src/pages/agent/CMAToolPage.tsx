import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { useBackendListings } from "@/hooks/useBackendListings";
import type { MockListing } from "@/types/listing";
import { BarChart2, FileText, Home, TrendingUp } from "lucide-react";
import { useState } from "react";

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(p);
}

/** Return listings in the same city with similar bed count (±1) as comps */
function getComps(
  listings: MockListing[],
  subject: MockListing,
): MockListing[] {
  return listings
    .filter(
      (l) =>
        l.id !== subject.id &&
        l.city.toLowerCase() === subject.city.toLowerCase() &&
        Math.abs(l.bedrooms - subject.bedrooms) <= 1 &&
        l.squareFeet > 0,
    )
    .slice(0, 8);
}

export default function CMAToolPage() {
  const { data: allListings = [], isLoading } = useBackendListings();
  const { principal } = useAuth();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Subject must be one of the CALLER'S OWN listings. This previously filtered
  // on status alone, so every agent could pick any other agent's listing as a
  // CMA subject. Comps stay market-wide (that is the point of a comparable) —
  // only the subject is scoped.
  const me = principal?.toString();
  const subjectOptions = allListings.filter(
    (l) =>
      (l.status === "active" || l.status === "pending") &&
      !!me &&
      l.listedByPrincipal === me,
  );

  const subject = subjectOptions.find((p) => p.id === selectedId) ?? null;
  const comps: MockListing[] =
    subject && allListings.length > 0 ? getComps(allListings, subject) : [];

  const compPrices = comps.map((c) => c.price);
  const avgPrice = compPrices.length
    ? compPrices.reduce((s, p) => s + p, 0) / compPrices.length
    : 0;
  const minPrice = compPrices.length ? Math.min(...compPrices) : 0;
  const maxPrice = compPrices.length ? Math.max(...compPrices) : 0;
  const low = Math.round(minPrice * 0.95);
  const mid = Math.round(avgPrice);
  const high = Math.round(maxPrice * 1.05);

  const rangeTotal = high - low;
  const midPct = rangeTotal > 0 ? ((mid - low) / rangeTotal) * 100 : 50;

  if (isLoading) {
    return (
      <div className="space-y-8 pt-6 pb-12">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CMA Tool</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Comparative Market Analysis — estimate property value from recent
            comps.
          </p>
        </div>
        <div
          className="bg-card border border-border rounded-xl p-12 card-shadow text-center"
          data-ocid="cma.loading_state"
        >
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Loading listings…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CMA Tool</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Comparative Market Analysis — estimate property value from recent
            comps.
          </p>
        </div>
        {subject && comps.length > 0 && (
          <Button
            onClick={() => window.print()}
            className="gap-2 print:hidden"
            data-ocid="cma.generate_button"
          >
            <FileText className="w-4 h-4" />
            Generate Report
          </Button>
        )}
      </div>

      {/* Subject Property Selector */}
      <div className="bg-card border border-border rounded-xl p-6 card-shadow space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Select Subject Property
        </h2>
        <p className="text-sm text-muted-foreground">
          Choose one of your listings to analyze. Comparable properties in the
          same city will be automatically populated.
        </p>

        {subjectOptions.length === 0 ? (
          <div className="text-sm text-muted-foreground bg-muted/30 rounded-lg px-4 py-3">
            No active listings found. Create a listing to use the CMA tool.
          </div>
        ) : (
          <Select
            value={selectedId ?? ""}
            onValueChange={(v) => setSelectedId(v)}
          >
            <SelectTrigger className="max-w-lg" data-ocid="cma.subject_select">
              <SelectValue placeholder="Choose a property…" />
            </SelectTrigger>
            <SelectContent>
              {subjectOptions.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.address}, {p.city} — {formatPrice(p.price)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {subject && (
          <div className="mt-4 flex flex-wrap gap-6 pt-4 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Address</p>
              <p className="font-semibold text-foreground">
                {subject.address}, {subject.city}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">List Price</p>
              <p className="font-semibold text-foreground">
                {formatPrice(subject.price)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Type</p>
              <p className="font-semibold text-foreground capitalize">
                {subject.propertyType}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Beds / Baths</p>
              <p className="font-semibold text-foreground">
                {subject.bedrooms} bd / {subject.bathrooms} ba
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Size</p>
              <p className="font-semibold text-foreground">
                {subject.squareFeet.toLocaleString()} sqft
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Price/Sqft</p>
              <p className="font-semibold text-foreground">
                {formatPrice(Math.round(subject.price / subject.squareFeet))}
              </p>
            </div>
          </div>
        )}
      </div>

      {subject && comps.length > 0 && (
        <>
          {/* Estimated Market Value */}
          <div
            className="bg-card border border-border rounded-xl p-6 card-shadow print:break-inside-avoid"
            data-ocid="cma.value_panel"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">
                Estimated Market Value
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Based on {comps.length} comparable properties in {subject.city}.
            </p>
            <div className="flex items-end justify-between mb-3">
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">Low</p>
                <p className="text-lg font-bold text-foreground">
                  {formatPrice(low)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-primary mb-1">
                  Estimated Value
                </p>
                <p className="text-2xl font-bold text-primary">
                  {formatPrice(mid)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">High</p>
                <p className="text-lg font-bold text-foreground">
                  {formatPrice(high)}
                </p>
              </div>
            </div>
            {/* Range bar */}
            <div className="relative h-4 rounded-full bg-muted overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 rounded-full w-full"
                style={{
                  background:
                    "linear-gradient(to right, var(--color-primary-muted, oklch(0.6 0.15 250 / 0.4)), oklch(var(--primary)))",
                }}
              />
              {/* Mid marker */}
              <div
                className="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-primary rounded-full border-2 border-background shadow-md"
                style={{ left: `calc(${midPct}% - 10px)` }}
              />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-muted-foreground">
                {formatPrice(low)}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatPrice(high)}
              </span>
            </div>
          </div>

          {/* Comps Table */}
          <div
            className="bg-card border border-border rounded-xl card-shadow overflow-hidden print:break-inside-avoid"
            data-ocid="cma.comps_table"
          >
            <div className="px-6 py-4 border-b border-border flex items-center gap-2">
              <Home className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">
                Comparable Properties
              </h2>
              <Badge variant="secondary" className="ml-auto">
                {comps.length} comps
              </Badge>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Address</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Sqft</TableHead>
                    <TableHead className="text-right">Price/Sqft</TableHead>
                    <TableHead className="text-right hidden sm:table-cell">
                      Beds/Baths
                    </TableHead>
                    <TableHead className="text-right hidden md:table-cell">
                      DOM
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comps.map((comp, i) => (
                    <TableRow
                      key={comp.id}
                      className="hover:bg-muted/50"
                      data-ocid={`cma.comps.row.${i + 1}`}
                    >
                      <TableCell className="font-medium">
                        {comp.address}, {comp.city}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            comp.status === "sold" ? "secondary" : "default"
                          }
                        >
                          {comp.status === "sold" ? "Sold" : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-primary">
                        {formatPrice(comp.price)}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {comp.squareFeet.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {formatPrice(Math.round(comp.price / comp.squareFeet))}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground hidden sm:table-cell">
                        {comp.bedrooms}bd / {comp.bathrooms}ba
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground hidden md:table-cell">
                        {comp.daysOnMarket}d
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Print CTA */}
          <div className="flex justify-end print:hidden">
            <Button
              onClick={() => window.print()}
              size="lg"
              className="gap-2"
              data-ocid="cma.generate_button"
            >
              <FileText className="w-4 h-4" />
              Generate & Print Report
            </Button>
          </div>
        </>
      )}

      {subject && comps.length === 0 && (
        <div
          className="bg-card border border-border rounded-xl p-8 card-shadow text-center"
          data-ocid="cma.no_comps_state"
        >
          <Home className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-base font-semibold text-foreground mb-1">
            No Comparables Found
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            No other active listings found in {subject.city} with a similar
            bedroom count. Try a different property.
          </p>
        </div>
      )}

      {!selectedId && (
        <div
          className="bg-card border border-border rounded-xl p-12 card-shadow text-center"
          data-ocid="cma.empty_state"
        >
          <BarChart2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Select a Property to Analyze
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs mx-auto">
            Choose a subject property above to see comparable market data and an
            estimated value range.
          </p>
        </div>
      )}
    </div>
  );
}
