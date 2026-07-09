import type { KycProvider } from "@/lib/integrations/types";
import type { KycChecks } from "@/lib/core/kyc/decision-engine";

// Mock KYC provider. Deterministically derives results from the investor name
// so demos are repeatable: names containing "flag" or "review" produce a
// mismatch that routes the case to an agent. Everything else passes cleanly.
const mockKyc: KycProvider = {
  async runChecks({ fullName }): Promise<KycChecks> {
    const lower = fullName.toLowerCase();
    const shouldFlag = lower.includes("flag") || lower.includes("review");
    const lowItr = lower.includes("lowincome");

    const clean = { pass: true, score: 0.97 };
    return {
      documentClarity: clean,
      panNameMatch: shouldFlag
        ? { pass: false, score: 0.42, detail: "Name on PAN does not match entered name" }
        : clean,
      aadhaarMatch: clean,
      faceMatch: shouldFlag
        ? { pass: true, score: 0.71, detail: "Borderline face-match confidence" }
        : clean,
      liveness: clean,
      itrCriteria: lowItr
        ? { pass: false, score: 0.3, detail: "Declared income below fund criteria" }
        : { pass: true, score: 0.95, detail: "Income band meets criteria" },
    };
  },
};

// TODO(live): implement Signzy/HyperVerge/IDfy/Digio adapter behind this same
// interface and select it when KYC_PROVIDER !== "mock".
export function getKycProvider(): KycProvider {
  switch (process.env.KYC_PROVIDER) {
    case "mock":
    default:
      return mockKyc;
  }
}
