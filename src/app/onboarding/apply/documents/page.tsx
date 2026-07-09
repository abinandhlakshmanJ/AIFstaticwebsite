import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { submitDocuments } from "../actions";
import { Button } from "@/components/ui/primitives";

export default async function DocumentsPage() {
  const session = await getSession();
  if (!session || session.role !== "INVESTOR") redirect("/onboarding/apply/details");

  const investor = await prisma.investor.findFirst({ where: { userId: session.userId } });
  if (!investor) redirect("/onboarding/apply/details");

  return (
    <div>
      <h1 className="font-display text-3xl font-normal text-ink mb-2">Your documents</h1>
      <p className="text-muted mb-8">Step 2 of 8 — Upload your PAN card and latest ITR. Aadhaar is verified separately via DigiLocker.</p>

      <form action={submitDocuments} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">PAN number</label>
          <input
            type="text"
            name="pan"
            required
            defaultValue={investor.pan ?? ""}
            placeholder="ABCDE1234F"
            maxLength={10}
            className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm font-mono uppercase text-ink placeholder:text-muted focus:border-gold focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-line bg-paper-2 p-4 space-y-3">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">Documents (simulated upload)</p>
          {[
            { label: "PAN Card", hint: "PDF or image, max 5 MB" },
            { label: "Latest ITR (Income Tax Return)", hint: "ITR-1 or ITR-2 acknowledgement" },
          ].map(doc => (
            <div key={doc.label} className="flex items-center justify-between rounded-lg border border-line bg-paper px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink">{doc.label}</p>
                <p className="text-xs text-muted">{doc.hint}</p>
              </div>
              <span className="text-xs text-gold font-medium">✓ Simulated</span>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-line bg-paper-2 px-4 py-3 text-xs text-muted">
          Aadhaar will be fetched in the next step via DigiLocker — you will not need to enter the number here.
        </div>

        <Button type="submit">Save and continue to Aadhaar</Button>
      </form>
    </div>
  );
}
