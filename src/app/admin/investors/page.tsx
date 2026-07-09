import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { formatINR } from "@/lib/money";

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

export default async function InvestorsPage() {
  await requireStaff();

  const investors = await prisma.investor.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      kycCase: true,
      commitment: true,
      payments: true,
      unitHolding: true,
      recommendations: true,
    },
  });

  const latestNav = await prisma.navSnapshot.findFirst({ where: { approved: true }, orderBy: { asOfDate: "desc" } });
  const navPerUnit = latestNav ? Number(latestNav.navPerUnit) : 0;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="microlabel mb-1">Back Office</p>
          <h1 className="font-display text-3xl font-normal text-ink">Investors</h1>
          <p className="text-sm text-muted mt-1">{investors.length} total — click a name to open the full profile</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-paper overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2">
                <Th>Name</Th>
                <Th>Status</Th>
                <Th>Category</Th>
                <Th>Commitment</Th>
                <Th>Units</Th>
                <Th>Current value</Th>
                <Th>Portfolio</Th>
                <Th>KYC</Th>
                <Th>Joined</Th>
              </tr>
            </thead>
            <tbody>
              {investors.map(inv => {
                const feePaid = inv.payments.some(p => p.status === "SUCCESS" || p.status === "CHEQUE_CLEARED");
                const units = inv.unitHolding ? Number(inv.unitHolding.units) : 0;
                const currentValue = units * navPerUnit;
                return (
                  <tr key={inv.id} className="border-b border-line/50 hover:bg-paper-2/50 transition-colors">
                    <td className="px-5 py-3">
                      <Link href={`/admin/investors/${inv.id}`} className="font-medium text-ink hover:text-gold transition-colors">
                        {inv.fullName}
                      </Link>
                      <p className="text-[10px] text-muted mt-0.5">{inv.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={STATUS_TONE[inv.status] ?? "neutral"}>
                        {inv.status.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-muted text-xs">{inv.investorCategory ?? "—"}</td>
                    <td className="px-5 py-3 text-muted text-xs">
                      {inv.commitment ? formatINR(inv.commitment.amountPaise) : "—"}
                    </td>
                    <td className="px-5 py-3 text-muted text-xs">
                      {units > 0 ? units.toLocaleString("en-IN") : "—"}
                    </td>
                    <td className="px-5 py-3 text-xs font-medium">
                      {currentValue > 0 ? (
                        <span className="text-gold">{formatINR(BigInt(Math.round(currentValue)))}</span>
                      ) : "—"}
                    </td>
                    <td className="px-5 py-3 text-muted text-xs">
                      {inv.recommendations.length > 0 ? `${inv.recommendations.length} companies` : "—"}
                    </td>
                    <td className="px-5 py-3">
                      {inv.kycCase ? (
                        <span className="text-xs text-muted">{inv.kycCase.status.replace(/_/g, " ")}</span>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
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

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-5 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wide">{children}</th>;
}
