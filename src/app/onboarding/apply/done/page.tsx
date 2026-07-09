import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import Link from "next/link";
import { Button } from "@/components/ui/primitives";

export default async function DonePage() {
  const session = await getSession();
  if (!session || session.role !== "INVESTOR") redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const isActive = investor.status === "ACTIVE";
  const hasCheque = !isActive; // still waiting for cheque clearance

  return (
    <div className="text-center py-8">
      <div className="mb-6 text-6xl">{isActive ? "🎉" : "⏳"}</div>

      <h1 className="font-display text-4xl font-normal text-ink mb-4">
        {isActive ? "You're onboarded!" : "Almost there"}
      </h1>

      <p className="text-ink-soft text-lg mb-8 max-w-lg mx-auto">
        {isActive
          ? `Welcome to Aionion Multi Strategy Fund. Your account is active and units will be allotted shortly.`
          : `Your Contribution Agreement has been signed. Onboarding will complete once your cheque payment is cleared by our Finance team.`}
      </p>

      {isActive && (
        <div className="mb-8 rounded-xl border border-line bg-paper-2 p-5 text-left max-w-sm mx-auto space-y-3">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">What happens next</p>
          <Step done label="KYC approved" />
          <Step done label="Onboarding fee received" />
          <Step done label="Contribution Agreement signed" />
          <Step done={false} label="Unit allotment (ops team, within 2 business days)" />
          <Step done={false} label="Welcome email with investment details" />
        </div>
      )}

      {hasCheque && (
        <div className="mb-8 rounded-xl border border-warning/40 bg-warning/5 p-5 text-left max-w-sm mx-auto space-y-3">
          <p className="text-xs font-semibold text-warning uppercase tracking-wide">Pending</p>
          <p className="text-sm text-ink-soft">Cheque clearance confirmation by Finance team. You'll receive an email once cleared.</p>
        </div>
      )}

      <Button href="/client" variant="gold">Go to dashboard</Button>
    </div>
  );
}

function Step({ done, label }: { done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className={done ? "text-success" : "text-muted"}>
        {done ? "✓" : "○"}
      </span>
      <span className={done ? "text-ink" : "text-muted"}>{label}</span>
    </div>
  );
}
