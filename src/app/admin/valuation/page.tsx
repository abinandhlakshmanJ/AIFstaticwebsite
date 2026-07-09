import { requireStaff } from "@/lib/rbac";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { Badge } from "@/components/ui/primitives";
import { enterValuation, approveValuation, approveNavSnapshot } from "./actions";

export default async function ValuationPage({
  searchParams,
}: {
  searchParams: Promise<{ entered?: string; approved?: string; nav_approved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const session = await requireStaff();
  const isAdmin = session.role === "ADMIN";

  const companies = await prisma.portfolioCompany.findMany({
    include: {
      valuations: { orderBy: { asOfDate: "desc" }, take: 4 },
    },
    orderBy: { sortOrder: "asc" },
  });

  const navSnapshots = await prisma.navSnapshot.findMany({
    orderBy: { asOfDate: "desc" },
    take: 8,
  });

  const currentQuarter = (() => {
    const d = new Date();
    const q = Math.floor(d.getMonth() / 3) + 1;
    return `${d.getFullYear()}-Q${q}`;
  })();

  // Current approved price per company
  const currentPrices = companies.map(c => {
    const latest = c.valuations.find(v => v.approved);
    return { company: c, valuation: latest ?? null };
  });

  // Latest approved NAV
  const latestNav = await prisma.navSnapshot.findFirst({ where: { approved: true }, orderBy: { asOfDate: "desc" } });

  return (
    <div>
      <div className="mb-6">
        <p className="microlabel mb-1">Prices & Valuation</p>
        <h1 className="font-display text-3xl font-normal text-ink">Prices &amp; Valuation</h1>
        <p className="text-sm text-muted mt-1">Updating and approving a valuation here recalculates the NAV and reflects instantly across all investor dashboards.</p>
      </div>

      {/* Current prices — global view */}
      <div className="rounded-2xl border border-gold/30 bg-gold/5 p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-semibold text-gold uppercase tracking-wide">Current prices (live — affects all clients)</p>
          {latestNav && (
            <div className="text-right text-xs text-muted">
              <p>Fund NAV: <span className="text-ink font-semibold">₹{(Number(latestNav.navPerUnit) / 100).toFixed(4)}/unit</span></p>
              <p>{latestNav.quarter} · Approved</p>
            </div>
          )}
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {currentPrices.map(({ company, valuation }) => (
            <div key={company.id} className="rounded-xl border border-line bg-paper px-4 py-3">
              <p className="text-sm font-medium text-ink">{company.name}</p>
              <p className="text-xs text-muted mb-2">{company.sector ?? "—"}</p>
              {valuation ? (
                <>
                  <p className="text-lg font-semibold text-ink">
                    ₹{(Number(valuation.valuePaise) / 1_00_00_00_000).toFixed(2)} cr
                  </p>
                  <p className="text-[10px] text-muted">{valuation.quarter} · {valuation.asOfDate.toLocaleDateString("en-IN")}</p>
                </>
              ) : (
                <p className="text-sm text-muted">No valuation yet</p>
              )}
            </div>
          ))}
          {currentPrices.length === 0 && (
            <p className="text-sm text-muted col-span-3">No portfolio companies seeded yet.</p>
          )}
        </div>
      </div>

      {params.entered && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Valuation saved. Awaiting approval by Admin.
        </div>
      )}
      {params.approved && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          Valuation approved. NAV snapshot recomputed (pending NAV approval).
        </div>
      )}
      {params.nav_approved && (
        <div className="mb-4 rounded-xl border border-success/40 bg-success/5 px-4 py-3 text-sm text-success">
          NAV snapshot approved. Investor dashboards now reflect the new NAV.
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Enter valuation */}
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="text-sm font-semibold text-ink mb-4">Enter instrument valuation</h2>
          <form action={enterValuation} className="space-y-4">
            <div>
              <label className="block text-xs text-muted mb-1 uppercase tracking-wide">Company</label>
              <select
                name="companyId"
                required
                className="w-full rounded-xl border border-line bg-paper-2 px-4 py-2.5 text-sm text-ink focus:border-gold focus:outline-none"
              >
                <option value="">Select company…</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.sector})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-muted mb-1 uppercase tracking-wide">Value (₹ crore)</label>
                <input
                  type="number"
                  name="valueCrore"
                  required
                  step="0.01"
                  min="0"
                  placeholder="e.g. 85.5"
                  className="w-full rounded-xl border border-line bg-paper-2 px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1 uppercase tracking-wide">As-of date</label>
                <input
                  type="date"
                  name="asOfDate"
                  required
                  defaultValue={new Date().toISOString().split("T")[0]}
                  className="w-full rounded-xl border border-line bg-paper-2 px-4 py-2.5 text-sm text-ink focus:border-gold focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-muted mb-1 uppercase tracking-wide">Source / basis</label>
              <input
                type="text"
                name="source"
                placeholder="e.g. board_valuation, audited_accounts"
                className="w-full rounded-xl border border-line bg-paper-2 px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-ink-soft transition-colors"
            >
              Save valuation (maker)
            </button>
          </form>
        </div>

        {/* NAV snapshots */}
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="text-sm font-semibold text-ink mb-4">NAV snapshots (checker)</h2>
          {navSnapshots.length === 0 ? (
            <p className="text-sm text-muted">No NAV snapshots yet.</p>
          ) : (
            <div className="space-y-3">
              {navSnapshots.map(nav => (
                <div key={nav.id} className="flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-ink">{nav.quarter}</p>
                    <p className="text-xs text-muted">
                      ₹{(Number(nav.navPerUnit) / 100).toFixed(4)}/unit ·{" "}
                      {nav.asOfDate.toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={nav.approved ? "success" : "warning"}>
                      {nav.approved ? "Approved" : "Pending"}
                    </Badge>
                    {!nav.approved && isAdmin && (
                      <form action={approveNavSnapshot}>
                        <input type="hidden" name="navId" value={nav.id} />
                        <button
                          type="submit"
                          className="rounded-full bg-success px-3 py-1 text-xs font-medium text-paper hover:opacity-90"
                        >
                          Approve NAV
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Per-company valuation table */}
      <div className="rounded-2xl border border-line bg-paper overflow-hidden">
        <div className="px-6 py-4 border-b border-line">
          <h2 className="text-sm font-semibold text-ink">Instrument valuations</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2">
                <Th>Company</Th>
                <Th>Quarter</Th>
                <Th>Value (₹ cr)</Th>
                <Th>Source</Th>
                <Th>Status</Th>
                {isAdmin && <Th>Action</Th>}
              </tr>
            </thead>
            <tbody>
              {companies.flatMap(c =>
                c.valuations.map(v => (
                  <tr key={v.id} className="border-b border-line/50 hover:bg-paper-2/50">
                    <td className="px-5 py-3 font-medium text-ink">{c.name}</td>
                    <td className="px-5 py-3 text-muted">{v.quarter}</td>
                    <td className="px-5 py-3 font-semibold text-ink">
                      ₹{(Number(v.valuePaise) / 1_00_00_00_000).toFixed(2)} cr
                    </td>
                    <td className="px-5 py-3 text-muted">{v.source ?? "—"}</td>
                    <td className="px-5 py-3">
                      <Badge tone={v.approved ? "success" : "warning"}>
                        {v.approved ? "Approved" : "Pending approval"}
                      </Badge>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3">
                        {!v.approved && (
                          <form action={approveValuation}>
                            <input type="hidden" name="valuationId" value={v.id} />
                            <button
                              type="submit"
                              className="text-xs font-medium text-success hover:underline"
                            >
                              Approve
                            </button>
                          </form>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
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
