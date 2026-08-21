/**
 * Locks the engine contract: the TS mirror in engines.ts carries the SAME
 * thresholds as main.mo getWatchdogFlags. Change one side without the other
 * and these tests are the tripwire.
 */
import { describe, expect, it } from "vitest";
import {
  DOM_FLOOR_DAYS,
  FLAG_SURFACE_CAP,
  type MirrorListing,
  SEGMENT_FLOOR,
  STALE_MEDIAN_MULTIPLE,
  VIEWINGS_FLOOR,
  computeWatchdogFlags,
  flagToRow,
  medianOf,
  normalizeFlag,
} from "./engines";

function listing(over: Partial<MirrorListing>): MirrorListing {
  return {
    id: 1,
    title: "Test listing",
    city: "Austin",
    listingType: "sale",
    status: "active",
    daysOnMarket: 10,
    price: 500_000,
    confirmedViewings: 0,
    offerCount: 0,
    ...over,
  };
}

describe("threshold constants (contract mirror of main.mo)", () => {
  it("carries the canonical values", () => {
    expect(SEGMENT_FLOOR).toBe(3);
    expect(DOM_FLOOR_DAYS).toBe(14);
    expect(STALE_MEDIAN_MULTIPLE).toBe(2);
    expect(VIEWINGS_FLOOR).toBe(3);
    expect(FLAG_SURFACE_CAP).toBe(3);
  });
});

describe("medianOf", () => {
  it("handles odd, even, empty", () => {
    expect(medianOf([])).toBe(0);
    expect(medianOf([5])).toBe(5);
    expect(medianOf([1, 9])).toBe(5);
    expect(medianOf([1, 3, 100])).toBe(3);
  });
});

describe("#listingStale", () => {
  const segment = [
    listing({ id: 2, daysOnMarket: 10 }),
    listing({ id: 3, daysOnMarket: 12 }),
    listing({ id: 4, daysOnMarket: 14 }),
  ];

  it("fires when DOM exceeds 2x the segment's own median (and the floor)", () => {
    const subject = listing({ id: 1, daysOnMarket: 30 }); // median 12, 2x = 24
    const { flags } = computeWatchdogFlags([subject, ...segment]);
    expect(flags).toContainEqual({ kind: "listingStale", propertyId: 1 });
  });

  it("stays silent below the 14-day floor even as an outlier", () => {
    const young = [
      listing({ id: 2, daysOnMarket: 2 }),
      listing({ id: 3, daysOnMarket: 3 }),
      listing({ id: 4, daysOnMarket: 3 }),
    ];
    const subject = listing({ id: 1, daysOnMarket: 13 }); // >2x median 3, under floor
    const { flags } = computeWatchdogFlags([subject, ...young]);
    expect(flags).toHaveLength(0);
  });

  it("abstains (a counted return value, not a silent zero) below 3 comparables", () => {
    const subject = listing({ id: 1, daysOnMarket: 90 });
    const result = computeWatchdogFlags([
      subject,
      listing({ id: 2, daysOnMarket: 5 }),
    ]);
    expect(result.flags).toHaveLength(0);
    expect(result.listingsAbstained).toBe(2); // both lack 3 comparables
    expect(result.listingsEvaluated).toBe(2);
  });

  it("segments by city AND listing type — a rental in another town is not a comparable", () => {
    const subject = listing({ id: 1, daysOnMarket: 90 });
    const others = [
      listing({ id: 2, city: "Dallas", daysOnMarket: 5 }),
      listing({ id: 3, listingType: "rent", daysOnMarket: 5 }),
      listing({ id: 4, daysOnMarket: 5 }),
    ];
    const result = computeWatchdogFlags([subject, ...others]);
    // Only listing 4 shares the segment → abstention, no flag.
    expect(result.flags.filter((f) => f.propertyId === 1)).toHaveLength(0);
  });

  it("ignores non-active listings entirely", () => {
    const sold = listing({ id: 1, status: "sold", daysOnMarket: 400 });
    const result = computeWatchdogFlags([sold]);
    expect(result.listingsEvaluated).toBe(0);
    expect(result.flags).toHaveLength(0);
  });
});

describe("#viewingsNoOffer", () => {
  it("fires at 3 confirmed viewings, 0 offers, past the DOM floor", () => {
    const subject = listing({
      id: 1,
      daysOnMarket: 20,
      confirmedViewings: 3,
      offerCount: 0,
    });
    const { flags } = computeWatchdogFlags([subject]);
    expect(flags).toContainEqual({ kind: "viewingsNoOffer", propertyId: 1 });
  });

  it("stays silent once any offer exists", () => {
    const subject = listing({
      id: 1,
      daysOnMarket: 20,
      confirmedViewings: 5,
      offerCount: 1,
    });
    expect(computeWatchdogFlags([subject]).flags).toHaveLength(0);
  });

  it("needs no segment — it evaluates even where the stale check abstained", () => {
    const subject = listing({
      id: 1,
      daysOnMarket: 20,
      confirmedViewings: 4,
    });
    const result = computeWatchdogFlags([subject]);
    expect(result.listingsAbstained).toBe(1);
    expect(result.flags).toContainEqual({
      kind: "viewingsNoOffer",
      propertyId: 1,
    });
  });
});

describe("normalizeFlag / flagToRow (pure template — figures come off the flag)", () => {
  it("normalizes a candid variant and renders the working into the row", () => {
    const flag = normalizeFlag({
      listingStale: {
        propertyId: 7n,
        title: "Bouldin Creek Home",
        daysOnMarket: 41n,
        segmentMedianDays: 12n,
        segmentSize: 5n,
        city: "Austin",
        listingType: { sale: null },
      },
    });
    expect(flag?.kind).toBe("listingStale");
    const row = flagToRow(flag!);
    expect(row.verb).toBe("Refresh");
    expect(row.detail).toContain("41 days on market");
    expect(row.detail).toContain("12 median");
    expect(row.detail).toContain("5 comparable");
    expect(row.key).toBe("listingStale:7");
  });

  it("frames viewingsNoOffer as a question, never a verdict", () => {
    const flag = normalizeFlag({
      viewingsNoOffer: {
        propertyId: 9n,
        title: "Lakeway Condo",
        confirmedViewings: 4n,
        daysOnMarket: 25n,
        price: 685_000n,
      },
    });
    const row = flagToRow(flag!);
    expect(row.verb).toBe("Review pricing");
    expect(row.detail).toMatch(/\?$/); // ends with a question
    expect(row.detail).toContain("4 confirmed viewings");
  });

  it("returns null on an unknown variant instead of guessing", () => {
    expect(normalizeFlag({ somethingElse: {} })).toBeNull();
    expect(normalizeFlag(null)).toBeNull();
  });
});
