import "server-only";
import { prisma } from "@/lib/db/client";

// Current privacy/consent policy version. Bump when the policy text changes so
// we can prove which version an investor agreed to (DPDP Act 2023).
export const POLICY_VERSION = "2026-06-v1";

// Record a DPDP-compliant consent grant/withdrawal with provenance.
export async function recordConsent(input: {
  investorId: string;
  purpose: string; // "kyc_processing" | "esign" | "data_storage"
  granted: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<void> {
  await prisma.consentRecord.create({
    data: {
      investorId: input.investorId,
      purpose: input.purpose,
      granted: input.granted,
      policyVersion: POLICY_VERSION,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
    },
  });
}
