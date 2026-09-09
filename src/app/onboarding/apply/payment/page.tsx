import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { submitCommitment, simulatePayment, initiateAgreement, skipAgreement } from "../actions";
import { Button, Badge } from "@/components/ui/primitives";
import { formatINR, MIN_COMMITMENT_PAISE, ONBOARDING_FEE_PAISE } from "@/lib/money";

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string; error?: string }>;
}) {
  const { result, error } = await searchParams;
  const session = await getSession();
  if (!session || session.role !== "INVESTOR") redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const commitment = await prisma.commitment.findFirst({ where: { investorId: investor.id } });
  const bank = await prisma.bankAccount.findFirst({ where: { investorId: investor.id } });
  const payment = await prisma.payment.findFirst({
    where: { investorId: investor.id, purpose: "onboarding_fee" },
    orderBy: { createdAt: "desc" },
  });
  const agreement = await prisma.agreement.findFirst({ where: { investorId: investor.id } });

  const paymentDone = payment?.status === "SUCCESS" || payment?.status === "CHEQUE_RECEIVED" || payment?.status === "CHEQUE_CLEARED";
  const isCheque = payment?.status === "CHEQUE_RECEIVED";
  const agreementSigned = agreement?.signStatus === "signed";
  const feeLabel = formatINR(ONBOARDING_FEE_PAISE);
  const minLabel = formatINR(MIN_COMMITMENT_PAISE);

  async function doSuccess() { "use server"; await simulatePayment("success"); }
  async function doFail() { "use server"; await simulatePayment("fail"); }
  async function doCheque() { "use server"; await simulatePayment("cheque"); }
  async function doSign() { "use server"; await initiateAgreement(); }

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-ink mb-2">Payment &amp; Agreement</h1>
      <p className="text-muted mb-8">Step 7 of 8 — Confirm your commitment, pay the onboarding fee, and sign your Contribution Agreement.</p>

      {/* ── Phase 1: Commitment ── */}
      <Section
        num="1"
        title="Capital commitment"
        done={!!commitment}
        locked={false}
      >
        {commitment ? (
          <div className="space-y-2">
            <DoneRow label="Commitment amount" value={formatINR(commitment.amountPaise)} highlight />
            {bank && <DoneRow label="Bank account" value={`${bank.accountNumber} · ${bank.ifsc}`} />}
            <DoneRow label="Penny-drop verification" value="Verified ✓" />
          </div>
        ) : (
          <>
            {error === "below_minimum" && (
              <p className="mb-3 text-sm text-danger">Commitment must be at least {minLabel}.</p>
            )}
            {error === "invalid_amount" && (
              <p className="mb-3 text-sm text-danger">Please enter a valid amount.</p>
            )}
            <div className="mb-4 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-xs text-ink-soft">
              <span className="font-medium text-gold">Penny-drop (simulated):</span> In production a ₹1 transfer verifies the bank account is active and the name matches before proceeding.
            </div>
            <form action={submitCommitment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-1">Commitment amount (₹) — minimum {minLabel}</label>
                <input
                  type="number"
                  name="amountRupees"
                  required
                  min={Number(MIN_COMMITMENT_PAISE) / 100}
                  step={100000}
                  placeholder="1,00,00,000"
                  className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
                />
                <p className="mt-1 text-xs text-muted">Committed capital drawn via capital calls — not an immediate payment.</p>
              </div>
              <div className="rounded-xl border border-line bg-paper-2 p-4 space-y-3">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide">Bank account for payouts</p>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Account number</label>
                  <input type="text" name="accountNumber" required placeholder="Your bank account number"
                    className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">IFSC code</label>
                  <input type="text" name="ifsc" required placeholder="HDFC0001234"
                    className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm font-mono uppercase text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Account holder name</label>
                  <input type="text" name="beneficiaryName" required defaultValue={investor.fullName}
                    className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
                </div>
              </div>
              <Button type="submit">Save and proceed to payment</Button>
            </form>
          </>
        )}
      </Section>

      {/* ── Phase 2: Fee payment ── */}
      <Section
        num="2"
        title={`Onboarding fee — ${feeLabel}`}
        done={paymentDone}
        locked={!commitment}
      >
        {paymentDone ? (
          <div className="space-y-2">
            <DoneRow label="Amount paid" value={feeLabel} highlight />
            <DoneRow label="Mode" value={isCheque ? "Cheque received — pending clearance" : "Net banking"} />
            {!isCheque && <DoneRow label="Reference" value={payment?.gatewayRef ?? "—"} />}
          </div>
        ) : commitment ? (
          <>
            {result === "failed" && (
              <div className="mb-4 rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger">
                Payment was declined. Please retry or choose a different mode.
              </div>
            )}
            <div className="mb-4 rounded-xl border border-line bg-paper-2 p-4 flex justify-between items-center text-sm">
              <span className="text-muted">Onboarding & management fee (one-time, non-refundable)</span>
              <span className="font-semibold text-ink">{feeLabel}</span>
            </div>
            <div className="mb-4 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-xs text-ink-soft">
              <span className="font-medium text-gold">Payment gateway (simulated):</span> In production, Razorpay or PayU opens a modal for net-banking (default), UPI, or card.
            </div>
            <div className="flex flex-wrap gap-3">
              <form action={doSuccess}><Button type="submit" variant="gold">✓ Simulate payment success</Button></form>
              <form action={doFail}><Button type="submit" variant="outline">✗ Simulate failure</Button></form>
              <form action={doCheque}><Button type="submit" variant="ghost">Pay by cheque (exception)</Button></form>
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted">
              <Badge tone="neutral">Net banking default</Badge>
              Aionion does not store your card or banking credentials.
            </p>
          </>
        ) : null}
      </Section>

      {/* ── Phase 3: Agreement ── */}
      <Section
        num="3"
        title="Contribution Agreement"
        done={agreementSigned}
        locked={!paymentDone}
      >
        {agreementSigned ? (
          <div className="space-y-2">
            <DoneRow label="Signed via" value="Leegality (Aadhaar OTP e-sign)" />
            <DoneRow label="Signed PDF" value="Stored in your documents ✓" />
          </div>
        ) : paymentDone ? (
          <>
            {isCheque && (
              <div className="mb-4 rounded-xl border border-warning/40 bg-warning/5 px-4 py-3 flex gap-3 text-sm">
                <span className="text-lg shrink-0">🏦</span>
                <div>
                  <p className="font-semibold text-warning mb-1">Cheque pending clearance</p>
                  <p className="text-ink-soft">Your cheque is pending confirmation by Finance. You may sign now — onboarding completes once the cheque clears.</p>
                </div>
              </div>
            )}

            {/* Contract preview */}
            <div className="rounded-2xl border border-line bg-paper overflow-hidden mb-5">
              <div className="border-b border-line bg-ink px-6 py-4 text-center">
                <p className="text-xs font-semibold text-paper/60 uppercase tracking-widest mb-1">Private &amp; Confidential</p>
                <p className="font-display text-lg text-paper">CONTRIBUTION AGREEMENT</p>
                <p className="text-xs text-paper/60 mt-1">Aionion Multi Strategy Fund · SEBI Category II AIF</p>
              </div>

              <div className="px-6 py-4 border-b border-line">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Parties</p>
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted mb-1">Fund Manager</p>
                    <p className="font-medium text-ink">Aionion Capital Advisors LLP</p>
                    <p className="text-xs text-muted mt-0.5">SEBI-registered · Category II AIF</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted mb-1">Investor (You)</p>
                    <p className="font-medium text-ink">{investor.fullName}</p>
                    <p className="text-xs text-muted mt-0.5">{investor.email}</p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-b border-line">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Key Terms</p>
                <div className="space-y-1.5">
                  <TermRow label="Commitment amount" value={commitment ? formatINR(commitment.amountPaise) : "—"} highlight />
                  <TermRow label="Onboarding fee" value="₹2,00,000 (non-refundable)" />
                  <TermRow label="Fee status" value={isCheque ? "Cheque received — pending clearance" : "Paid ✓"} />
                  <TermRow label="Structure" value="Close-ended, unlisted private equity" />
                  <TermRow label="Capital calls" value="Drawn in tranches as opportunities are executed" />
                  <TermRow label="E-sign method" value="Aadhaar OTP e-sign via Leegality (MCA-approved)" />
                </div>
              </div>

              <div className="px-6 py-4 border-b border-line bg-paper-2">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Key clauses</p>
                <div className="space-y-2.5 text-sm text-ink-soft">
                  <ClauseItem num="1" text="The Investor agrees to contribute the committed amount upon capital call notices, with a minimum drawdown notice period of 10 business days." />
                  <ClauseItem num="2" text="The Investor confirms eligibility as a SEBI-accredited investor and has read the PPM and all associated risk disclosures." />
                  <ClauseItem num="3" text="Returns are not guaranteed. The value of investments may go up or down." />
                  <ClauseItem num="4" text="Transfer and exit options are subject to Fund Manager approval per SEBI AIF Regulations 2012." />
                </div>
              </div>

              <div className="px-6 py-4">
                <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Investor declarations</p>
                <div className="space-y-2 text-sm">
                  {[
                    "I have read the Private Placement Memorandum and all risk disclosures",
                    "I confirm I meet the eligibility criteria for a Category II AIF investment",
                    "I understand that commitments are binding and subject to capital call",
                    "I consent to Aadhaar-based e-signing under the IT Act 2000",
                  ].map((d, i) => (
                    <div key={i} className="flex items-start gap-2 text-ink-soft">
                      <span className="text-gold shrink-0 mt-0.5">✓</span>
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mb-5 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-xs text-ink-soft">
              <span className="font-medium text-gold">Leegality e-sign:</span> You will be securely redirected to Leegality to sign this agreement using Aadhaar OTP e-sign, which is legally valid under the IT Act 2000.
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <form action={doSign}>
                <Button type="submit" variant="gold">✍ Sign Agreement via Leegality</Button>
              </form>
              <form action={async () => { "use server"; await skipAgreement(); }}>
                <Button type="submit" variant="outline">Skip (Simulate Signed)</Button>
              </form>
              <Badge tone="neutral">Powered by Leegality</Badge>
            </div>
          </>
        ) : null}
      </Section>

      {/* All done */}
      {agreementSigned && (
        <div className="mt-8 rounded-xl border border-success/30 bg-success/5 px-5 py-4 flex items-center gap-4">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="font-semibold text-success">All steps complete</p>
            <p className="text-sm text-ink-soft">Your onboarding is complete. Proceed to your dashboard.</p>
          </div>
          <a href="/onboarding/apply/done" className="ml-auto shrink-0 rounded-full bg-gold px-4 py-2 text-sm font-medium text-paper hover:bg-gold/90 transition-colors">
            Continue →
          </a>
        </div>
      )}
    </div>
  );
}

function Section({
  num, title, done, locked, children,
}: {
  num: string; title: string; done: boolean; locked: boolean; children: React.ReactNode;
}) {
  return (
    <div className={`mb-6 rounded-2xl border ${done ? "border-success/30 bg-success/5" : locked ? "border-line bg-paper-2 opacity-50" : "border-line bg-paper"} overflow-hidden`}>
      <div className={`flex items-center gap-3 px-5 py-4 border-b ${done ? "border-success/20" : "border-line"}`}>
        <div className={`h-7 w-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${done ? "bg-success text-paper" : locked ? "bg-line text-muted" : "bg-gold text-paper"}`}>
          {done ? "✓" : num}
        </div>
        <p className={`font-medium text-sm ${done ? "text-success" : locked ? "text-muted" : "text-ink"}`}>{title}</p>
        {done && <Badge tone="success" className="ml-auto">Complete</Badge>}
        {locked && <span className="ml-auto text-xs text-muted">Complete previous step first</span>}
      </div>
      {!locked && <div className="px-5 py-5">{children}</div>}
    </div>
  );
}

function DoneRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-muted">{label}</span>
      <span className={`text-right font-medium ${highlight ? "text-gold" : "text-ink"}`}>{value}</span>
    </div>
  );
}

function TermRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 border-b border-line/50 last:border-0 text-sm">
      <span className="text-muted">{label}</span>
      <span className={`text-right font-medium ${highlight ? "text-gold" : "text-ink"}`}>{value}</span>
    </div>
  );
}

function ClauseItem({ num, text }: { num: string; text: string }) {
  return (
    <div className="flex gap-3">
      <span className="shrink-0 h-5 w-5 rounded-full bg-line text-[10px] font-bold text-muted flex items-center justify-center mt-0.5">{num}</span>
      <p>{text}</p>
    </div>
  );
}
