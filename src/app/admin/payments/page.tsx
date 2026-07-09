import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import { Badge } from "@/components/ui/primitives";
import { formatINR } from "@/lib/money";
import { confirmCheque } from "./actions";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ confirmed?: string }>;
}) {
  const { confirmed } = await searchParams;
  const session = await requireStaff();

  const payments = await prisma.payment.findMany({
    include: { investor: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const chequesPending = payments.filter(p => p.status === "CHEQUE_RECEIVED");

  const statusColors: Record<string, "success" | "warning" | "danger" | "neutral"> = {
    SUCCESS: "success",
    CHEQUE_CLEARED: "success",
    PENDING: "neutral",
    FAILED: "danger",
    CHEQUE_RECEIVED: "warning",
    REFUNDED: "danger",
  };

  const canConfirmCheque = session.role === "FINANCE" || session.role === "ADMIN";

  return (
    <div>
      <div className="mb-6">
        <p className="microlabel mb-1">Finance</p>
        <h1 className="font-display text-3xl font-normal text-ink">Payments</h1>
      </div>

      {confirmed && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Cheque marked as cleared.
        </div>
      )}

      {/* Cheque exceptions needing action */}
      {chequesPending.length > 0 && (
        <div className="mb-8 rounded-2xl border border-warning/30 bg-warning/5 p-5">
          <h2 className="text-sm font-semibold text-warning mb-4">
            🔀 Cheque exception — {chequesPending.length} awaiting clearance
          </h2>
          <div className="space-y-3">
            {chequesPending.map(p => (
              <div key={p.id} className="rounded-xl border border-line bg-paper p-4 flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-medium text-ink text-sm">{p.investor.fullName}</p>
                  <p className="text-xs text-muted">{p.investor.email} · {formatINR(p.amountPaise)} · {p.createdAt.toLocaleDateString("en-IN")}</p>
                </div>
                {canConfirmCheque ? (
                  <form action={confirmCheque} className="flex gap-2 items-center">
                    <input type="hidden" name="paymentId" value={p.id} />
                    <input
                      type="text"
                      name="notes"
                      placeholder="Clearance notes"
                      className="rounded-lg border border-line bg-paper-2 px-3 py-1.5 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-success px-4 py-1.5 text-xs font-medium text-paper hover:opacity-90"
                    >
                      Mark cleared
                    </button>
                  </form>
                ) : (
                  <Badge tone="warning">Awaiting Finance</Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All payments table */}
      <div className="rounded-2xl border border-line bg-paper overflow-hidden">
        <div className="px-6 py-4 border-b border-line">
          <h2 className="text-sm font-semibold text-ink">All payments ({payments.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2">
                <Th>Investor</Th>
                <Th>Amount</Th>
                <Th>Mode</Th>
                <Th>Status</Th>
                <Th>Date</Th>
                <Th>Ref</Th>
              </tr>
            </thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id} className="border-b border-line/50 hover:bg-paper-2/50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink">{p.investor.fullName}</p>
                    <p className="text-xs text-muted">{p.investor.email}</p>
                  </td>
                  <td className="px-5 py-3 font-semibold text-ink">{formatINR(p.amountPaise)}</td>
                  <td className="px-5 py-3 text-muted">{p.mode.replace(/_/g, " ")}</td>
                  <td className="px-5 py-3">
                    <Badge tone={statusColors[p.status] ?? "neutral"}>{p.status.replace(/_/g, " ")}</Badge>
                  </td>
                  <td className="px-5 py-3 text-muted">{p.createdAt.toLocaleDateString("en-IN")}</td>
                  <td className="px-5 py-3 text-muted font-mono text-xs">{p.gatewayRef ?? "—"}</td>
                </tr>
              ))}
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
