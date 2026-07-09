import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { simulateKyc } from "../actions";
import { Button, Badge } from "@/components/ui/primitives";

const CHECK_INFO: Record<string, { label: string; desc: string; icon: string }> = {
  documentClarity: { label: "Document clarity", desc: "Checks that uploaded images are legible and unobstructed", icon: "📄" },
  panNameMatch: { label: "PAN name match", desc: "Matches the name on your PAN card against the provided details", icon: "🪪" },
  aadhaarConsistency: { label: "Aadhaar consistency", desc: "Verifies Aadhaar-linked data matches submitted information", icon: "🔐" },
  selfieMatch: { label: "Selfie liveness", desc: "Confirms the selfie is from a live person (anti-spoofing)", icon: "📸" },
  faceMatch: { label: "Face match", desc: "Compares your selfie against the photo on your ID documents", icon: "👤" },
  itrIncomeCriteria: { label: "Income criteria", desc: "Validates your ITR reflects the minimum net-worth requirement", icon: "📊" },
};

export default async function KycPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const { result } = await searchParams;
  const session = await getSession();
  if (!session || session.role !== "INVESTOR") redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const kycCase = await prisma.kycCase.findFirst({ where: { investorId: investor.id } });
  const isFlagged = result === "flagged" || investor.status === "KYC_IN_REVIEW";

  async function handlePass() { "use server"; await simulateKyc("pass"); }
  async function handleMismatch() { "use server"; await simulateKyc("mismatch"); }

  if (isFlagged && kycCase) {
    const checks = kycCase.checks as Record<string, { pass: boolean; score?: number; detail?: string }>;
    const failed = Object.entries(checks).filter(([, ch]) => !ch.pass);

    return (
      <div>
        <h1 className="font-display text-3xl font-normal text-ink mb-2">KYC under review</h1>
        <p className="text-muted mb-6">Step 6 of 8</p>

        {/* Status banner */}
        <div className="rounded-xl border border-warning/40 bg-warning/5 px-5 py-5 mb-8">
          <div className="flex items-start gap-4">
            <div className="shrink-0 h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center text-lg">⏳</div>
            <div>
              <p className="font-semibold text-warning mb-1">Under agent review</p>
              <p className="text-sm text-ink-soft">
                {failed.length} check{failed.length !== 1 ? "s" : ""} did not meet our automated confidence threshold. A KYC agent has been assigned and will review your case within <strong>1–2 business days</strong>. You will receive an email when any action is needed.
              </p>
            </div>
          </div>
        </div>

        {/* Branch indicator */}
        <div className="rounded-xl border border-line bg-paper-2 px-5 py-4 mb-6 flex items-center gap-3 text-sm">
          <span className="text-lg">🔀</span>
          <div>
            <span className="font-medium text-ink">Demo branch taken:</span>{" "}
            <span className="text-ink-soft">FLAGGED → Agent review queue at <code className="text-xs bg-line px-1.5 py-0.5 rounded">/kyc</code></span>
          </div>
        </div>

        {/* Check results */}
        <div className="rounded-2xl border border-line bg-paper p-6 mb-6">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Automated check results</p>
          <div className="space-y-3">
            {Object.entries(checks).map(([key, check]) => {
              const info = CHECK_INFO[key];
              return (
                <div key={key} className={`flex items-center gap-4 rounded-xl px-4 py-3 ${check.pass ? "bg-success/5" : "bg-danger/5 border border-danger/20"}`}>
                  <span className="text-lg shrink-0">{info?.icon ?? "•"}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${check.pass ? "text-ink" : "text-danger"}`}>
                      {info?.label ?? key.replace(/([A-Z])/g, " $1").trim()}
                    </p>
                    {check.detail && (
                      <p className="text-xs text-muted mt-0.5">{check.detail}</p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <Badge tone={check.pass ? "success" : "danger"}>
                      {check.pass ? "Pass" : "Fail"}
                      {check.score !== undefined ? ` · ${(check.score * 100).toFixed(0)}%` : ""}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-sm text-muted">
          An agent may contact you to re-upload a document or clarify a discrepancy. Once approved, you will automatically resume at the payment step.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-ink mb-2">Identity verification</h1>
      <p className="text-muted mb-8">Step 6 of 8 — KYC checks run by our regulated identity provider.</p>

      {/* What's being checked */}
      <div className="rounded-2xl border border-line bg-paper p-6 mb-6">
        <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">What we verify</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {Object.entries(CHECK_INFO).map(([key, info]) => (
            <div key={key} className="flex items-start gap-3 rounded-xl bg-paper-2 px-4 py-3">
              <span className="text-xl shrink-0">{info.icon}</span>
              <div>
                <p className="text-sm font-medium text-ink">{info.label}</p>
                <p className="text-xs text-muted mt-0.5">{info.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Documents being used */}
      <div className="rounded-xl border border-line bg-paper-2 px-5 py-4 mb-6 text-sm">
        <p className="font-medium text-ink mb-2">Documents submitted for verification</p>
        <div className="flex flex-wrap gap-2">
          {["PAN card", "Aadhaar XML", "ITR", "Selfie"].map(doc => (
            <span key={doc} className="rounded-full bg-success/10 border border-success/20 px-3 py-1 text-xs text-success font-medium">
              ✓ {doc}
            </span>
          ))}
        </div>
      </div>

      {/* Integration card */}
      <div className="rounded-xl border border-gold/40 bg-gold/10 px-5 py-5 mb-8">
        <p className="text-xs font-semibold text-gold uppercase tracking-wide mb-2">🔌 Integration — KYC Provider (simulated)</p>
        <p className="text-sm text-ink-soft mb-3">
          In production: <strong>Signzy / HyperVerge / IDfy / Digio</strong> runs all 6 checks asynchronously. Results come back via webhook within minutes. Your documents are sent only after explicit consent is recorded.
        </p>
        <div className="border-t border-gold/20 pt-3 grid sm:grid-cols-2 gap-3 text-sm">
          <div className="flex items-start gap-2">
            <span className="text-success mt-0.5">→</span>
            <div>
              <p className="font-medium text-ink">Simulate clean pass</p>
              <p className="text-xs text-muted">All 6 checks pass at high confidence → auto-approved → payment step</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-danger mt-0.5">→</span>
            <div>
              <p className="font-medium text-ink">Simulate mismatch</p>
              <p className="text-xs text-muted">PAN name mismatch + borderline face match → routed to agent queue at /kyc</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <form action={handlePass}>
          <Button type="submit" variant="gold">✓ Simulate clean pass</Button>
        </form>
        <form action={handleMismatch}>
          <Button type="submit" variant="outline">✗ Simulate mismatch → agent queue</Button>
        </form>
      </div>

      <p className="mt-6 text-xs text-muted">
        Typical processing time in production: 2–5 minutes. You&apos;ll receive an email confirmation either way.
      </p>
    </div>
  );
}
