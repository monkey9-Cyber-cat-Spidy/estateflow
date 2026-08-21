/**
 * Agency configuration — the setup-ease layer (VENTRA.md §5c).
 *
 * The setup answer PRE-CONFIGURES the app; every value here is a default,
 * never a restriction. "Defaults never lock": a sales-configured agency can
 * still create a lettings listing on any form.
 */

export type AgencyServices = "sales" | "lettings" | "both";

export interface AgencyConfig {
  agencyName: string | null;
  services: AgencyServices;
  currency: string | null; // ISO code; null = app default (USD)
  measurementUnit: "sqft" | "sqm" | null;
  defaultListingType: "sale" | "rent" | null;
}

/**
 * The answer→defaults resolver: what each setup answer actually sets.
 * Each option must DO something — "an answer that drives nothing is a bug".
 */
export function defaultsForServices(services: AgencyServices): {
  defaultListingType: "sale" | "rent" | null;
  /** Shown on the wizard option so the answer states what it sets. */
  sets: string[];
} {
  switch (services) {
    case "sales":
      return {
        defaultListingType: "sale",
        sets: [
          "New listings start as For sale",
          "Offer pipeline front and centre",
        ],
      };
    case "lettings":
      return {
        defaultListingType: "rent",
        sets: [
          "New listings start as To rent",
          "Monthly-rent pricing on new listings",
        ],
      };
    case "both":
      return {
        defaultListingType: null,
        sets: ["Each new listing asks sale-or-rent", "Both pipelines stay on"],
      };
  }
}

/** Dev-only stand-in for the canister-held config so the setup wizard and its
 *  cascade are walkable with no backend (VITE_DEV_MODE). Callers must gate on
 *  IS_DEV_MODE so the branch is dead-code-eliminated in production. */
export const DEV_CONFIG_KEY = "__estateflow_dev_agency_config";

export function readDevAgencyConfig(): AgencyConfig | null {
  try {
    const raw = localStorage.getItem(DEV_CONFIG_KEY);
    return raw ? (JSON.parse(raw) as AgencyConfig) : null;
  } catch {
    return null;
  }
}

/** Candid variants arrive as single-key objects ({ sales: null }) or plain
 *  strings depending on binding vintage — normalize both. */
export function variantKey(v: unknown): string {
  if (typeof v === "string") return v;
  if (v && typeof v === "object") {
    const keys = Object.keys(v as Record<string, unknown>);
    if (keys.length === 1) return keys[0];
  }
  return "";
}

export function toBackendConfig(c: AgencyConfig): {
  agencyName: [] | [string];
  services: Record<string, null>;
  currency: [] | [string];
  measurementUnit: [] | [string];
  defaultListingType: [] | [Record<string, null>];
} {
  return {
    agencyName: c.agencyName ? [c.agencyName] : [],
    services: { [c.services]: null },
    currency: c.currency ? [c.currency] : [],
    measurementUnit: c.measurementUnit ? [c.measurementUnit] : [],
    defaultListingType: c.defaultListingType
      ? [{ [c.defaultListingType]: null }]
      : [],
  };
}

/** Opt (`[] | [T]`) and plain nullable both appear across binding vintages. */
function fromOpt<T>(v: unknown): T | null {
  if (Array.isArray(v)) return v.length ? (v[0] as T) : null;
  return (v ?? null) as T | null;
}

export function fromBackendConfig(raw: unknown): AgencyConfig | null {
  const r = fromOpt<Record<string, unknown>>(raw);
  if (!r) return null;
  const services = (variantKey(r.services) || "both") as AgencyServices;
  const dlt = fromOpt<unknown>(r.defaultListingType);
  return {
    agencyName: fromOpt<string>(r.agencyName),
    services,
    currency: fromOpt<string>(r.currency),
    measurementUnit: fromOpt<"sqft" | "sqm">(r.measurementUnit),
    defaultListingType: dlt
      ? ((variantKey(dlt) as "sale" | "rent") ?? null)
      : null,
  };
}
