import "server-only";
import { prisma } from "@/lib/db/client";

// Append an immutable audit-log entry. Every privileged/state-changing action
// (KYC decision, payment reconcile, valuation update, etc.) should call this.
export async function audit(input: {
  actorId?: string | null;
  action: string; // e.g. "kyc.approve"
  entity: string; // e.g. "Investor:abc123"
  before?: unknown;
  after?: unknown;
  ipAddress?: string | null;
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      action: input.action,
      entity: input.entity,
      before: input.before === undefined ? undefined : (input.before as object),
      after: input.after === undefined ? undefined : (input.after as object),
      ipAddress: input.ipAddress ?? null,
    },
  });
}
