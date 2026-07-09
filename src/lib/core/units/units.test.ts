import { describe, it, expect } from "vitest";
import { unitsForContribution, currentValuationPaise, holdingPerformance } from "./index";
import { ONBOARDING_FEE_PAISE, MIN_COMMITMENT_PAISE, meetsMinimumCommitment } from "@/lib/money";

describe("units math", () => {
  it("allots units for a contribution at a NAV of ₹10/unit", () => {
    // NAV = ₹10 = 1000 paise per unit. Contribute ₹1cr.
    const units = unitsForContribution(MIN_COMMITMENT_PAISE, 1000n);
    expect(units).toBe(1_000_000); // 1cr / ₹10 = 10,00,000 units
  });

  it("computes current valuation at a higher NAV", () => {
    const value = currentValuationPaise(1_000_000, 1200n); // NAV ₹12
    expect(value).toBe(1_200_000_000n); // ₹1.2cr in paise
  });

  it("computes gain percentage", () => {
    const perf = holdingPerformance(1_000_000, 1000n, 1200n);
    expect(perf.gainPct).toBe(20);
    expect(perf.gainPaise).toBe(200_000_000n);
  });
});

describe("money guards", () => {
  it("enforces the ₹1 crore minimum commitment", () => {
    expect(meetsMinimumCommitment(MIN_COMMITMENT_PAISE)).toBe(true);
    expect(meetsMinimumCommitment(MIN_COMMITMENT_PAISE - 1n)).toBe(false);
  });

  it("onboarding fee is ₹2 lakh", () => {
    expect(ONBOARDING_FEE_PAISE).toBe(2_00_000_00n);
  });
});
