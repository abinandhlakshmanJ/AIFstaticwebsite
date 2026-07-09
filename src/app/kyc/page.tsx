import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";

const statusColors: Record<string, "warning" | "success" | "danger" | "neutral" | "gold"> = {
  AUTO_PENDING: "neutral",
  AUTO_PASSED: "success",
  FLAGGED: "warning",
  AGENT_REVIEW: "warning",
  APPROVED: "success",
  REJECTED: "danger",
};

const checkLabels: Record<string, string> = {
  documentClarity: "Document clarity",
  panNameMatch: "PAN name match",
  aadhaarConsistency: "Aadhaar consistency",
  selfieMatch: "Selfie liveness",
  faceMatch: "Face match to ID",
  itrIncomeCriteria: "ITR income criteria",
};

function slaInfo(createdAt: Date) {
  const hours = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (days >= 2)
    return { label: `${days}d overdue`, tone: "danger" as const, borderCls: "border-danger/30", bgCls: "bg-danger/5", barCls: "bg-danger" };
  if (hours >= 24)
    return { label: `${hours}h waiting`, tone: "warning" as const, borderCls: "border-warning/30", bgCls: "bg-warning/5", barCls: "bg-warning" };
  return { label: `${hours}h`, tone: "neutral" as const, borderCls: "border-line", bgCls: "bg-paper", barCls: "bg-line" };
}

export default async function KycQueuePage() {
  const session = await getSession();
  if (!session || session.role === "INVESTOR") redirect("/login");

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [activeCases, allCases, todayReviews] = await Promise.all([
    prisma.kycCase.findMany({
      where: { status: { in: ["AGENT_REVIEW", "FLAGGED", "AUTO_PENDING"] } },
      include: {
        investor: { include: { documents: true } },
        assignedAgent: true,
        reviews: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.kycCase.findMany({
      include: { investor: true },
      orderBy: { updatedAt: "desc" },
      take: 30,
    }),
    prisma.kycReview.findMany({
      where: {
        agentId: session.userId,
        createdAt: { gte: todayStart },
        action: { in: ["approve", "reject", "request_reupload"] },
      },
    }),
  ]);

  const approvedToday = todayReviews.filter(r => r.action === "approve").length;
  const rejectedToday = todayReviews.filter(r => r.action === "reject").length;
  const reuploadToday = todayReviews.filter(r => r.action === "request_reupload").length;
  const totalProcessed = allCases.filter(c => ["APPROVED", "REJECTED"].includes(c.status)).length;

  // Sort oldest first (highest SLA urgency)
  const sortedCases = [...activeCases].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
  );

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold text-muted uppercase tracking-widest mb-2">KYC Agent Console</p>
        <h1 className="font-display text-3xl font-normal text-ink">Review Queue</h1>
        <p className="text-sm text-muted mt-1">
          {activeCases.length} case{activeCases.length !== 1 ? "s" : ""} requiring human review
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
        <StatCard label="In queue" value={activeCases.length} tone={activeCases.length > 0 ? "warning" : "neutral"} />
        <StatCard label="Approved today" value={approvedToday} tone={approvedToday > 0 ? "success" : "neutral"} />
        <StatCard label="Rejected today" value={rejectedToday} tone={rejectedToday > 0 ? "danger" : "neutral"} />
        <StatCard label="Re-upload today" value={reuploadToday} tone={reuploadToday > 0 ? "warning" : "neutral"} />
        <StatCard label="Total processed" value={totalProcessed} tone="neutral" />
      </div>

      {/* Active queue */}
      {sortedCases.length === 0 ? (
        <div className="rounded-2xl border border-line bg-paper p-10 text-center mb-8">
          <p className="text-2xl mb-2">✓</p>
          <p className="font-medium text-ink">Queue is clear</p>
          <p className="text-sm text-muted mt-1">No cases awaiting review.</p>
        </div>
      ) : (
        <div className="space-y-4 mb-8">
          {sortedCases.map(c => {
            const checks = c.checks as Record<string, { pass: boolean; score?: number; detail?: string }>;
            const failed = Object.entries(checks).filter(([, ch]) => !ch.pass);
            const sla = slaInfo(c.createdAt);
            const lastReview = c.reviews[0];

            return (
              <div key={c.id} className={`rounded-2xl border overflow-hidden ${sla.borderCls} ${sla.bgCls}`}>
                {/* SLA urgency bar */}
                <div className={`h-1 w-full ${sla.barCls}`} />

                {/* Header */}
                <div className="px-6 py-4 flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <Link href={`/kyc/${c.id}`} className="font-semibold text-ink hover:text-gold text-lg transition-colors">
                        {c.investor.fullName}
                      </Link>
                      <Badge tone={sla.tone === "danger" ? "danger" : sla.tone === "warning" ? "warning" : "neutral"}>
                        {sla.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      {c.investor.email} · PAN: {c.investor.pan ?? "—"} · Case {c.id.slice(-8).toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge tone={statusColors[c.status] ?? "neutral"}>{c.status.replace(/_/g, " ")}</Badge>
                    {failed.length > 0 && (
                      <Badge tone="danger">{failed.length} check{failed.length !== 1 ? "s" : ""} failed</Badge>
                    )}
                  </div>
                </div>

                {/* Check results grid */}
                <div className="border-t border-line/60 px-6 py-4">
                  <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Automated checks</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.entries(checks).map(([key, check]) => (
                      <div
                        key={key}
                        className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs ${
                          check.pass ? "bg-success/5 border border-success/20" : "bg-danger/5 border border-danger/20"
                        }`}
                      >
                        <span className={check.pass ? "text-ink-soft" : "text-danger font-medium"}>
                          {checkLabels[key] ?? key.replace(/([A-Z])/g, " $1").trim()}
                        </span>
                        <span className={`font-semibold ${check.pass ? "text-success" : "text-danger"}`}>
                          {check.score !== undefined ? `${(check.score * 100).toFixed(0)}%` : check.pass ? "✓" : "✗"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Failed checks detail */}
                {failed.length > 0 && (
                  <div className="border-t border-danger/20 bg-danger/5 px-6 py-3">
                    <p className="text-xs font-semibold text-danger mb-2">Issues requiring attention</p>
                    <ul className="space-y-1">
                      {failed.map(([key, check]) => (
                        <li key={key} className="text-xs text-ink-soft">
                          <span className="font-medium text-danger">{checkLabels[key] ?? key}</span>
                          {check.detail ? ` — ${check.detail}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Footer */}
                <div className="border-t border-line/60 px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3 text-xs text-muted flex-wrap">
                    <span>{c.investor.documents.length} doc{c.investor.documents.length !== 1 ? "s" : ""} submitted</span>
                    {c.assignedAgent ? (
                      <>
                        <span>·</span>
                        <span>Assigned: <span className="text-ink">{c.assignedAgent.email?.split("@")[0]}</span></span>
                      </>
                    ) : (
                      <><span>·</span><span className="text-warning font-medium">Unassigned</span></>
                    )}
                    {lastReview && (
                      <>
                        <span>·</span>
                        <span>Last action: {lastReview.action.replace(/_/g, " ")}</span>
                      </>
                    )}
                  </div>
                  <Link
                    href={`/kyc/${c.id}`}
                    className="rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-paper hover:bg-ink-soft transition-colors"
                  >
                    Open case →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* All cases table */}
      <div className="rounded-2xl border border-line bg-paper overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">All cases</h2>
          <p className="text-xs text-muted">{allCases.length} total</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2">
                <Th>Investor</Th>
                <Th>PAN</Th>
                <Th>Status</Th>
                <Th>Checks</Th>
                <Th>Updated</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {allCases.map(c => (
                <tr key={c.id} className="border-b border-line/50 hover:bg-paper-2/50 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink">{c.investor.fullName}</p>
                    <p className="text-xs text-muted">{c.investor.email}</p>
                  </td>
                  <td className="px-5 py-3 text-muted font-mono text-xs">{c.investor.pan ?? "—"}</td>
                  <td className="px-5 py-3">
                    <Badge tone={statusColors[c.status] ?? "neutral"}>{c.status.replace(/_/g, " ")}</Badge>
                  </td>
                  <td className="px-5 py-3 text-muted text-xs">
                    {(() => {
                      const checks = c.checks as Record<string, { pass: boolean }>;
                      const total = Object.keys(checks).length;
                      const passed = Object.values(checks).filter(ch => ch.pass).length;
                      return `${passed}/${total} passed`;
                    })()}
                  </td>
                  <td className="px-5 py-3 text-muted text-xs">{c.updatedAt.toLocaleDateString("en-IN")}</td>
                  <td className="px-5 py-3">
                    <Link href={`/kyc/${c.id}`} className="text-xs text-gold hover:underline">
                      Review →
                    </Link>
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

function StatCard({ label, value, tone }: {
  label: string;
  value: number;
  tone: "success" | "warning" | "danger" | "neutral";
}) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5">
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className={`text-2xl font-semibold ${
        tone === "success" ? "text-success"
        : tone === "warning" ? "text-warning"
        : tone === "danger" ? "text-danger"
        : "text-ink"
      }`}>
        {value}
      </p>
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="px-5 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide">
      {children}
    </th>
  );
}
