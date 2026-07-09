import { redirect } from "next/navigation";
import { requireInvestor } from "@/lib/rbac";
import { prisma } from "@/lib/db/client";
import { formatINR } from "@/lib/money";
import { Badge } from "@/components/ui/primitives";
import { raiseTicket, addTicketReply } from "./actions";
import Link from "next/link";

type Tab = "overview" | "portfolio" | "documents" | "support";

export default async function ClientPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; raised?: string }>;
}) {
  const params = await searchParams;
  const activeTab: Tab = (params.tab as Tab) ?? "overview";
  const session = await requireInvestor();

  const investor = await prisma.investor.findFirst({
    where: { userId: session.userId },
    include: {
      unitHolding: true,
      commitment: true,
      payments: { orderBy: { createdAt: "desc" } },
      agreement: true,
      documents: { orderBy: { uploadedAt: "desc" } },
      recommendations: {
        include: {
          company: {
            include: {
              valuations: { where: { approved: true }, orderBy: { asOfDate: "desc" }, take: 1 },
            },
          },
        },
        orderBy: { splitPercent: "desc" },
      },
      tickets: {
        include: { messages: { orderBy: { createdAt: "asc" } } },
        orderBy: { createdAt: "desc" },
      },
      kycCase: true,
    },
  });

  if (!investor) redirect("/onboarding/apply");

  // NAV history for performance section
  const navHistory = await prisma.navSnapshot.findMany({
    where: { approved: true },
    orderBy: { asOfDate: "desc" },
    take: 8,
  });

  const navSnapshot = navHistory[0] ?? null;
  const nav = navSnapshot ? Number(navSnapshot.navPerUnit) : 0;
  const units = investor.unitHolding ? Number(investor.unitHolding.units) : 0;
  const navAtAllotment = investor.unitHolding ? Number(investor.unitHolding.navAtAllotment) : 0;
  const costPaise = BigInt(Math.round(units * navAtAllotment));
  const valuePaise = BigInt(Math.round(units * nav));
  const gainPaise = valuePaise - costPaise;
  const gainPct = costPaise > 0n ? (Number(gainPaise) / Number(costPaise)) * 100 : 0;

  const commitment = investor.commitment?.amountPaise ?? 0n;
  const isActive = investor.status === "ACTIVE";

  const feePaid = investor.payments.some(p => p.status === "SUCCESS" || p.status === "CHEQUE_CLEARED");
  const capitalCallPayments = investor.payments.filter(p => p.purpose === "capital_call");

  // Pending action — determines banner
  const pendingAction = (() => {
    if (investor.status === "KYC_IN_REVIEW") return { icon: "🔍", text: "Your KYC is under agent review. Expected within 1–2 business days.", href: null, label: null };
    if (investor.status === "ONBOARDING_PAYMENT") return { icon: "💳", text: "Pay the ₹2,00,000 onboarding fee and sign your Contribution Agreement to complete onboarding.", href: "/onboarding/apply/payment", label: "Complete now →" };
    if (investor.status === "KYC_APPROVED") return { icon: "📋", text: "KYC approved. Confirm your commitment and complete payment.", href: "/onboarding/apply/payment", label: "Continue →" };
    if (investor.status === "DRAFT") return { icon: "📝", text: "Your application is not yet submitted.", href: "/onboarding/apply/details", label: "Start onboarding →" };
    if (investor.status === "KYC_SUBMITTED") return { icon: "⏳", text: "Documents submitted. KYC verification in progress.", href: null, label: null };
    return null;
  })();

  const TABS: { key: Tab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "portfolio", label: "My Portfolio" },
    { key: "documents", label: "Documents" },
    { key: "support", label: "Support" },
  ];

  return (
    <div>
      {/* ── Pending action banner — always visible ── */}
      {pendingAction && (
        <div className="mb-6 rounded-2xl border border-warning/30 bg-warning/5 p-5 flex items-start gap-4">
          <span className="text-xl shrink-0 mt-0.5">{pendingAction.icon}</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-warning mb-1">Action required</p>
            <p className="text-sm text-ink-soft">{pendingAction.text}</p>
          </div>
          {pendingAction.href && (
            <Link href={pendingAction.href}
              className="shrink-0 rounded-full bg-warning/15 border border-warning/30 px-4 py-2 text-xs font-semibold text-warning hover:bg-warning/25 transition-colors whitespace-nowrap">
              {pendingAction.label}
            </Link>
          )}
        </div>
      )}

      {/* Header */}
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-muted uppercase tracking-widest mb-1">Investor Portal</p>
          <h1 className="font-display text-3xl font-normal text-ink">Your Dashboard</h1>
          <p className="text-sm text-muted mt-1">{investor.email}</p>
        </div>
        {isActive && (
          <div className="shrink-0 rounded-2xl border border-success/30 bg-success/5 px-5 py-3 text-right">
            <p className="text-xs text-muted">Current value</p>
            <p className="text-2xl font-semibold text-success">{valuePaise > 0n ? formatINR(valuePaise) : "—"}</p>
            {gainPaise !== 0n && (
              <p className={`text-xs font-medium mt-0.5 ${gainPaise > 0n ? "text-success" : "text-danger"}`}>
                {gainPaise > 0n ? "+" : ""}{gainPct.toFixed(2)}% since allotment
              </p>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="mb-8 border-b border-line flex gap-6 overflow-x-auto">
        {TABS.map(t => (
          <Link key={t.key} href={`/client?tab=${t.key}`}
            className={`pb-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
              activeTab === t.key ? "border-gold text-ink" : "border-transparent text-muted hover:text-ink"
            }`}>
            {t.label}
          </Link>
        ))}
      </div>

      {/* ── Overview ── */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Key metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Committed capital" value={commitment ? formatINR(commitment) : "—"} sub="Via Contribution Agreement" />
            <StatCard label="Units held" value={units > 0 ? units.toLocaleString("en-IN") : "Pending allotment"}
              sub={navSnapshot ? `NAV: ₹${(nav / 100).toFixed(2)} · ${navSnapshot.quarter}` : undefined} />
            <StatCard label="Current value" value={valuePaise > 0n ? formatINR(valuePaise) : "—"}
              sub={nav > 0 ? `@ ₹${(nav / 100).toFixed(2)}/unit` : "Awaiting allotment"} />
            <StatCard label={gainPaise >= 0n ? "Unrealised gain" : "Unrealised loss"}
              value={gainPaise !== 0n ? `${gainPct >= 0 ? "+" : ""}${gainPct.toFixed(2)}%` : "—"}
              sub={gainPaise !== 0n ? formatINR(gainPaise < 0n ? -gainPaise : gainPaise) : undefined}
              tone={gainPaise > 0n ? "success" : gainPaise < 0n ? "danger" : undefined} />
          </div>

          {/* Fund details + account status */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-line bg-paper p-6">
              <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Fund details</p>
              <div className="space-y-3 text-sm">
                <InfoRow label="Fund" value="Aionion Multi Strategy Fund" />
                <InfoRow label="Category" value="SEBI Category II AIF" />
                <InfoRow label="Structure" value="Close-ended, unlisted" />
                <InfoRow label="Current NAV" value={navSnapshot ? `₹${(nav / 100).toFixed(2)} (${navSnapshot.quarter})` : "—"} />
                <InfoRow label="NAV at allotment" value={navAtAllotment > 0 ? `₹${(navAtAllotment / 100).toFixed(2)}` : "—"} />
                <InfoRow label="Capital calls" value={capitalCallPayments.length > 0 ? `${capitalCallPayments.length} issued` : "None yet"} />
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-paper p-6">
              <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-4">Account status</p>
              <div className="space-y-3 text-sm">
                <InfoRow label="Investor status" value={investor.status.replace(/_/g, " ")} />
                <InfoRow label="KYC" value={
                  investor.kycCase?.status === "AUTO_PASSED" || investor.kycCase?.status === "APPROVED" ? "Verified ✓"
                  : investor.kycCase?.status === "AGENT_REVIEW" ? "Under review"
                  : investor.panVerified ? "PAN verified"
                  : "Not started"
                } />
                <InfoRow label="PAN" value={investor.pan ? `${investor.pan.slice(0, 3)}XXXXX${investor.pan.slice(-2)}` : "—"} />
                <InfoRow label="Aadhaar" value={investor.aadhaarLast4 ? `XXXX XXXX ${investor.aadhaarLast4}` : "—"} />
                <InfoRow label="Onboarding fee" value={feePaid ? "Paid ✓" : "Pending"} />
                <InfoRow label="Agreement" value={investor.agreement?.signStatus === "signed" ? "Signed ✓" : "Pending"} />
              </div>
            </div>
          </div>

          {/* Capital calls */}
          <div className="rounded-2xl border border-line bg-paper p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-semibold text-muted uppercase tracking-wide">Capital calls</p>
              {capitalCallPayments.length > 0 && (
                <Badge tone="neutral">{capitalCallPayments.length} total</Badge>
              )}
            </div>
            {capitalCallPayments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      <th className="text-left py-2 text-xs text-muted font-medium">Date</th>
                      <th className="text-left py-2 text-xs text-muted font-medium">Amount called</th>
                      <th className="text-left py-2 text-xs text-muted font-medium">Mode</th>
                      <th className="text-left py-2 text-xs text-muted font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {capitalCallPayments.map(p => (
                      <tr key={p.id} className="border-b border-line/40">
                        <td className="py-3 text-muted text-xs">{p.createdAt.toLocaleDateString("en-IN")}</td>
                        <td className="py-3 font-medium text-ink">{formatINR(p.amountPaise)}</td>
                        <td className="py-3 text-muted text-xs">{p.mode.replace(/_/g, " ")}</td>
                        <td className="py-3">
                          <Badge tone={p.status === "SUCCESS" || p.status === "CHEQUE_CLEARED" ? "success" : p.status === "FAILED" ? "danger" : "warning"}>
                            {p.status.replace(/_/g, " ")}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted">
                No capital calls outstanding. Your committed amount of {commitment ? formatINR(commitment) : "—"} will be drawn in tranches as investment opportunities are executed. Notices will appear here and be sent by email with a minimum 10-business-day notice period.
              </p>
            )}
          </div>

          {/* NAV performance history */}
          {navHistory.length > 0 && (
            <div className="rounded-2xl border border-line bg-paper overflow-hidden">
              <div className="px-6 py-4 border-b border-line flex items-center justify-between">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide">Quarterly NAV history</p>
                <p className="text-xs text-muted">Approved by fund manager</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line bg-paper-2">
                      <th className="px-5 py-3 text-left text-xs text-muted font-semibold uppercase tracking-wide">Quarter</th>
                      <th className="px-5 py-3 text-left text-xs text-muted font-semibold uppercase tracking-wide">NAV / unit</th>
                      <th className="px-5 py-3 text-left text-xs text-muted font-semibold uppercase tracking-wide">Your value</th>
                      <th className="px-5 py-3 text-left text-xs text-muted font-semibold uppercase tracking-wide">Change</th>
                      <th className="px-5 py-3 text-left text-xs text-muted font-semibold uppercase tracking-wide">As of</th>
                    </tr>
                  </thead>
                  <tbody>
                    {navHistory.map((snap, i) => {
                      const snapNav = Number(snap.navPerUnit);
                      const snapValue = BigInt(Math.round(units * snapNav));
                      const prevSnap = navHistory[i + 1];
                      const prevNav = prevSnap ? Number(prevSnap.navPerUnit) : null;
                      const change = prevNav ? ((snapNav - prevNav) / prevNav) * 100 : null;
                      return (
                        <tr key={snap.id} className={`border-b border-line/50 ${i === 0 ? "bg-gold/5" : "hover:bg-paper-2/50"}`}>
                          <td className="px-5 py-3 font-medium text-ink">
                            {snap.quarter}
                            {i === 0 && <span className="ml-2 text-[10px] text-gold font-semibold uppercase tracking-wide">Current</span>}
                          </td>
                          <td className="px-5 py-3 font-semibold text-ink">₹{(snapNav / 100).toFixed(4)}</td>
                          <td className="px-5 py-3 text-ink">{units > 0 ? formatINR(snapValue) : "—"}</td>
                          <td className="px-5 py-3">
                            {change !== null ? (
                              <span className={`text-xs font-semibold ${change >= 0 ? "text-success" : "text-danger"}`}>
                                {change >= 0 ? "+" : ""}{change.toFixed(2)}%
                              </span>
                            ) : (
                              <span className="text-xs text-muted">—</span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-muted text-xs">{snap.asOfDate.toLocaleDateString("en-IN")}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── My Portfolio ── */}
      {activeTab === "portfolio" && (
        <div className="space-y-6">
          {investor.recommendations.length === 0 ? (
            <div className="rounded-2xl border border-line bg-paper p-8 text-center">
              <p className="text-2xl mb-3">📊</p>
              <p className="font-medium text-ink mb-2">Portfolio not yet configured</p>
              <p className="text-sm text-muted">Your investment allocation will appear here once confirmed by the investment team after onboarding is complete.</p>
            </div>
          ) : (
            <>
              {/* Allocation overview */}
              <div className="rounded-2xl border border-line bg-paper p-6">
                <div className="flex items-center justify-between mb-5">
                  <p className="text-xs font-semibold text-muted uppercase tracking-wide">Portfolio allocation</p>
                  <p className="text-xs text-muted">Total committed: {commitment ? formatINR(commitment) : "—"}</p>
                </div>
                <div className="space-y-4">
                  {investor.recommendations.map(r => {
                    const pct = Number(r.splitPercent ?? 0);
                    const allocatedPaise = commitment
                      ? BigInt(Math.round((Number(commitment) * pct) / 100))
                      : 0n;
                    return (
                      <div key={r.id}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-ink">{r.company?.name}</span>
                            {r.company?.sector && <span className="text-xs text-muted bg-paper-2 px-2 py-0.5 rounded-full">{r.company.sector}</span>}
                          </div>
                          <div className="text-right">
                            <span className="font-semibold text-gold">{pct}%</span>
                            {allocatedPaise > 0n && <span className="text-muted ml-2">({formatINR(allocatedPaise)})</span>}
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-line overflow-hidden">
                          <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Company cards */}
              <div className="space-y-4">
                {investor.recommendations.map(r => {
                  const pct = Number(r.splitPercent ?? 0);
                  const allocatedPaise = commitment
                    ? BigInt(Math.round((Number(commitment) * pct) / 100))
                    : 0n;
                  const latestVal = r.company?.valuations?.[0];

                  return (
                    <div key={r.id} className="rounded-2xl border border-line bg-paper p-6">
                      <div className="flex items-start justify-between gap-4 mb-5">
                        <div>
                          <p className="font-semibold text-ink text-lg">{r.company?.name}</p>
                          <p className="text-sm text-muted">{r.company?.sector}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-2xl font-semibold text-gold">{pct}%</p>
                          <p className="text-xs text-muted">allocation</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                        <MetricTile label="Your allocation" value={allocatedPaise > 0n ? formatINR(allocatedPaise) : "—"} accent />
                        <MetricTile
                          label="Expected return"
                          value={r.expectedReturnPct ? `${Number(r.expectedReturnPct).toFixed(1)}% p.a.` : "—"}
                          tone="success"
                        />
                        <MetricTile
                          label="Tenure"
                          value={r.tenureMonths ? `${r.tenureMonths} months` : "—"}
                        />
                        <MetricTile
                          label="Company valuation"
                          value={latestVal ? `₹${(Number(latestVal.valuePaise) / 1_00_00_00_000).toFixed(2)} cr` : "—"}
                          sub={latestVal ? latestVal.quarter : "No valuation yet"}
                        />
                      </div>

                      {r.company?.description && (
                        <p className="text-sm text-ink-soft mb-4">{r.company.description}</p>
                      )}

                      {r.rationale && (
                        <div className="rounded-xl bg-paper-2 border border-line px-4 py-3">
                          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Investment rationale</p>
                          <p className="text-sm text-ink-soft">{r.rationale}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Disclaimer */}
              <div className="rounded-xl border border-line bg-paper-2 px-5 py-4 text-xs text-muted">
                Past performance is not indicative of future results. All investments in Alternative Investment Funds are subject to market and liquidity risk. Please refer to the Private Placement Memorandum for full risk disclosures.
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Documents ── */}
      {activeTab === "documents" && (
        <div className="space-y-6">
          {/* Signed agreement */}
          {investor.agreement?.signStatus === "signed" && (
            <div className="rounded-2xl border border-success/30 bg-success/5 p-6">
              <div className="flex items-start gap-4">
                <div className="shrink-0 h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center text-xl">✍️</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-ink mb-1">Contribution Agreement — Signed</p>
                  <p className="text-sm text-muted mb-2">
                    Signed via Leegality on {investor.agreement.signedAt?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · MCA-approved Aadhaar OTP e-sign
                  </p>
                  <p className="text-xs text-muted">Doc ID: {investor.agreement.providerDocId} · Encrypted in AWS S3 ap-south-1 (SSE-KMS)</p>
                </div>
                <button className="shrink-0 rounded-full border border-line px-4 py-2 text-xs font-medium text-ink hover:border-gold transition-colors">
                  Download (simulated)
                </button>
              </div>
            </div>
          )}

          {/* Payment receipts */}
          {investor.payments.filter(p => p.status === "SUCCESS" || p.status === "CHEQUE_CLEARED").length > 0 && (
            <div className="rounded-2xl border border-line bg-paper overflow-hidden">
              <div className="px-6 py-4 border-b border-line">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide">Payment receipts</p>
              </div>
              <div className="divide-y divide-line">
                {investor.payments.filter(p => p.status === "SUCCESS" || p.status === "CHEQUE_CLEARED").map(p => (
                  <div key={p.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-ink">{p.purpose.replace(/_/g, " ")} — {formatINR(p.amountPaise)}</p>
                      <p className="text-xs text-muted mt-0.5">
                        {p.mode.replace(/_/g, " ")} · {p.reconciledAt?.toLocaleDateString("en-IN") ?? p.createdAt.toLocaleDateString("en-IN")}
                        {p.gatewayRef && ` · Ref: ${p.gatewayRef}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone="success">Confirmed</Badge>
                      <button className="text-xs text-muted hover:text-gold transition-colors">Download</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* KYC documents */}
          {investor.documents.length > 0 && (
            <div className="rounded-2xl border border-line bg-paper overflow-hidden">
              <div className="px-6 py-4 border-b border-line">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide">KYC documents</p>
                <p className="text-xs text-muted mt-1">Encrypted · AWS S3 SSE-KMS · ap-south-1 · TLS 1.2+</p>
              </div>
              <div className="divide-y divide-line">
                {investor.documents.map(d => (
                  <div key={d.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-ink">{d.type.replace(/_/g, " ")}</p>
                      <p className="text-xs text-muted mt-0.5">
                        Uploaded {d.uploadedAt.toLocaleDateString("en-IN")} · {d.contentType}
                      </p>
                    </div>
                    <Badge tone={d.verified ? "success" : "neutral"}>
                      {d.verified ? "Verified" : "Pending verification"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {investor.documents.length === 0 && !investor.agreement && (
            <div className="rounded-2xl border border-line bg-paper p-8 text-center">
              <p className="text-sm text-muted">No documents yet. Complete your onboarding to see documents here.</p>
            </div>
          )}

          {/* Security notice */}
          <div className="rounded-xl border border-gold/20 bg-gold/5 px-5 py-4 flex gap-3 text-sm">
            <span className="shrink-0 text-gold">🔒</span>
            <p className="text-ink-soft">
              <span className="font-semibold text-ink">Security reminder:</span>{" "}
              Aionion will never ask you to share documents over email, WhatsApp, or phone. All documents are exchanged exclusively through this portal.
            </p>
          </div>
        </div>
      )}

      {/* ── Support ── */}
      {activeTab === "support" && (
        <div className="space-y-8">
          {params.raised && (
            <div className="rounded-xl border border-success/40 bg-success/5 px-5 py-3 text-sm text-success font-medium">
              ✓ Ticket raised. Our team will respond within 24 hours.
            </div>
          )}

          {investor.tickets.length > 0 && (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-muted uppercase tracking-wide">Your tickets</p>
              {investor.tickets.map(ticket => (
                <div key={ticket.id} className="rounded-2xl border border-line bg-paper p-5">
                  <div className="flex items-start justify-between gap-4 mb-3 flex-wrap">
                    <div>
                      <p className="font-medium text-ink">{ticket.subject}</p>
                      <p className="text-xs text-muted mt-0.5">
                        {ticket.type.replace(/_/g, " ")} · Raised {ticket.createdAt.toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <Badge tone={
                      ticket.status === "RESOLVED" || ticket.status === "CLOSED" ? "success"
                      : ticket.status === "AWAITING_INVESTOR" ? "gold"
                      : "warning"
                    }>
                      {ticket.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <div className="space-y-3 border-t border-line pt-3">
                    {ticket.messages.map(msg => (
                      <div key={msg.id} className={`flex ${msg.authorRole === "INVESTOR" ? "justify-end" : "justify-start"}`}>
                        <div className="max-w-lg">
                          <p className={`text-[10px] text-muted mb-1 ${msg.authorRole === "INVESTOR" ? "text-right" : ""}`}>
                            {msg.authorRole === "INVESTOR" ? "You" : "Aionion team"} · {msg.createdAt.toLocaleDateString("en-IN")}
                          </p>
                          <span className={`inline-block rounded-xl px-4 py-2.5 text-sm ${
                            msg.authorRole === "INVESTOR" ? "bg-ink text-paper" : "bg-paper-2 text-ink"
                          }`}>
                            {msg.body}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {ticket.status !== "RESOLVED" && ticket.status !== "CLOSED" && (
                    <form action={addTicketReply} className="mt-3 flex gap-2">
                      <input type="hidden" name="ticketId" value={ticket.id} />
                      <input type="text" name="body" placeholder="Reply…"
                        className="flex-1 rounded-xl border border-line bg-paper px-4 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                      <button type="submit"
                        className="rounded-full bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-ink-soft transition-colors">
                        Send
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* New ticket */}
          <div className="rounded-2xl border border-line bg-paper p-6">
            <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1">Raise a new ticket</p>
            <p className="text-xs text-muted mb-4">Responses within 1 business day for complaints; 24 hours for escalations.</p>
            <form action={raiseTicket} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1 uppercase tracking-wide">Type</label>
                  <select name="type" required
                    className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink focus:border-gold focus:outline-none">
                    <option value="COMPLAINT">Complaint</option>
                    <option value="ESCALATION">Escalation</option>
                    <option value="TERMINATION">Termination request</option>
                    <option value="TRANSFER">Transfer request</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted mb-1 uppercase tracking-wide">Subject</label>
                  <input type="text" name="subject" required placeholder="Brief description"
                    className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1 uppercase tracking-wide">Details</label>
                <textarea name="body" required rows={4} placeholder="Describe your concern…"
                  className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none resize-none" />
              </div>
              <button type="submit"
                className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper hover:bg-ink-soft transition-colors">
                Submit ticket
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, tone }: {
  label: string; value: string; sub?: string; tone?: "success" | "danger";
}) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5">
      <p className="text-xs text-muted mb-2">{label}</p>
      <p className={`text-xl font-semibold ${tone === "success" ? "text-success" : tone === "danger" ? "text-danger" : "text-ink"}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
    </div>
  );
}

function MetricTile({ label, value, sub, tone, accent }: {
  label: string; value: string; sub?: string; tone?: "success"; accent?: boolean;
}) {
  return (
    <div className={`rounded-xl px-4 py-3 text-center ${accent ? "bg-gold/10 border border-gold/20" : "bg-paper-2"}`}>
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className={`text-base font-semibold ${tone === "success" ? "text-success" : accent ? "text-gold" : "text-ink"}`}>{value}</p>
      {sub && <p className="text-[10px] text-muted mt-0.5">{sub}</p>}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted shrink-0">{label}</span>
      <span className="text-ink text-right font-medium">{value}</span>
    </div>
  );
}
