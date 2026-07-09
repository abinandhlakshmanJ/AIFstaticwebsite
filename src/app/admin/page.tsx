import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { formatINR } from "@/lib/money";

export default async function AdminOverviewPage() {
  const session = await requireStaff();

  const [
    totalInvestors,
    activeInvestors,
    kycPending,
    kycApproved,
    paymentsAwaitingCheque,
    openTickets,
    latestNav,
    totalUnits,
  ] = await Promise.all([
    prisma.investor.count(),
    prisma.investor.count({ where: { status: "ACTIVE" } }),
    prisma.kycCase.count({ where: { status: { in: ["AGENT_REVIEW", "FLAGGED"] } } }),
    prisma.kycCase.count({ where: { status: { in: ["AUTO_PASSED", "APPROVED"] } } }),
    prisma.payment.count({ where: { status: "CHEQUE_RECEIVED" } }),
    prisma.resolutionTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.navSnapshot.findFirst({ where: { approved: true }, orderBy: { asOfDate: "desc" } }),
    prisma.unitHolding.aggregate({ _sum: { units: true } }),
  ]);

  // AUM
  const nav = latestNav ? Number(latestNav.navPerUnit) : 0;
  const totalUnitCount = Number(totalUnits._sum.units ?? 0n);
  const aumPaise = BigInt(Math.round(totalUnitCount * nav));

  // Pipeline counts
  const pipelineStages = await Promise.all([
    prisma.investor.count({ where: { status: "DRAFT" } }),
    prisma.investor.count({ where: { status: "KYC_SUBMITTED" } }),
    prisma.investor.count({ where: { status: { in: ["KYC_IN_REVIEW", "KYC_APPROVED"] } } }),
    prisma.investor.count({ where: { status: { in: ["ONBOARDING_PAYMENT", "ONBOARDING_AGREEMENT"] } } }),
    prisma.investor.count({ where: { status: "ACTIVE" } }),
    prisma.investor.count({ where: { status: "REJECTED" } }),
  ]);
  const [draft, kycSubmitted, kycReview, payment, active, rejected] = pipelineStages;

  const recentInvestors = await prisma.investor.findMany({
    take: 15,
    orderBy: { createdAt: "desc" },
    include: { user: true, kycCase: true, commitment: true, payments: true },
  });

  // Recent audit log
  const recentAudit = await prisma.auditLog.findMany({
    take: 8,
    orderBy: { createdAt: "desc" },
    include: { actor: { select: { email: true } } },
  });

  const statusColors: Record<string, "success" | "warning" | "neutral" | "danger" | "gold"> = {
    ACTIVE: "success",
    KYC_IN_REVIEW: "warning",
    KYC_SUBMITTED: "neutral",
    KYC_APPROVED: "gold",
    ONBOARDING_PAYMENT: "warning",
    ONBOARDING_AGREEMENT: "warning",
    REJECTED: "danger",
    DRAFT: "neutral",
  };

  return (
    <div>
      <div className="mb-8">
        <p className="microlabel mb-1">Back Office</p>
        <h1 className="font-display text-3xl font-normal text-ink">Overview</h1>
        <p className="text-sm text-muted mt-1">Signed in as {session.email} ({session.role})</p>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <KpiCard label="Fund AUM" value={aumPaise > 0n ? formatINR(aumPaise) : "—"} sub={latestNav ? `${latestNav.quarter} · ₹${(nav / 100).toFixed(2)}/unit` : "No NAV"} tone="neutral" />
        <KpiCard label="Active investors" value={activeInvestors} tone="success" href="/admin/kyc" />
        <KpiCard label="KYC pending" value={kycPending} tone={kycPending > 0 ? "warning" : "neutral"} href="/kyc" />
        <KpiCard label="Cheques pending" value={paymentsAwaitingCheque} tone={paymentsAwaitingCheque > 0 ? "warning" : "neutral"} href="/admin/payments" />
      </div>

      {/* Pipeline funnel */}
      <div className="rounded-2xl border border-line bg-paper p-6 mb-8">
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-5">Investor pipeline</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[
            { label: "Draft", count: draft, color: "text-muted" },
            { label: "KYC submitted", count: kycSubmitted, color: "text-ink" },
            { label: "KYC review", count: kycReview, color: "text-warning" },
            { label: "Payment", count: payment, color: "text-warning" },
            { label: "Active", count: active, color: "text-success" },
            { label: "Rejected", count: rejected, color: "text-danger" },
          ].map((stage) => (
            <div key={stage.label} className="text-center">
              <p className={`text-3xl font-semibold ${stage.color} mb-1`}>{stage.count}</p>
              <p className="text-xs text-muted">{stage.label}</p>
              <div className="mt-2 h-1 rounded-full bg-line overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    stage.color === "text-success" ? "bg-success" :
                    stage.color === "text-warning" ? "bg-warning" :
                    stage.color === "text-danger" ? "bg-danger" :
                    "bg-ink/20"
                  }`}
                  style={{ width: totalInvestors > 0 ? `${(stage.count / totalInvestors) * 100}%` : "0%" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions + recent activity side by side */}
      <div className="grid sm:grid-cols-3 gap-6 mb-8">
        <div className="sm:col-span-2 space-y-3">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wide">Quick actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <QuickLink href="/kyc" icon="🔍" title="KYC Queue" desc={`${kycPending} case${kycPending !== 1 ? "s" : ""} to review`} urgent={kycPending > 0} />
            <QuickLink href="/admin/payments" icon="🏦" title="Payments" desc={`${paymentsAwaitingCheque} cheque${paymentsAwaitingCheque !== 1 ? "s" : ""} pending`} urgent={paymentsAwaitingCheque > 0} />
            <QuickLink href="/admin/allocation" icon="📊" title="Unit Allocation" desc="Allot units to investors" />
            <QuickLink href="/admin/valuation" icon="📈" title="Valuation" desc="Enter/approve NAV" />
            <QuickLink href="/admin/tickets" icon="💬" title="Tickets" desc={`${openTickets} open`} urgent={openTickets > 0} />
          </div>
        </div>

        {/* Recent activity */}
        <div>
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Recent activity</h2>
          <div className="rounded-2xl border border-line bg-paper overflow-hidden">
            {recentAudit.length === 0 ? (
              <p className="text-xs text-muted p-4">No activity yet.</p>
            ) : (
              <div className="divide-y divide-line">
                {recentAudit.map(log => (
                  <div key={log.id} className="px-4 py-3">
                    <p className="text-xs font-medium text-ink leading-tight">
                      {log.action.replace(/\./g, " › ")}
                    </p>
                    <p className="text-[10px] text-muted mt-0.5">
                      {log.actor?.email?.split("@")[0] ?? "system"} · {log.createdAt.toLocaleDateString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Investor table */}
      <div className="rounded-2xl border border-line bg-paper overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">All investors</h2>
          <p className="text-xs text-muted">{totalInvestors} total</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2">
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Status</Th>
                <Th>Commitment</Th>
                <Th>KYC</Th>
                <Th>Fee paid</Th>
                <Th>Joined</Th>
              </tr>
            </thead>
            <tbody>
              {recentInvestors.map(inv => {
                const feePaid = inv.payments.some(p => p.status === "SUCCESS" || p.status === "CHEQUE_CLEARED");
                return (
                  <tr key={inv.id} className="border-b border-line/50 hover:bg-paper-2/50 transition-colors">
                    <td className="px-5 py-3 font-medium text-ink">
                      <Link href={`/admin/investors/${inv.id}`} className="hover:text-gold transition-colors">
                        {inv.fullName}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-muted text-xs">{inv.email}</td>
                    <td className="px-5 py-3">
                      <Badge tone={statusColors[inv.status] ?? "neutral"}>
                        {inv.status.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-muted text-xs">
                      {inv.commitment ? formatINR(inv.commitment.amountPaise) : "—"}
                    </td>
                    <td className="px-5 py-3">
                      {inv.kycCase ? (
                        <Link href={`/admin/kyc/${inv.kycCase.id}`} className="text-xs text-gold hover:underline">
                          {inv.kycCase.status.replace(/_/g, " ")}
                        </Link>
                      ) : (
                        <span className="text-muted text-xs">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium ${feePaid ? "text-success" : "text-muted"}`}>
                        {feePaid ? "✓ Paid" : "Pending"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted text-xs">{inv.createdAt.toLocaleDateString("en-IN")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, tone, href }: {
  label: string; value: string | number; sub?: string;
  tone?: "success" | "warning" | "neutral"; href?: string;
}) {
  const content = (
    <div className="rounded-2xl border border-line bg-paper p-5">
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className={`text-2xl font-semibold ${tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-ink"}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-muted mt-0.5">{sub}</p>}
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

function QuickLink({ href, icon, title, desc, urgent }: {
  href: string; icon: string; title: string; desc: string; urgent?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-2xl border bg-paper p-4 hover:shadow-sm transition-all block ${
        urgent ? "border-warning/40 bg-warning/5" : "border-line hover:border-gold/50"
      }`}
    >
      <span className="text-xl mb-2 block">{icon}</span>
      <p className={`font-semibold text-sm mb-0.5 ${urgent ? "text-warning" : "text-ink"}`}>{title}</p>
      <p className="text-xs text-muted">{desc}</p>
    </Link>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-5 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide">{children}</th>;
}
