/**
 * Locks the setup-ease resolver: every answer must SET something, defaults
 * never lock, and the candid round-trip survives both binding vintages.
 */
import { describe, expect, it } from "vitest";
import {
  type AgencyConfig,
  defaultsForServices,
  fromBackendConfig,
  toBackendConfig,
} from "./agency";

describe("defaultsForServices (the answer→defaults resolver)", () => {
  it("sales pre-fills sale", () => {
    expect(defaultsForServices("sales").defaultListingType).toBe("sale");
  });
  it("lettings pre-fills rent", () => {
    expect(defaultsForServices("lettings").defaultListingType).toBe("rent");
  });
  it("both sets no default — the form asks per listing", () => {
    expect(defaultsForServices("both").defaultListingType).toBeNull();
  });
  it("every answer states what it sets (an inert answer is a bug)", () => {
    for (const s of ["sales", "lettings", "both"] as const) {
      expect(defaultsForServices(s).sets.length).toBeGreaterThan(0);
    }
  });
});

describe("backend config round-trip", () => {
  const config: AgencyConfig = {
    agencyName: "Harbourline Estates",
    services: "both",
    currency: "GBP",
    measurementUnit: "sqm",
    defaultListingType: null,
  };

  it("survives to-backend → from-backend (opt-array vintage)", () => {
    const wire = toBackendConfig(config);
    // Simulate the canister returning ?AgencyConfig as a one-element opt array.
    expect(fromBackendConfig([wire])).toEqual(config);
  });

  it("reads a plain-object vintage too", () => {
    expect(
      fromBackendConfig({
        agencyName: null,
        services: { sales: null },
        currency: null,
        measurementUnit: null,
        defaultListingType: { sale: null },
      }),
    ).toEqual({
      agencyName: null,
      services: "sales",
      currency: null,
      measurementUnit: null,
      defaultListingType: "sale",
    });
  });

  it("null config (unconfigured instance) stays null", () => {
    expect(fromBackendConfig([])).toBeNull();
    expect(fromBackendConfig(null)).toBeNull();
  });

  it("empty optionals wire as [] not [null]", () => {
    const wire = toBackendConfig({
      agencyName: null,
      services: "sales",
      currency: null,
      measurementUnit: null,
      defaultListingType: "sale",
    });
    expect(wire.agencyName).toEqual([]);
    expect(wire.currency).toEqual([]);
    expect(wire.defaultListingType).toEqual([{ sale: null }]);
  });
});
