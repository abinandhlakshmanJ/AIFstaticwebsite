import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { formatINR } from "@/lib/money";
import { addRecommendation, deleteRecommendation, updateInvestorProfile, updateUnitHolding } from "./actions";

const STATUS_TONE: Record<string, "success" | "warning" | "neutral" | "danger" | "gold"> = {
  ACTIVE: "success",
  KYC_IN_REVIEW: "warning",
  KYC_SUBMITTED: "neutral",
  KYC_APPROVED: "gold",
  ONBOARDING_PAYMENT: "warning",
  ONBOARDING_AGREEMENT: "warning",
  REJECTED: "danger",
  DRAFT: "neutral",
};

export default async function InvestorProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string; tab?: string }>;
}) {
  await requireStaff();
  const { id } = await params;
  const { updated, tab = "portfolio" } = await searchParams;

  const investor = await prisma.investor.findUnique({
    where: { id },
    include: {
      user: true,
      kycCase: true,
      commitment: true,
      payments: { orderBy: { createdAt: "desc" } },
      agreement: true,
      unitHolding: true,
      bankAccount: true,
      documents: true,
      recommendations: {
        include: { company: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!investor) notFound();

  const companies = await prisma.portfolioCompany.findMany({ orderBy: { sortOrder: "asc" } });
  const latestNav = await prisma.navSnapshot.findFirst({ where: { approved: true }, orderBy: { asOfDate: "desc" } });

  const navPerUnit = latestNav ? Number(latestNav.navPerUnit) : 0;
  const units = investor.unitHolding ? Number(investor.unitHolding.units) : 0;
  const currentValue = units * navPerUnit;

  const feePaid = investor.payments.some(p => p.status === "SUCCESS" || p.status === "CHEQUE_CLEARED");
  const chequeReceived = investor.payments.some(p => p.status === "CHEQUE_RECEIVED");

  return (
    <div className="flex gap-6 min-h-full">
      {/* ── Left sidebar: client details ── */}
      <aside className="w-64 shrink-0 space-y-4">
        {/* Identity card */}
        <div className="rounded-2xl border border-line bg-paper p-5">
          <div className="mb-4">
            <div className="h-12 w-12 rounded-full bg-gold/15 flex items-center justify-center text-gold font-display text-xl mb-3">
              {investor.fullName.charAt(0)}
            </div>
            <p className="font-semibold text-ink text-sm">{investor.fullName}</p>
            <p className="text-xs text-muted mt-0.5">{investor.email}</p>
          </div>

          <div className="mb-3">
            <Badge tone={STATUS_TONE[investor.status] ?? "neutral"}>
              {investor.status.replace(/_/g, " ")}
            </Badge>
          </div>

          <div className="space-y-2 text-xs">
            <DetailRow label="Phone" value={investor.phone} />
            <DetailRow label="Joined" value={investor.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} />
            <DetailRow label="PAN" value={investor.pan ?? "—"} mono />
            <DetailRow label="Aadhaar" value={investor.aadhaarLast4 ? `XXXX XXXX ${investor.aadhaarLast4}` : "—"} mono />
            <DetailRow label="KYC" value={investor.kycCase?.status.replace(/_/g, " ") ?? "Not submitted"} />
          </div>
        </div>

        {/* Classification */}
        <div className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Classification</p>
          <div className="space-y-2 text-xs">
            <DetailRow label="Category" value={investor.investorCategory ?? "—"} />
            <DetailRow label="ITR band" value={investor.itrIncomeBand ?? "—"} />
            <DetailRow label="Risk profile" value={investor.riskProfile ?? "—"} />
          </div>

          <form action={updateInvestorProfile} className="mt-4 space-y-2">
            <input type="hidden" name="investorId" value={investor.id} />
            <div>
              <label className="block text-[10px] text-muted uppercase tracking-wide mb-1">Category</label>
              <select name="investorCategory" defaultValue={investor.investorCategory ?? ""}
                className="w-full rounded-lg border border-line bg-paper-2 px-2.5 py-1.5 text-xs text-ink focus:border-gold focus:outline-none">
                <option value="">—</option>
                <option value="Accredited - Individual">Accredited — Individual</option>
                <option value="Accredited - HNI">Accredited — HNI</option>
                <option value="Accredited - Family Office">Accredited — Family Office</option>
                <option value="Corporate">Corporate</option>
                <option value="NRI">NRI</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-muted uppercase tracking-wide mb-1">ITR income band</label>
              <select name="itrIncomeBand" defaultValue={investor.itrIncomeBand ?? ""}
                className="w-full rounded-lg border border-line bg-paper-2 px-2.5 py-1.5 text-xs text-ink focus:border-gold focus:outline-none">
                <option value="">—</option>
                <option value="25L-50L">₹25L – ₹50L</option>
                <option value="50L-1Cr">₹50L – ₹1Cr</option>
                <option value="1Cr-5Cr">₹1Cr – ₹5Cr</option>
                <option value="5Cr+">₹5Cr+</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-muted uppercase tracking-wide mb-1">Risk profile</label>
              <select name="riskProfile" defaultValue={investor.riskProfile ?? ""}
                className="w-full rounded-lg border border-line bg-paper-2 px-2.5 py-1.5 text-xs text-ink focus:border-gold focus:outline-none">
                <option value="">—</option>
                <option value="Conservative">Conservative</option>
                <option value="Moderate">Moderate</option>
                <option value="Aggressive">Aggressive</option>
              </select>
            </div>
            <button type="submit" className="w-full rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-paper hover:bg-ink-soft transition-colors">
              Save classification
            </button>
          </form>
        </div>

        {/* Financial summary */}
        <div className="rounded-2xl border border-line bg-paper p-5 space-y-2">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Financials</p>
          <DetailRow label="Commitment" value={investor.commitment ? formatINR(investor.commitment.amountPaise) : "—"} />
          <DetailRow label="Onboarding fee" value={feePaid ? "Paid ✓" : chequeReceived ? "Cheque received" : "Pending"} />
          <DetailRow label="Agreement" value={investor.agreement?.signStatus === "signed" ? "Signed ✓" : "Not signed"} />
          <DetailRow label="Units held" value={units > 0 ? `${units.toLocaleString("en-IN")} units` : "—"} />
          <DetailRow label="Current value" value={currentValue > 0 ? formatINR(BigInt(Math.round(currentValue))) : "—"} />
          {latestNav && <DetailRow label="NAV/unit" value={`₹${(navPerUnit / 100).toFixed(2)}`} />}
        </div>

        <Link href="/admin" className="block text-xs text-muted hover:text-ink transition-colors">
          ← All investors
        </Link>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 min-w-0 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="microlabel mb-1">Investor profile</p>
            <h1 className="font-display text-2xl font-normal text-ink">{investor.fullName}</h1>
          </div>
          {updated && (
            <div className="rounded-full bg-success/10 border border-success/20 px-4 py-2 text-xs text-success font-medium">
              ✓ Saved
            </div>
          )}
        </div>

        {/* ── Portfolio / Recommendations ── */}
        <section className="rounded-2xl border border-line bg-paper overflow-hidden">
          <div className="px-6 py-4 border-b border-line flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Portfolio allocation</h2>
              <p className="text-xs text-muted mt-0.5">Shortlisted companies for this investor</p>
            </div>
          </div>

          {investor.recommendations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-paper-2">
                    <Th>Company</Th>
                    <Th>Sector</Th>
                    <Th>Split %</Th>
                    <Th>Tenure</Th>
                    <Th>Expected return</Th>
                    <Th>Rationale</Th>
                    <Th></Th>
                  </tr>
                </thead>
                <tbody>
                  {investor.recommendations.map(rec => (
                    <tr key={rec.id} className="border-b border-line/50 hover:bg-paper-2/40">
                      <td className="px-5 py-3 font-medium text-ink">{rec.company?.name ?? "—"}</td>
                      <td className="px-5 py-3 text-muted text-xs">{rec.company?.sector ?? "—"}</td>
                      <td className="px-5 py-3 text-ink">
                        {rec.splitPercent ? `${Number(rec.splitPercent).toFixed(1)}%` : "—"}
                      </td>
                      <td className="px-5 py-3 text-muted text-xs">
                        {rec.tenureMonths ? `${rec.tenureMonths} mo` : "—"}
                      </td>
                      <td className="px-5 py-3">
                        {rec.expectedReturnPct ? (
                          <span className="text-success font-medium">{Number(rec.expectedReturnPct).toFixed(1)}%</span>
                        ) : "—"}
                      </td>
                      <td className="px-5 py-3 text-muted text-xs max-w-[180px] truncate">{rec.rationale ?? "—"}</td>
                      <td className="px-5 py-3">
                        <form action={deleteRecommendation}>
                          <input type="hidden" name="recId" value={rec.id} />
                          <input type="hidden" name="investorId" value={investor.id} />
                          <button type="submit" className="text-xs text-danger hover:underline">Remove</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-8 text-center text-sm text-muted">
              No portfolio allocations yet. Add a company below.
            </div>
          )}

          {/* Add recommendation form */}
          <div className="border-t border-line bg-paper-2 px-6 py-5">
            <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Add allocation</p>
            <form action={addRecommendation}>
              <input type="hidden" name="investorId" value={investor.id} />
              <div className="grid sm:grid-cols-3 gap-3 mb-3">
                <div>
                  <label className="block text-xs text-muted mb-1">Company</label>
                  <select name="companyId" required
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink focus:border-gold focus:outline-none">
                    <option value="">Select company…</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">Split %</label>
                  <input type="number" name="splitPercent" min="0" max="100" step="0.1" placeholder="e.g. 30"
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">Tenure (months)</label>
                  <input type="number" name="tenureMonths" min="1" placeholder="e.g. 36"
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">Expected return %</label>
                  <input type="number" name="expectedReturnPct" min="0" step="0.1" placeholder="e.g. 18.5"
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-muted mb-1">Rationale</label>
                  <input type="text" name="rationale" placeholder="Brief rationale for this allocation"
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                </div>
              </div>
              <button type="submit"
                className="rounded-full bg-gold px-4 py-2 text-xs font-semibold text-paper hover:bg-gold/90 transition-colors">
                + Add to portfolio
              </button>
            </form>
          </div>
        </section>

        {/* ── Unit holding ── */}
        <section className="rounded-2xl border border-line bg-paper overflow-hidden">
          <div className="px-6 py-4 border-b border-line">
            <h2 className="text-sm font-semibold text-ink">Unit holding</h2>
            <p className="text-xs text-muted mt-0.5">Units allotted to this investor. Edit to allot or adjust.</p>
          </div>
          <div className="px-6 py-5">
            {investor.unitHolding && Number(investor.unitHolding.units) > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5 text-sm">
                <div>
                  <p className="text-xs text-muted mb-1">Units held</p>
                  <p className="text-xl font-semibold text-ink">{Number(investor.unitHolding.units).toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-xs text-muted mb-1">NAV at allotment</p>
                  <p className="text-xl font-semibold text-ink">₹{(Number(investor.unitHolding.navAtAllotment) / 100).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted mb-1">Current value</p>
                  <p className="text-xl font-semibold text-gold">
                    {currentValue > 0 ? formatINR(BigInt(Math.round(currentValue))) : "—"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted mb-4">No units allotted yet.</p>
            )}

            <form action={updateUnitHolding} className="flex items-end gap-3">
              <input type="hidden" name="investorId" value={investor.id} />
              <div>
                <label className="block text-xs text-muted mb-1">Units</label>
                <input type="number" name="units" min="0" step="0.0001"
                  defaultValue={investor.unitHolding ? Number(investor.unitHolding.units) : ""}
                  placeholder="e.g. 10000"
                  className="rounded-xl border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none w-36" />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">NAV at allotment (paise/unit)</label>
                <input type="number" name="navAtAllotment" min="0" step="1"
                  defaultValue={investor.unitHolding ? Number(investor.unitHolding.navAtAllotment) : ""}
                  placeholder="e.g. 10000"
                  className="rounded-xl border border-line bg-paper-2 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none w-40" />
              </div>
              <button type="submit"
                className="rounded-full bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-ink-soft transition-colors whitespace-nowrap">
                Save units
              </button>
            </form>
          </div>
        </section>

        {/* ── Payments ── */}
        {investor.payments.length > 0 && (
          <section className="rounded-2xl border border-line bg-paper overflow-hidden">
            <div className="px-6 py-4 border-b border-line">
              <h2 className="text-sm font-semibold text-ink">Payment history</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-paper-2">
                    <Th>Purpose</Th>
                    <Th>Amount</Th>
                    <Th>Mode</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                    <Th>Reference</Th>
                  </tr>
                </thead>
                <tbody>
                  {investor.payments.map(p => (
                    <tr key={p.id} className="border-b border-line/50 hover:bg-paper-2/40">
                      <td className="px-5 py-3 text-ink">{p.purpose.replace(/_/g, " ")}</td>
                      <td className="px-5 py-3 font-medium text-ink">{formatINR(p.amountPaise)}</td>
                      <td className="px-5 py-3 text-muted text-xs">{p.mode}</td>
                      <td className="px-5 py-3">
                        <Badge tone={p.status === "SUCCESS" || p.status === "CHEQUE_CLEARED" ? "success" : p.status === "FAILED" ? "danger" : "warning"}>
                          {p.status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-muted text-xs">{p.createdAt.toLocaleDateString("en-IN")}</td>
                      <td className="px-5 py-3 text-muted text-xs font-mono">{p.gatewayRef ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ── Documents ── */}
        {investor.documents.length > 0 && (
          <section className="rounded-2xl border border-line bg-paper overflow-hidden">
            <div className="px-6 py-4 border-b border-line">
              <h2 className="text-sm font-semibold text-ink">Documents submitted</h2>
            </div>
            <div className="px-6 py-4 flex flex-wrap gap-2">
              {investor.documents.map(doc => (
                <span key={doc.id} className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 border border-line px-3 py-1.5 text-xs text-ink">
                  <span className={`h-1.5 w-1.5 rounded-full ${doc.verified ? "bg-success" : "bg-muted"}`} />
                  {doc.type.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-muted shrink-0">{label}</span>
      <span className={`text-ink text-right ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return <th className="px-5 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide">{children}</th>;
}
