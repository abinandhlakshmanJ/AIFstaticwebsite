import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import { Badge } from "@/components/ui/primitives";
import { approveCase, rejectCase, requestReupload, addNote, sendMessageToInvestor, assignToMe } from "./actions";
import Link from "next/link";

const CHECK_LABELS: Record<string, string> = {
  documentClarity: "Document clarity",
  panNameMatch: "PAN name match",
  aadhaarConsistency: "Aadhaar consistency",
  selfieMatch: "Selfie liveness",
  faceMatch: "Face match to ID",
  itrIncomeCriteria: "ITR income criteria",
};

const DOC_ICONS: Record<string, string> = {
  PAN: "🪪",
  ITR: "📄",
  AADHAAR_XML: "📋",
  SELFIE: "📷",
  AGREEMENT: "📝",
};

const ACTION_LABELS: Record<string, string> = {
  approve: "Approved",
  reject: "Rejected",
  request_reupload: "Re-upload requested",
  note: "Note added",
  message_investor: "Message sent to investor",
};

const ACTION_COLORS: Record<string, string> = {
  approve: "bg-success text-paper",
  reject: "bg-danger text-paper",
  request_reupload: "bg-warning text-paper",
  note: "bg-ink/20 text-ink",
  message_investor: "bg-ink text-paper",
};

function slaInfo(createdAt: Date) {
  const hours = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (days >= 2) return { label: `${days} days in queue`, tone: "danger" as const };
  if (hours >= 24) return { label: `${hours}h in queue`, tone: "warning" as const };
  return { label: `${hours}h in queue`, tone: "neutral" as const };
}

export default async function KycAgentCasePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ msg?: string }>;
}) {
  const { id } = await params;
  const { msg } = await searchParams;
  const session = await requireStaff();

  const kycCase = await prisma.kycCase.findUnique({
    where: { id },
    include: {
      investor: { include: { documents: true } },
      assignedAgent: true,
      reviews: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!kycCase) notFound();

  const checks = kycCase.checks as Record<string, { pass: boolean; score?: number; detail?: string }>;
  const failedChecks = Object.entries(checks).filter(([, ch]) => !ch.pass).map(([k]) => k);
  const passedCount = Object.values(checks).filter(c => c.pass).length;
  const canAct = kycCase.status === "AGENT_REVIEW" || kycCase.status === "FLAGGED";
  const isAssignedToMe = kycCase.assignedAgentId === session.userId;
  const sla = slaInfo(kycCase.createdAt);

  const internalNotes = kycCase.reviews.filter(r => r.action === "note");
  const investorComms = kycCase.reviews.filter(r => ["message_investor", "request_reupload"].includes(r.action));

  return (
    <div>
      {/* Breadcrumb + header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-muted mb-3">
          <Link href="/kyc" className="hover:text-ink transition-colors">← Review Queue</Link>
          <span>/</span>
          <span className="text-ink font-mono text-xs">{id.slice(-8).toUpperCase()}</span>
        </div>

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-2xl font-normal text-ink">{kycCase.investor.fullName}</h1>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap text-sm">
              <span className="text-muted">{kycCase.investor.email}</span>
              <span className="text-line">·</span>
              <Badge tone={sla.tone === "danger" ? "danger" : sla.tone === "warning" ? "warning" : "neutral"}>
                {sla.label}
              </Badge>
              {kycCase.assignedAgent ? (
                <span className="text-xs text-muted">
                  Assigned: <span className="text-ink">{kycCase.assignedAgent.email?.split("@")[0]}</span>
                </span>
              ) : (
                <span className="text-xs text-warning font-medium">Unassigned</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              tone={
                kycCase.status === "APPROVED" ? "success"
                : kycCase.status === "REJECTED" ? "danger"
                : failedChecks.length > 0 ? "warning" : "neutral"
              }
            >
              {kycCase.status.replace(/_/g, " ")}
            </Badge>
            {!isAssignedToMe && canAct && (
              <form action={assignToMe}>
                <input type="hidden" name="caseId" value={id} />
                <button
                  type="submit"
                  className="rounded-full border border-gold/40 px-3 py-1.5 text-xs font-medium text-gold hover:bg-gold/5 transition-colors"
                >
                  Assign to me
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Toast messages */}
      {msg === "reupload_requested" && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Re-upload request sent to investor.
        </div>
      )}
      {msg === "note_added" && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Internal note saved.
        </div>
      )}
      {msg === "message_sent" && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Message sent to investor.
        </div>
      )}

      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Left column: profile + documents */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Investor profile</h2>
            <div className="space-y-2.5">
              <ProfileRow label="PAN" value={kycCase.investor.pan ?? "—"} highlight={failedChecks.includes("panNameMatch")} mono />
              <ProfileRow
                label="Aadhaar"
                value={kycCase.investor.aadhaarLast4 ? `XXXX XXXX ${kycCase.investor.aadhaarLast4}` : "—"}
                highlight={failedChecks.includes("aadhaarConsistency")}
              />
              <ProfileRow label="Phone" value={kycCase.investor.phone} />
              <ProfileRow label="Category" value={kycCase.investor.investorCategory ?? "—"} />
              <ProfileRow label="ITR band" value={kycCase.investor.itrIncomeBand ?? "—"} />
              <ProfileRow label="Joined" value={kycCase.investor.createdAt.toLocaleDateString("en-IN")} />
            </div>
          </div>

          {/* Documents */}
          <div className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">
              Documents ({kycCase.investor.documents.length})
            </h2>
            {kycCase.investor.documents.length === 0 ? (
              <p className="text-xs text-muted">No documents uploaded.</p>
            ) : (
              <div className="space-y-2">
                {kycCase.investor.documents.map(doc => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0 text-base">{DOC_ICONS[doc.type] ?? "📎"}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-ink truncate">{doc.type.replace(/_/g, " ")}</p>
                        <p className="text-[10px] text-muted">{doc.uploadedAt.toLocaleDateString("en-IN")}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      doc.verified
                        ? "bg-success/10 text-success"
                        : "bg-line text-muted"
                    }`}>
                      {doc.verified ? "VERIFIED" : "PENDING"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Admin link */}
          <div className="px-1">
            <Link
              href={`/admin/investors/${kycCase.investorId}`}
              className="text-xs text-muted hover:text-gold transition-colors"
            >
              View full investor profile in admin →
            </Link>
          </div>
        </div>

        {/* Right column: checks + actions + comms */}
        <div className="space-y-5">
          {/* Decision panel */}
          {canAct ? (
            <div className="rounded-2xl border border-line bg-paper p-5">
              <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-5">Decision</h2>
              <div className="grid sm:grid-cols-3 gap-4 mb-4">
                {/* Approve */}
                <form action={approveCase}>
                  <input type="hidden" name="caseId" value={id} />
                  <input
                    type="text"
                    name="comment"
                    placeholder="Approval note (optional)"
                    className="w-full rounded-xl border border-line bg-paper-2 px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-gold focus:outline-none mb-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-success px-4 py-2.5 text-sm font-semibold text-paper hover:opacity-90 transition-opacity"
                  >
                    ✓ Approve KYC
                  </button>
                </form>

                {/* Request re-upload */}
                <form action={requestReupload}>
                  <input type="hidden" name="caseId" value={id} />
                  <input
                    type="text"
                    name="comment"
                    required
                    placeholder="Specify what to re-upload…"
                    className="w-full rounded-xl border border-line bg-paper-2 px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-gold focus:outline-none mb-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full border border-warning/40 px-4 py-2.5 text-sm font-medium text-warning hover:bg-warning/5 transition-colors"
                  >
                    ↑ Request re-upload
                  </button>
                </form>

                {/* Reject */}
                <form action={rejectCase}>
                  <input type="hidden" name="caseId" value={id} />
                  <input
                    type="text"
                    name="comment"
                    required
                    placeholder="Rejection reason (required)"
                    className="w-full rounded-xl border border-line bg-paper-2 px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-gold focus:outline-none mb-2"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full border border-danger/30 px-4 py-2.5 text-sm font-medium text-danger hover:bg-danger/5 transition-colors"
                  >
                    ✗ Reject case
                  </button>
                </form>
              </div>

              {failedChecks.length > 0 && (
                <div className="rounded-xl bg-danger/5 border border-danger/20 px-4 py-3">
                  <p className="text-xs font-semibold text-danger mb-1.5">Failed checks requiring attention</p>
                  <ul className="space-y-1">
                    {failedChecks.map(k => (
                      <li key={k} className="text-xs text-ink">
                        <span className="font-medium text-danger">{CHECK_LABELS[k] ?? k}</span>
                        {checks[k]?.detail ? ` — ${checks[k].detail}` : ""}
                        {checks[k]?.score !== undefined ? ` (${(checks[k].score! * 100).toFixed(0)}% confidence)` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className={`rounded-2xl border px-5 py-4 ${
              kycCase.status === "APPROVED"
                ? "border-success/40 bg-success/5"
                : "border-danger/40 bg-danger/5"
            }`}>
              <p className={`text-sm font-semibold ${
                kycCase.status === "APPROVED" ? "text-success" : "text-danger"
              }`}>
                Case {kycCase.status === "APPROVED" ? "approved" : kycCase.status.toLowerCase().replace(/_/g, " ")}
              </p>
              {kycCase.decisionNotes && (
                <p className="text-sm text-muted mt-1">{kycCase.decisionNotes}</p>
              )}
            </div>
          )}

          {/* Check results */}
          <div className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">
              Automated checks — {passedCount}/{Object.keys(checks).length} passed
            </h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {Object.entries(checks).map(([key, check]) => (
                <div
                  key={key}
                  className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 ${
                    check.pass
                      ? "border-success/20 bg-success/5"
                      : "border-danger/20 bg-danger/5"
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`text-xs font-medium ${check.pass ? "text-ink" : "text-danger"}`}>
                      {CHECK_LABELS[key] ?? key.replace(/([A-Z])/g, " $1").trim()}
                    </p>
                    {check.detail && (
                      <p className="text-[10px] text-muted mt-0.5 leading-relaxed">{check.detail}</p>
                    )}
                  </div>
                  <span className={`shrink-0 text-sm font-bold ${check.pass ? "text-success" : "text-danger"}`}>
                    {check.score !== undefined ? `${(check.score * 100).toFixed(0)}%` : check.pass ? "✓" : "✗"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Internal notes */}
          <div className="rounded-2xl border border-line bg-paper p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold text-muted uppercase tracking-wide">Internal notes</h2>
              <span className="text-[10px] text-muted bg-line/60 px-2 py-0.5 rounded-full">Not visible to investor</span>
            </div>

            {internalNotes.length > 0 && (
              <div className="space-y-2 mb-4">
                {internalNotes.map(n => (
                  <div key={n.id} className="rounded-xl bg-paper-2 border border-line px-4 py-3">
                    <p className="text-sm text-ink">{n.comment}</p>
                    <p className="text-[10px] text-muted mt-1.5">{n.createdAt.toLocaleString("en-IN")}</p>
                  </div>
                ))}
              </div>
            )}

            <form action={addNote}>
              <input type="hidden" name="caseId" value={id} />
              <div className="flex gap-2">
                <input
                  type="text"
                  name="comment"
                  required
                  placeholder="Add an internal note…"
                  className="flex-1 rounded-xl border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink hover:border-gold transition-colors"
                >
                  Save
                </button>
              </div>
            </form>
          </div>

          {/* Investor communication */}
          <div className="rounded-2xl border border-line bg-paper p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold text-muted uppercase tracking-wide">Investor communication</h2>
              <span className="text-[10px] text-success bg-success/10 px-2 py-0.5 rounded-full">Visible to investor</span>
            </div>

            {investorComms.length === 0 ? (
              <p className="text-xs text-muted mb-4">No messages sent yet.</p>
            ) : (
              <div className="space-y-2 mb-4">
                {investorComms.map(m => (
                  <div
                    key={m.id}
                    className={`rounded-xl px-4 py-3 ${
                      m.action === "request_reupload"
                        ? "bg-warning/5 border border-warning/20"
                        : "bg-paper-2 border border-line"
                    }`}
                  >
                    <p className={`text-[10px] font-semibold uppercase tracking-wide mb-1 ${
                      m.action === "request_reupload" ? "text-warning" : "text-muted"
                    }`}>
                      {m.action === "request_reupload" ? "Re-upload request" : "Message"}
                    </p>
                    <p className="text-sm text-ink">{m.comment}</p>
                    <p className="text-[10px] text-muted mt-1.5">{m.createdAt.toLocaleString("en-IN")}</p>
                  </div>
                ))}
              </div>
            )}

            <form action={sendMessageToInvestor}>
              <input type="hidden" name="caseId" value={id} />
              <div className="flex gap-2">
                <input
                  type="text"
                  name="message"
                  required
                  placeholder="Send a message to the investor…"
                  className="flex-1 rounded-xl border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-ink-soft transition-colors"
                >
                  Send
                </button>
              </div>
            </form>
          </div>

          {/* Review history timeline */}
          {kycCase.reviews.length > 0 && (
            <div className="rounded-2xl border border-line bg-paper p-5">
              <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-5">Review history</h2>
              <div className="relative">
                <div className="absolute left-2 top-0 bottom-0 w-px bg-line" />
                <div className="space-y-5 pl-7">
                  {[...kycCase.reviews].reverse().map(r => (
                    <div key={r.id} className="relative">
                      <div className={`absolute -left-[22px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ${ACTION_COLORS[r.action] ?? "bg-line text-ink"}`}>
                        {r.action.charAt(0).toUpperCase()}
                      </div>
                      <p className="text-xs font-semibold text-ink">{ACTION_LABELS[r.action] ?? r.action.replace(/_/g, " ")}</p>
                      {r.comment && <p className="text-xs text-muted mt-0.5 leading-relaxed">{r.comment}</p>}
                      <p className="text-[10px] text-muted mt-1">{r.createdAt.toLocaleString("en-IN")}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileRow({
  label,
  value,
  highlight,
  mono,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-xs text-muted shrink-0">{label}</span>
      <span className={`text-xs font-medium text-right ${highlight ? "text-danger" : "text-ink"} ${mono ? "font-mono" : ""}`}>
        {value}
      </span>
    </div>
  );
}
