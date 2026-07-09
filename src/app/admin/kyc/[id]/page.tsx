import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import { Badge } from "@/components/ui/primitives";
import { approveKycCase, rejectKycCase, requestReupload, addKycNote } from "../actions";
import Link from "next/link";

export default async function KycCaseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ msg?: string }>;
}) {
  const { id } = await params;
  const { msg } = await searchParams;
  await requireStaff();

  const kycCase = await prisma.kycCase.findUnique({
    where: { id },
    include: {
      investor: {
        include: {
          documents: true,
          commitment: true,
          bankAccount: true,
        },
      },
      assignedAgent: true,
      reviews: {
        include: { case: false },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!kycCase) notFound();

  const checks = kycCase.checks as Record<string, { pass: boolean; score?: number; detail?: string }>;
  const failedChecks = Object.entries(checks).filter(([, ch]) => !ch.pass).map(([k]) => k);

  const canAct = kycCase.status === "AGENT_REVIEW" || kycCase.status === "FLAGGED";

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-center gap-2 text-sm text-muted">
        <Link href="/admin/kyc" className="hover:text-ink">← KYC Queue</Link>
      </div>

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-normal text-ink">{kycCase.investor.fullName}</h1>
          <p className="text-sm text-muted mt-1">{kycCase.investor.email} · Case {id.slice(-8)}</p>
        </div>
        <Badge
          tone={
            kycCase.status === "APPROVED" ? "success"
            : kycCase.status === "REJECTED" ? "danger"
            : "warning"
          }
        >
          {kycCase.status.replace(/_/g, " ")}
        </Badge>
      </div>

      {msg === "reupload_requested" && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Re-upload request sent to investor.
        </div>
      )}
      {msg === "note_added" && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Note added to case.
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-6 mb-6">
        {/* Check results */}
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Automated check results</h2>
          <div className="space-y-3">
            {Object.entries(checks).map(([key, check]) => (
              <div key={key} className="flex items-start justify-between gap-3">
                <div>
                  <p className={`text-xs font-medium ${failedChecks.includes(key) ? "text-danger" : "text-ink"}`}>
                    {key.replace(/([A-Z])/g, " $1").trim()}
                  </p>
                  {check.detail && <p className="text-xs text-muted mt-0.5">{check.detail}</p>}
                </div>
                <Badge tone={check.pass ? "success" : "danger"}>
                  {check.pass ? "Pass" : "Fail"}
                  {check.score !== undefined ? ` ${(check.score * 100).toFixed(0)}%` : ""}
                </Badge>
              </div>
            ))}
          </div>
          {kycCase.decisionNotes && (
            <div className="mt-4 pt-4 border-t border-line">
              <p className="text-xs text-muted mb-1">Decision notes</p>
              <p className="text-sm text-ink">{kycCase.decisionNotes}</p>
            </div>
          )}
        </div>

        {/* Investor profile */}
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Investor profile</h2>
          <div className="space-y-2 text-sm">
            <Row label="PAN" value={kycCase.investor.pan ?? "—"} highlight={failedChecks.includes("panNameMatch")} />
            <Row label="Aadhaar last 4" value={kycCase.investor.aadhaarLast4 ? `XXXX ${kycCase.investor.aadhaarLast4}` : "—"} />
            <Row label="Phone" value={kycCase.investor.phone} />
            <Row label="Category" value={kycCase.investor.investorCategory ?? "—"} />
            <Row label="ITR income band" value={kycCase.investor.itrIncomeBand ?? "—"} />
            <Row label="Documents uploaded" value={`${kycCase.investor.documents.length} file(s)`} />
          </div>
        </div>
      </div>

      {/* Agent actions */}
      {canAct && (
        <div className="rounded-2xl border border-line bg-paper p-5 mb-6">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Agent actions</h2>

          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <form action={approveKycCase}>
              <input type="hidden" name="caseId" value={id} />
              <div className="mb-2">
                <input
                  type="text"
                  name="comment"
                  placeholder="Approval note (optional)"
                  className="w-full rounded-lg border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-success px-4 py-2.5 text-sm font-medium text-paper hover:opacity-90 transition-opacity"
              >
                ✓ Approve KYC
              </button>
            </form>

            <form action={rejectKycCase}>
              <input type="hidden" name="caseId" value={id} />
              <div className="mb-2">
                <input
                  type="text"
                  name="comment"
                  required
                  placeholder="Rejection reason (required)"
                  className="w-full rounded-lg border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full border border-danger/40 px-4 py-2.5 text-sm font-medium text-danger hover:bg-danger/5 transition-colors"
              >
                ✗ Reject (human decision)
              </button>
            </form>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <form action={requestReupload}>
              <input type="hidden" name="caseId" value={id} />
              <div className="flex gap-2">
                <input
                  type="text"
                  name="comment"
                  required
                  placeholder="What to re-upload / clarify"
                  className="flex-1 rounded-lg border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink hover:border-gold transition-colors"
                >
                  Request re-upload
                </button>
              </div>
            </form>

            <form action={addKycNote}>
              <input type="hidden" name="caseId" value={id} />
              <div className="flex gap-2">
                <input
                  type="text"
                  name="comment"
                  required
                  placeholder="Add internal note"
                  className="flex-1 rounded-lg border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink hover:border-gold transition-colors"
                >
                  Add note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review history */}
      {kycCase.reviews.length > 0 && (
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Review history</h2>
          <div className="space-y-3">
            {kycCase.reviews.map(r => (
              <div key={r.id} className="flex gap-3 text-sm">
                <div className="shrink-0 mt-0.5 h-5 w-5 rounded-full bg-ink/10 flex items-center justify-center text-[10px] font-bold text-ink">
                  {r.action.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className="font-medium text-ink">{r.action.replace(/_/g, " ")}</span>
                  {r.comment && <p className="text-muted mt-0.5">{r.comment}</p>}
                  <p className="text-xs text-muted mt-1">{r.createdAt.toLocaleDateString("en-IN")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted text-xs">{label}</span>
      <span className={`text-xs font-medium ${highlight ? "text-danger" : "text-ink"}`}>{value}</span>
    </div>
  );
}
