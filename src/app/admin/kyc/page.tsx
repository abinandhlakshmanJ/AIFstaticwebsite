import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";

export default async function KycQueuePage() {
  await requireStaff();

  const cases = await prisma.kycCase.findMany({
    where: { status: { in: ["AGENT_REVIEW", "FLAGGED", "AUTO_PENDING"] } },
    include: {
      investor: true,
      assignedAgent: true,
      reviews: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "asc" },
  });

  const allCases = await prisma.kycCase.findMany({
    include: { investor: true },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  const statusColors: Record<string, "warning" | "success" | "danger" | "neutral" | "gold"> = {
    AUTO_PENDING: "neutral",
    AUTO_PASSED: "success",
    FLAGGED: "warning",
    AGENT_REVIEW: "warning",
    APPROVED: "success",
    REJECTED: "danger",
  };

  return (
    <div>
      <div className="mb-6">
        <p className="microlabel mb-1">KYC</p>
        <h1 className="font-display text-3xl font-normal text-ink">Review Queue</h1>
        <p className="text-sm text-muted mt-1">{cases.length} case{cases.length !== 1 ? "s" : ""} requiring attention</p>
      </div>

      {cases.length === 0 ? (
        <div className="rounded-2xl border border-line bg-paper p-8 text-center">
          <p className="text-muted">No cases awaiting review.</p>
        </div>
      ) : (
        <div className="space-y-3 mb-8">
          {cases.map(c => {
            const checks = c.checks as Record<string, { pass: boolean; score?: number }>;
            const failedCount = Object.values(checks).filter(ch => !ch.pass).length;
            const lastReview = c.reviews[0];

            return (
              <div key={c.id} className="rounded-2xl border border-warning/30 bg-paper p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                  <div>
                    <Link href={`/admin/kyc/${c.id}`} className="font-semibold text-ink hover:text-gold text-base">
                      {c.investor.fullName}
                    </Link>
                    <p className="text-xs text-muted mt-0.5">{c.investor.email} · Case {c.id.slice(-8)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={statusColors[c.status] ?? "neutral"}>{c.status.replace(/_/g, " ")}</Badge>
                    {failedCount > 0 && (
                      <Badge tone="danger">{failedCount} check{failedCount !== 1 ? "s" : ""} failed</Badge>
                    )}
                  </div>
                </div>

                {c.decisionNotes && (
                  <p className="text-xs text-ink-soft bg-paper-2 rounded-lg px-3 py-2 mb-3">{c.decisionNotes}</p>
                )}

                <div className="flex items-center justify-between gap-4 text-xs text-muted">
                  <span>
                    {c.assignedAgent ? `Assigned to ${c.assignedAgent.email}` : "Unassigned"}
                    {lastReview && ` · Last action: ${lastReview.action.replace(/_/g, " ")}`}
                  </span>
                  <Link
                    href={`/admin/kyc/${c.id}`}
                    className="rounded-full border border-ink/20 px-4 py-1.5 text-xs font-medium text-ink hover:border-gold hover:text-gold transition-colors"
                  >
                    Review →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* All cases table */}
      <div className="rounded-2xl border border-line bg-paper overflow-hidden">
        <div className="px-6 py-4 border-b border-line">
          <h2 className="text-sm font-semibold text-ink">All recent cases</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2">
                <Th>Investor</Th>
                <Th>Status</Th>
                <Th>Updated</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {allCases.map(c => (
                <tr key={c.id} className="border-b border-line/50 hover:bg-paper-2/50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink">{c.investor.fullName}</p>
                    <p className="text-xs text-muted">{c.investor.email}</p>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={statusColors[c.status] ?? "neutral"}>{c.status.replace(/_/g, " ")}</Badge>
                  </td>
                  <td className="px-5 py-3 text-muted">{c.updatedAt.toLocaleDateString("en-IN")}</td>
                  <td className="px-5 py-3">
                    <Link href={`/admin/kyc/${c.id}`} className="text-xs text-gold hover:underline">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return <th className="px-5 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide">{children}</th>;
}
