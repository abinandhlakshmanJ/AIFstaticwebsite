import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { submitConsent } from "../actions";
import { Button } from "@/components/ui/primitives";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const session = await getSession();
  if (!session || session.role !== "INVESTOR") redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const documents = await prisma.document.findMany({ where: { investorId: investor.id } });
  const docTypes = documents.map(d => d.type);

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-ink mb-2">Review &amp; consent</h1>
      <p className="text-muted mb-8">Step 5 of 8 — Review your application and grant consent before we process KYC.</p>

      {/* Summary */}
      <div className="rounded-xl border border-line bg-paper-2 p-5 mb-6 space-y-3">
        <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Application summary</p>
        <Row label="Name" value={investor.fullName} />
        <Row label="Email" value={investor.email} />
        <Row label="Phone" value={investor.phone} />
        <Row label="PAN" value={investor.pan ?? "—"} />
        <Row label="Aadhaar last 4" value={investor.aadhaarLast4 ? `XXXX XXXX ${investor.aadhaarLast4}` : "—"} />
        <Row
          label="Documents uploaded"
          value={docTypes.length > 0 ? docTypes.join(", ") : "None recorded"}
        />
      </div>

      {error === "consent_required" && (
        <p className="text-sm text-danger mb-4">Please accept all three consent items to proceed.</p>
      )}

      <form action={submitConsent} className="space-y-5">
        <div className="space-y-3">
          <ConsentItem
            name="consent_kyc"
            label="I consent to my documents being shared with Aionion's KYC provider (Signzy / HyperVerge or equivalent) for identity verification under the DPDP Act 2023."
          />
          <ConsentItem
            name="consent_data"
            label="I consent to Aionion storing my verified profile data (PAN, masked Aadhaar reference, bank account details) for the purpose of managing my investment."
          />
          <ConsentItem
            name="consent_esign"
            label="I consent to signing the Contribution Agreement electronically via Leegality (an MCA-approved e-sign provider)."
          />
        </div>

        <p className="text-xs text-muted">
          Consents are logged with your IP address and timestamp under Policy Version 2026-06-v1 (DPDP Act 2023 §8).
        </p>

        <Button type="submit">I agree — submit for KYC</Button>
      </form>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-muted min-w-36">{label}</span>
      <span className="text-ink text-right">{value}</span>
    </div>
  );
}

function ConsentItem({ name, label }: { name: string; label: string }) {
  return (
    <label className="flex gap-3 cursor-pointer rounded-xl border border-line bg-paper px-4 py-3 hover:border-gold/50 transition-colors">
      <input type="checkbox" name={name} required className="mt-0.5 h-4 w-4 accent-gold" />
      <span className="text-sm text-ink leading-relaxed">{label}</span>
    </label>
  );
}
