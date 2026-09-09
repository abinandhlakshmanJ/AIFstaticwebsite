import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { submitSelfie } from "../actions";
import { Button } from "@/components/ui/primitives";
import { SelfieCapture } from "./SelfieCapture";

export default async function SelfiePage() {
  const session = await getSession();
  if (!session || session.role !== "INVESTOR") redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  const existingSelfie = await prisma.document.findFirst({
    where: { investorId: investor.id, type: "SELFIE" }
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-ink mb-2">Selfie verification</h1>
      <p className="text-muted mb-8">Step 4 of 8 — A live selfie is required to match your ID photo.</p>

      {/* Liveness integration card */}
      <div className="mb-6 rounded-xl border border-gold/40 bg-gold/10 px-5 py-4">
        <p className="text-xs font-semibold text-gold uppercase tracking-wide mb-2">🔌 Integration: Liveness / face match (simulated)</p>
        <p className="text-sm text-ink-soft">
          In production, your phone/webcam is used for a liveness challenge (blink, turn head) via the KYC provider SDK. The selfie is matched against your Aadhaar photo. Raw photo is sent only to the provider — not stored on our servers.
        </p>
      </div>

      <SelfieCapture existingSelfieUrl={existingSelfie?.storageKey || undefined} />
    </div>
  );
}
