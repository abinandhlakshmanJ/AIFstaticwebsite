// KYC decision engine — pure logic, no I/O so it is fully unit-testable.
//
// Key requirement: the system must NEVER auto-reject. If any automated check
// fails or is low-confidence, the case is routed to a human agent for review.

export type CheckResult = {
  pass: boolean;
  score?: number; // 0..1 confidence where applicable
  detail?: string;
};

// The individual automated checks the provider returns.
export type KycChecks = {
  documentClarity?: CheckResult; // are uploads legible?
  panNameMatch?: CheckResult; // PAN holder name vs entered name
  aadhaarMatch?: CheckResult; // Aadhaar (DigiLocker) name/DOB consistency
  faceMatch?: CheckResult; // selfie vs ID photo
  liveness?: CheckResult; // selfie is a live person
  itrCriteria?: CheckResult; // income meets fund criteria
};

export type KycDecision = "AUTO_PASSED" | "FLAGGED";

export type KycEvaluation = {
  decision: KycDecision;
  failedChecks: string[];
  reasons: string[];
};

// Minimum confidence a check needs to count as a clean pass.
const CONFIDENCE_THRESHOLD = 0.85;

// The checks that must all be present and clean for an automatic pass.
const REQUIRED_CHECKS: (keyof KycChecks)[] = [
  "documentClarity",
  "panNameMatch",
  "aadhaarMatch",
  "faceMatch",
  "liveness",
  "itrCriteria",
];

export function evaluateKyc(checks: KycChecks): KycEvaluation {
  const failedChecks: string[] = [];
  const reasons: string[] = [];

  for (const key of REQUIRED_CHECKS) {
    const result = checks[key];

    if (!result) {
      failedChecks.push(key);
      reasons.push(`${key}: check missing or not run`);
      continue;
    }
    if (!result.pass) {
      failedChecks.push(key);
      reasons.push(`${key}: failed${result.detail ? ` — ${result.detail}` : ""}`);
      continue;
    }
    if (result.score !== undefined && result.score < CONFIDENCE_THRESHOLD) {
      failedChecks.push(key);
      reasons.push(
        `${key}: low confidence (${result.score.toFixed(2)} < ${CONFIDENCE_THRESHOLD})`,
      );
    }
  }

  // Never auto-reject. Either everything is clean (AUTO_PASSED) or it needs a
  // human (FLAGGED -> agent review).
  return {
    decision: failedChecks.length === 0 ? "AUTO_PASSED" : "FLAGGED",
    failedChecks,
    reasons,
  };
}
