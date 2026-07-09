import { requireStaff } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import { Badge } from "@/components/ui/primitives";
import { formatINR } from "@/lib/money";
import { allocateUnits } from "./actions";

export default async function AllocationPage({
  searchParams,
}: {
  searchParams: Promise<{ allotted?: string; error?: string }>;
}) {
  const { allotted, error } = await searchParams;
  await requireStaff();

  const navSnapshot = await prisma.navSnapshot.findFirst({
    where: { approved: true },
    orderBy: { asOfDate: "desc" },
  });

  // Investors who are ACTIVE but may not have units yet
  const investors = await prisma.investor.findMany({
    where: { status: "ACTIVE" },
    include: {
      unitHolding: true,
      commitment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const nav = navSnapshot ? Number(navSnapshot.navPerUnit) : 0;

  return (
    <div>
      <div className="mb-6">
        <p className="microlabel mb-1">Operations</p>
        <h1 className="font-display text-3xl font-normal text-ink">Unit Allocation</h1>
        <p className="text-sm text-muted mt-1">
          Current NAV: {nav > 0 ? `₹${(nav / 100).toFixed(2)} / unit` : "No approved NAV"} · {navSnapshot?.quarter}
        </p>
      </div>

      {allotted && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Units allotted successfully.
        </div>
      )}
      {error === "no_nav" && (
        <div className="mb-4 rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger">
          No approved NAV found. Please approve a valuation first.
        </div>
      )}

      {investors.length === 0 ? (
        <div className="rounded-2xl border border-line bg-paper p-8 text-center text-muted text-sm">
          No active investors yet.
        </div>
      ) : (
        <div className="space-y-4">
          {investors.map(inv => {
            const currentUnits = inv.unitHolding ? Number(inv.unitHolding.units) : 0;
            const valuePaise = BigInt(Math.round(currentUnits * nav));
            const commitment = inv.commitment;
            // Suggested units = commitment / current NAV
            const suggestedUnits = commitment && nav > 0
              ? Math.round(Number(commitment.amountPaise) / nav)
              : 0;

            return (
              <div key={inv.id} className="rounded-2xl border border-line bg-paper p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                  <div>
                    <p className="font-semibold text-ink">{inv.fullName}</p>
                    <p className="text-xs text-muted">{inv.email}</p>
                  </div>
                  <Badge tone={currentUnits > 0 ? "success" : "warning"}>
                    {currentUnits > 0 ? `${currentUnits.toLocaleString("en-IN")} units allotted` : "No units yet"}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm mb-4">
                  <Stat label="Commitment" value={commitment ? formatINR(commitment.amountPaise) : "—"} />
                  <Stat label="Current units" value={currentUnits > 0 ? currentUnits.toLocaleString("en-IN") : "—"} />
                  <Stat label="Valuation" value={currentUnits > 0 ? formatINR(valuePaise) : "—"} />
                </div>

                <form action={allocateUnits} className="flex items-end gap-3 flex-wrap">
                  <input type="hidden" name="investorId" value={inv.id} />
                  <div>
                    <label className="block text-xs text-muted mb-1">Units to allot</label>
                    <input
                      type="number"
                      name="units"
                      required
                      min={1}
                      defaultValue={suggestedUnits > 0 && currentUnits === 0 ? suggestedUnits : ""}
                      placeholder={suggestedUnits > 0 ? `Suggested: ${suggestedUnits.toLocaleString("en-IN")}` : "Enter units"}
                      className="rounded-xl border border-line bg-paper-2 px-4 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none w-52"
                    />
                    {suggestedUnits > 0 && nav > 0 && (
                      <p className="text-xs text-muted mt-1">
                        Suggested = commitment ÷ NAV (₹{(nav/100).toFixed(2)})
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper hover:bg-ink-soft transition-colors"
                  >
                    Allot units
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted mb-0.5">{label}</p>
      <p className="font-semibold text-ink text-sm">{value}</p>
    </div>
  );
}
