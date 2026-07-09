import { describe, it, expect } from "vitest";
import { evaluateKyc, type KycChecks } from "./decision-engine";

const cleanChecks: KycChecks = {
  documentClarity: { pass: true, score: 0.97 },
  panNameMatch: { pass: true, score: 0.98 },
  aadhaarMatch: { pass: true, score: 0.99 },
  faceMatch: { pass: true, score: 0.95 },
  liveness: { pass: true, score: 0.96 },
  itrCriteria: { pass: true, score: 0.95 },
};

describe("evaluateKyc", () => {
  it("auto-passes when all checks are clean", () => {
    const result = evaluateKyc(cleanChecks);
    expect(result.decision).toBe("AUTO_PASSED");
    expect(result.failedChecks).toHaveLength(0);
  });

  it("flags (never rejects) on a hard check failure", () => {
    const result = evaluateKyc({
      ...cleanChecks,
      panNameMatch: { pass: false, score: 0.4, detail: "name mismatch" },
    });
    expect(result.decision).toBe("FLAGGED");
    expect(result.failedChecks).toContain("panNameMatch");
  });

  it("flags on low-confidence even when pass=true", () => {
    const result = evaluateKyc({
      ...cleanChecks,
      faceMatch: { pass: true, score: 0.7 },
    });
    expect(result.decision).toBe("FLAGGED");
    expect(result.failedChecks).toContain("faceMatch");
  });

  it("flags on a missing check", () => {
    const { itrCriteria, ...partial } = cleanChecks;
    void itrCriteria;
    const result = evaluateKyc(partial);
    expect(result.decision).toBe("FLAGGED");
    expect(result.failedChecks).toContain("itrCriteria");
  });

  it("never returns a REJECTED decision", () => {
    const allFail: KycChecks = {
      documentClarity: { pass: false },
      panNameMatch: { pass: false },
      aadhaarMatch: { pass: false },
      faceMatch: { pass: false },
      liveness: { pass: false },
      itrCriteria: { pass: false },
    };
    const result = evaluateKyc(allFail);
    // @ts-expect-error decision is a union of AUTO_PASSED | FLAGGED only
    expect(result.decision).not.toBe("REJECTED");
    expect(result.decision).toBe("FLAGGED");
  });
});
