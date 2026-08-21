// @ts-nocheck
import type { DisplayListing } from "@/types/listing";
import { getListingCoords } from "@/utils/geocode";
import { Link } from "@tanstack/react-router";
import { MapPin, Pencil, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

function formatPriceShort(price: number): string {
  if (price >= 1_000_000) return `$${(price / 1_000_000).toFixed(1)}M`;
  if (price >= 1_000) return `$${Math.round(price / 1_000)}K`;
  return `$${price}`;
}

// Ray casting point-in-polygon
function pointInPolygon(
  point: [number, number],
  polygon: [number, number][],
): boolean {
  const [px, py] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export interface ListingsMapProps {
  listings: DisplayListing[];
  onPolygonFilter?: (filteredIds: string[] | null) => void;
  activeListingId?: string;
}

function calculateBounds(
  listings: DisplayListing[],
): [[number, number], [number, number]] | null {
  if (listings.length === 0) return null;
  const coords = listings.map((l) => getListingCoords(l));
  const lats = coords.map((c) => c.lat);
  const lngs = coords.map((c) => c.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  // Adaptive padding: proportional to spread, with minimum for sparse/single pins
  const latSpan = maxLat - minLat;
  const lngSpan = maxLng - minLng;
  const latPad = latSpan > 0.01 ? latSpan * 0.12 : 0.025;
  const lngPad = lngSpan > 0.01 ? lngSpan * 0.12 : 0.025;
  return [
    [minLat - latPad, minLng - lngPad],
    [maxLat + latPad, maxLng + lngPad],
  ];
}

/** Inject pill styles once into the document head */
function ensureMapStyles() {
  if (document.getElementById("listings-map-styles")) return;
  const style = document.createElement("style");
  style.id = "listings-map-styles";
  style.textContent = `
    .leaflet-price-pill {
      background: color-mix(in oklch, var(--card) 88%, transparent);
      color: var(--card-foreground);
      font-size: var(--text-xs, 0.75rem);
      font-weight: 700;
      padding: 4px 8px;
      border-radius: var(--radius-full, 9999px);
      white-space: nowrap;
      cursor: pointer;
      border: var(--border-thin, 2px) solid transparent;
      transition: border-color var(--motion-fast, 0.15s) ease, box-shadow var(--motion-fast, 0.15s) ease;
      line-height: 1.2;
      display: inline-block;
    }
    .leaflet-price-pill:hover {
      background: color-mix(in oklch, var(--card) 96%, transparent);
    }
    .leaflet-price-pill-active {
      border-color: var(--card-foreground) !important;
      box-shadow: 0 0 0 1px var(--primary) !important;
      z-index: var(--z-sticky, 40) !important;
    }
  `;
  document.head.appendChild(style);
}

function loadLeaflet(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).L) {
      resolve();
      return;
    }
    // Load CSS
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    // Load JS
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export default function ListingsMap({
  listings,
  onPolygonFilter,
  activeListingId,
}: ListingsMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const markersRef = useRef<Map<string, any>>(new Map());
  const polylineRef = useRef<any>(null);
  const polygonLayerRef = useRef<any>(null);
  const circleMarkersRef = useRef<any[]>([]);
  const lastBoundsRef = useRef<[[number, number], [number, number]] | null>(
    null,
  );

  const [polygon, setPolygon] = useState<[number, number][]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [visibleCount, setVisibleCount] = useState(listings.length);
  const [noListingsInArea, setNoListingsInArea] = useState(false);
  const [leafletLoaded, setLeafletLoaded] = useState(!!(window as any).L);

  const polygonRef2 = useRef(polygon);
  polygonRef2.current = polygon;
  const isDrawingRef = useRef(isDrawing);
  isDrawingRef.current = isDrawing;
  const listingsRef = useRef(listings);
  listingsRef.current = listings;

  useEffect(() => {
    ensureMapStyles();
    loadLeaflet()
      .then(() => setLeafletLoaded(true))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || leafletMap.current) return;
    const L = (window as any).L;

    const map = L.map(mapRef.current, { doubleClickZoom: false });
    const bounds = calculateBounds(listingsRef.current);
    if (bounds) {
      lastBoundsRef.current = bounds;
      map.fitBounds(bounds, { padding: [40, 40], minZoom: 10, maxZoom: 16 });
    } else {
      map.setView([39.5, -98.35], 4);
    }
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    map.on("click", (e: any) => {
      if (!isDrawingRef.current) return;
      setPolygon((prev) => [...prev, [e.latlng.lat, e.latlng.lng]]);
    });

    map.on("dblclick", (e: any) => {
      if (!isDrawingRef.current) return;
      e.originalEvent?.preventDefault();
      finishDraw();
    });

    leafletMap.current = map;
  }, [leafletLoaded]);

  // Update markers whenever listings change
  useEffect(() => {
    if (!leafletLoaded || !leafletMap.current) return;
    const L = (window as any).L;
    const map = leafletMap.current;

    for (const [, m] of markersRef.current) m.remove();
    markersRef.current.clear();

    const displayListings = isFinished
      ? listings.filter((l) => {
          const { lat, lng } = getListingCoords(l);
          return pointInPolygon(
            [lng, lat],
            polygonRef2.current.map(([la, lo]) => [lo, la]),
          );
        })
      : listings;

    const count = displayListings.length;
    setVisibleCount(count);
    setNoListingsInArea(isFinished && count === 0);

    // Fit bounds to visible listings; preserve last bounds when 0 results
    if (count > 0) {
      const bounds = calculateBounds(displayListings);
      if (bounds) {
        lastBoundsRef.current = bounds;
        map.fitBounds(bounds, { padding: [40, 40], minZoom: 10, maxZoom: 16 });
      }
    }
    // When count===0: keep last known bounds — no jump to US center

    for (const listing of displayListings) {
      const { lat, lng } = getListingCoords(listing);
      const isActive = listing.id === activeListingId;
      const pillClass = isActive
        ? "leaflet-price-pill leaflet-price-pill-active"
        : "leaflet-price-pill";
      const icon = L.divIcon({
        html: `<div class="${pillClass}">${formatPriceShort(listing.price)}</div>`,
        className: "",
        iconAnchor: [30, 15],
        iconSize: [60, 30],
      });
      const marker = L.marker([lat, lng], {
        icon,
        zIndexOffset: isActive
          ? Number.parseInt(
              getComputedStyle(document.documentElement)
                .getPropertyValue("--z-sticky")
                .trim() || "40",
              10,
            )
          : 0,
      }).addTo(map);
      marker.bindPopup(
        `<div style="min-width:180px;max-width:220px;font-family:inherit">
          <p style="font-weight:700;font-size:var(--text-sm,0.875rem);margin:0 0 2px;line-height:1.3;color:var(--foreground)">${listing.address}</p>
          <p style="font-size:var(--text-xs,0.75rem);margin:0 0 6px;color:var(--muted-foreground)">${listing.city}, ${listing.state}</p>
          <p style="font-size:var(--text-base,1rem);font-weight:800;margin:0 0 4px;color:var(--foreground)">${listing.price.toLocaleString()}</p>
          <p style="font-size:var(--text-xs,0.75rem);margin:0 0 10px;color:var(--muted-foreground)">${listing.bedrooms} bd · ${listing.bathrooms} ba · ${listing.squareFeet.toLocaleString()} sqft</p>
          <a href="/listings/${listing.id}" style="display:inline-block;font-size:var(--text-xs,0.75rem);font-weight:600;color:var(--primary-foreground);background:var(--primary);padding:5px 12px;border-radius:var(--radius,0.5rem);text-decoration:none">View Listing →</a>
        </div>`,
        { maxWidth: 240 },
      );
      markersRef.current.set(listing.id, marker);
    }
  }, [listings, isFinished, leafletLoaded, activeListingId]);

  // Sync active highlight without full marker rebuild
  useEffect(() => {
    if (!leafletLoaded) return;
    for (const [id, marker] of markersRef.current) {
      const pill = marker.getElement()?.querySelector(".leaflet-price-pill");
      if (!pill) continue;
      if (id === activeListingId) {
        pill.classList.add("leaflet-price-pill-active");
        marker.setZIndexOffset(
          Number.parseInt(
            getComputedStyle(document.documentElement)
              .getPropertyValue("--z-sticky")
              .trim() || "40",
            10,
          ),
        );
      } else {
        pill.classList.remove("leaflet-price-pill-active");
        marker.setZIndexOffset(0);
      }
    }
  }, [activeListingId, leafletLoaded]);

  // Draw polygon overlay
  useEffect(() => {
    if (!leafletLoaded || !leafletMap.current) return;
    const L = (window as any).L;
    const map = leafletMap.current;

    polylineRef.current?.remove();
    polygonLayerRef.current?.remove();
    for (const c of circleMarkersRef.current) c.remove();
    circleMarkersRef.current = [];

    if (polygon.length < 2) return;

    const latlngs = polygon.map(([lat, lng]) => [lat, lng]);
    const primaryColor =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--primary")
        .trim() || "oklch(0.55 0.22 250)";
    polylineRef.current = L.polyline(latlngs, {
      color: primaryColor,
      weight: 2,
      dashArray: "6,4",
    }).addTo(map);
    if (polygon.length >= 3) {
      polygonLayerRef.current = L.polygon(latlngs, {
        color: primaryColor,
        fillColor: primaryColor,
        fillOpacity: 0.08,
        weight: 2,
      }).addTo(map);
    }
    circleMarkersRef.current = polygon.map(([lat, lng]) =>
      L.circleMarker([lat, lng], {
        radius: 5,
        color: primaryColor,
        fillColor: "white",
        fillOpacity: 1,
        weight: 2,
      }).addTo(map),
    );
  }, [polygon, leafletLoaded]);

  const finishDraw = useCallback(() => {
    const poly = polygonRef2.current;
    if (poly.length < 3) return;
    setIsDrawing(false);
    setIsFinished(true);
    const map = leafletMap.current;
    if (map) map.getContainer().style.cursor = "";
    const filtered = listingsRef.current
      .filter((l) => {
        const { lat, lng } = getListingCoords(l);
        return pointInPolygon(
          [lng, lat],
          poly.map(([la, lo]) => [lo, la]),
        );
      })
      .map((l) => l.id);
    onPolygonFilter?.(filtered);
  }, [onPolygonFilter]);

  const handleStartDraw = () => {
    setPolygon([]);
    setIsFinished(false);
    setIsDrawing(true);
    setNoListingsInArea(false);
    onPolygonFilter?.(null);
    if (leafletMap.current)
      leafletMap.current.getContainer().style.cursor = "crosshair";
  };

  const handleClear = () => {
    setPolygon([]);
    setIsFinished(false);
    setIsDrawing(false);
    setNoListingsInArea(false);
    onPolygonFilter?.(null);
    if (leafletMap.current) leafletMap.current.getContainer().style.cursor = "";
  };

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-border shadow-sm h-map">
      {/* Draw controls */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-2">
        {!isDrawing && !isFinished && (
          <button
            type="button"
            onClick={handleStartDraw}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-colors"
            data-ocid="explore.map.draw_button"
          >
            <Pencil className="w-3.5 h-3.5" />
            Draw Search Area
          </button>
        )}
        {isDrawing && (
          <>
            <div className="px-3 py-2 rounded-lg text-xs font-medium bg-card border border-border shadow-md text-foreground">
              Click to add points · Double-click to finish
            </div>
            {polygon.length >= 3 && (
              <button
                type="button"
                onClick={finishDraw}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-colors"
                data-ocid="explore.map.draw_done_button"
              >
                Done — Apply Area
              </button>
            )}
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-card border border-border shadow-md text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="explore.map.draw_cancel_button"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          </>
        )}
        {isFinished && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-card border border-primary/40 shadow-md text-primary hover:bg-primary/5 transition-colors"
            data-ocid="explore.map.clear_area_button"
          >
            <X className="w-3.5 h-3.5" /> Clear Area
          </button>
        )}
      </div>

      {/* In-area count pill */}
      {isFinished && !noListingsInArea && (
        <div className="absolute bottom-3 left-3 z-[1000] px-3 py-1.5 rounded-full text-xs font-semibold bg-primary text-primary-foreground shadow-md">
          {visibleCount} listing{visibleCount !== 1 ? "s" : ""} in area
        </div>
      )}

      {/* No listings in area gentle overlay */}
      {noListingsInArea && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[1000] px-4 py-2 rounded-lg text-sm font-medium bg-card border border-border shadow-md text-muted-foreground">
          No listings in this area
        </div>
      )}

      {!leafletLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-muted/40 z-[999]">
          <div className="w-12 h-12 rounded-full bg-card border border-border shadow-sm flex items-center justify-center animate-pulse">
            <MapPin className="w-5 h-5 text-primary/60" />
          </div>
          <div className="space-y-2 text-center">
            <div className="h-3 w-24 bg-muted rounded animate-pulse mx-auto" />
            <p className="text-xs text-muted-foreground">Loading map&hellip;</p>
          </div>
        </div>
      )}

      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
}
